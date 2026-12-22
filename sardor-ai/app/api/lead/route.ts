import { NextResponse } from "next/server";
import { leadSchema, phoneDigits } from "@/lib/lead-schema";
import { clientIp, rateLimit } from "@/lib/server/rate-limit";
import { escapeHtml as e, sendTelegram, telegramConfigured } from "@/lib/server/telegram";
import { saveLeadToSupabase } from "@/lib/server/supabase";

export const runtime = "nodejs";

const SERVICE_LABEL: Record<string, string> = {
  ai: "AI integratsiya", web: "Web sayt", mobile: "Mobil ilova", bots: "Telegram bot", miniapps: "Telegram Mini App",
  crm: "CRM / ERP", restaurant: "Restoran avtomatizatsiyasi", video: "AI video monitoring", voice: "AI telefon operatori", other: "Boshqa",
};
const SOURCE_LABEL = { form: "📝 Forma", calculator: "🧮 Kalkulyator", chat: "🤖 AI-konsultant" } as const;

// CORS: the existing Umra Consulting site posts its requests here (legacy payload with site: "umra").
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};
const json = (body: unknown, status = 200, headers: Record<string, string> = {}) =>
  NextResponse.json(body, { status, headers: { ...cors, ...headers } });

export function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: cors });
}

export async function POST(req: Request) {
  const limit = rateLimit(`lead:${clientIp(req)}`, 6, 10 * 60_000);
  if (!limit.ok) return json({ ok: false, error: "rate_limited" }, 429, { "Retry-After": String(limit.retryAfter) });

  let body: Record<string, unknown>;
  try {
    const text = await req.text();
    if (text.length > 20_000) return json({ ok: false, error: "too_large" }, 413);
    body = JSON.parse(text || "{}");
  } catch {
    return json({ ok: false, error: "bad_json" }, 400);
  }
  if (typeof body.website === "string" && body.website) return json({ ok: true }); // honeypot: pretend success

  const forwardUrl = process.env.LEAD_FORWARD_URL;
  const tgReady = await telegramConfigured();
  if (!tgReady && !forwardUrl) return json({ ok: false, error: "not_configured" }, 503);

  // Legacy Umra Consulting form (kept so switching the domain to this app doesn't break it).
  if (body.site === "umra" && !tgReady && forwardUrl) return forwardRaw(forwardUrl, body);
  if (body.site === "umra") {
    const phone = String(body.phone ?? "").trim().slice(0, 25);
    if (phoneDigits(phone).length < 9) return json({ ok: false, error: "phone" }, 400);
    const r = await sendTelegram(
      [
        "🆕 <b>Новая заявка — 🕋 Umra Consulting</b>",
        "",
        `🕋 <b>Тариф:</b> ${e(String(body.tariff ?? "").slice(0, 40)) || "—"}`,
        `👤 <b>Имя:</b> ${e(String(body.name ?? "").slice(0, 80)) || "—"}`,
        `📞 <b>Телефон:</b> ${e(phone)}`,
        `🌐 <b>Til / Язык:</b> ${body.lang === "ru" ? "RU" : "UZ"}`,
      ].join("\n"),
    );
    if (r.ok) return json({ ok: true });
    return forwardUrl ? forwardRaw(forwardUrl, body) : json({ ok: false, error: r.error }, 502);
  }

  const parsed = leadSchema.safeParse(body);
  if (parsed.success && !tgReady && forwardUrl) return forwardLead(forwardUrl, parsed.data);
  if (!parsed.success) {
    const fields = [...new Set(parsed.error.issues.map((i) => String(i.path[0] ?? "")))];
    return json({ ok: false, error: "validation", fields }, 400);
  }
  const l = parsed.data;
  const utm = l.utm ?? {};
  const utmLine = [utm.utm_source, utm.utm_medium, utm.utm_campaign, utm.utm_content].filter(Boolean).join(" / ");

  const lines = [
    `🆕 <b>Yangi ariza — SARDOR.AI</b>  ${SOURCE_LABEL[l.source]}`,
    "",
    `👤 <b>Ism:</b> ${e(l.name)}`,
    `📞 <b>Telefon:</b> ${e(l.phone)}`,
    l.service ? `📦 <b>Xizmat:</b> ${SERVICE_LABEL[l.service]}` : "",
    l.message ? `💬 <b>Xabar:</b> ${e(l.message)}` : "",
    l.details ? `\n📋 <b>Tafsilotlar:</b>\n${e(l.details)}` : "",
    "",
    `🌐 <b>Til:</b> ${l.lang.toUpperCase()}`,
    utmLine ? `📈 <b>UTM:</b> ${e(utmLine)}` : "",
    utm.referrer ? `↩️ <b>Referrer:</b> ${e(utm.referrer)}` : "",
  ].filter((s, i, a) => s !== "" || (i > 0 && a[i - 1] !== ""));

  const [tg] = await Promise.all([
    sendTelegram(lines.join("\n")),
    saveLeadToSupabase({
      name: l.name, phone: l.phone, service: l.service ?? null, message: l.message ?? null, details: l.details ?? null,
      source: l.source, lang: l.lang, utm, created_at: new Date().toISOString(),
    }),
  ]);
  // Bot misconfigured (wrong chat, no /start…): don't lose the lead, send it the old way.
  if (!tg.ok) return forwardUrl ? forwardLead(forwardUrl, l) : json({ ok: false, error: tg.error }, 502);
  return json({ ok: true });
}

// Interim mode: no Telegram token on this project yet, so hand the lead to the old site's /api/lead,
// which already delivers to the same Telegram group. Its format only carries name, phone, service and lang.
const OLD_SERVICE: Record<string, string> = {
  bots: "bot", miniapps: "bot", web: "site", mobile: "site",
  ai: "auto", crm: "auto", restaurant: "auto", video: "auto", voice: "auto", other: "other",
};

async function forwardRaw(url: string, payload: Record<string, unknown>) {
  try {
    const r = await fetch(url, {
      method: "POST",
      signal: AbortSignal.timeout(12_000),
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!r.ok) {
      console.error("lead forward", r.status, await r.text().catch(() => ""));
      return json({ ok: false, error: "telegram" }, 502);
    }
    return json({ ok: true });
  } catch (err) {
    console.error("lead forward failed", err);
    return json({ ok: false, error: "telegram" }, 502);
  }
}

function forwardLead(url: string, l: { name: string; phone: string; service?: string; lang: string }) {
  return forwardRaw(url, {
    name: `${l.name} (SARDOR.AI)`.slice(0, 80),
    phone: l.phone,
    service: OLD_SERVICE[l.service ?? "other"] ?? "other",
    lang: l.lang === "ru" ? "ru" : "uz",
  });
}
