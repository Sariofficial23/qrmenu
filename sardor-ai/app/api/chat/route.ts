import { NextResponse } from "next/server";
import { z } from "zod";
import { chatLeadSchema } from "@/lib/lead-schema";
import { LEAD_END, LEAD_START, systemPrompt } from "@/lib/ai/prompt";
import { clientIp, rateLimit } from "@/lib/server/rate-limit";
import { geminiKey } from "@/lib/server/settings";

export const runtime = "nodejs";
export const maxDuration = 30;

const bodySchema = z.object({
  lang: z.enum(["uz", "ru", "en"]).default("uz"),
  messages: z
    .array(z.object({ role: z.enum(["user", "model"]), text: z.string().trim().min(1).max(2000) }))
    .min(1)
    .max(30),
});

let day = "";
let dayCount = 0;

export async function GET() {
  // Lets the client know up front whether to show the chat or the form fallback.
  return NextResponse.json({ configured: Boolean(await geminiKey()) });
}

export async function POST(req: Request) {
  const key = await geminiKey();
  if (!key) return NextResponse.json({ ok: false, error: "not_configured" }, { status: 503 });

  const ip = clientIp(req);
  const burst = rateLimit(`chat:${ip}`, 12, 60_000);
  const hourly = rateLimit(`chat-h:${ip}`, 60, 60 * 60_000);
  if (!burst.ok || !hourly.ok) {
    return NextResponse.json({ ok: false, error: "rate_limited" }, { status: 429, headers: { "Retry-After": String(burst.retryAfter || hourly.retryAfter) } });
  }
  const today = new Date().toISOString().slice(0, 10);
  if (today !== day) { day = today; dayCount = 0; }
  const dailyLimit = Number(process.env.GEMINI_DAILY_LIMIT || 1000);
  if (++dayCount > dailyLimit) return NextResponse.json({ ok: false, error: "rate_limited" }, { status: 429 });

  let parsed;
  try {
    parsed = bodySchema.safeParse(await req.json());
  } catch {
    return NextResponse.json({ ok: false, error: "bad_json" }, { status: 400 });
  }
  if (!parsed.success) return NextResponse.json({ ok: false, error: "validation" }, { status: 400 });
  const { lang, messages } = parsed.data;
  if (messages[messages.length - 1].role !== "user") return NextResponse.json({ ok: false, error: "validation" }, { status: 400 });

  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  let data: { candidates?: { content?: { parts?: { text?: string }[] }; finishReason?: string }[] };
  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt(lang) }] },
        contents: messages.map((m) => ({ role: m.role, parts: [{ text: m.text }] })),
        generationConfig: { temperature: 0.6, maxOutputTokens: 800 },
      }),
      signal: AbortSignal.timeout(25_000),
    });
    if (!r.ok) {
      console.error("gemini error", r.status, (await r.text()).slice(0, 400));
      return NextResponse.json({ ok: false, error: r.status === 429 ? "rate_limited" : "upstream" }, { status: r.status === 429 ? 429 : 502 });
    }
    data = await r.json();
  } catch (e) {
    console.error("gemini failed", e instanceof Error ? e.message : e);
    return NextResponse.json({ ok: false, error: "upstream" }, { status: 504 });
  }

  let text = (data.candidates?.[0]?.content?.parts ?? []).map((p) => p.text ?? "").join("").trim();
  if (!text) return NextResponse.json({ ok: false, error: "empty" }, { status: 502 });

  // Pull out the structured lead (if any), validate it, and never show the raw marker to the client.
  let lead = null;
  const start = text.indexOf(LEAD_START);
  if (start !== -1) {
    const end = text.indexOf(LEAD_END, start);
    const raw = text.slice(start + LEAD_START.length, end === -1 ? undefined : end);
    text = (text.slice(0, start) + (end === -1 ? "" : text.slice(end + LEAD_END.length))).trim();
    try {
      const res = chatLeadSchema.safeParse(JSON.parse(raw));
      if (res.success) lead = res.data;
    } catch {
      /* malformed lead block: ignore, the client can still use the form */
    }
  }
  return NextResponse.json({ ok: true, reply: text.slice(0, 4000), lead });
}
