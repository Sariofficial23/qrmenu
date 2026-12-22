/** Sends an HTML message to the owner's Telegram chat. Token and chat id stay on the server. */
export const escapeHtml = (s: string) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]!);

import { telegramConfig } from "./settings";

/** Bot token + chat id from the admin panel (/admin) or env. */
export async function telegramConfigured() {
  return (await telegramConfig()).ok;
}

export async function sendTelegram(html: string) {
  const { token, chatId } = await telegramConfig();
  if (!token || !chatId) return { ok: false as const, error: "not_configured" as const };
  try {
    const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text: html.slice(0, 4000), parse_mode: "HTML", disable_web_page_preview: true }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!r.ok) {
      const body = (await r.text()).slice(0, 300);
      console.error("telegram error", r.status, body);
      let detail = "";
      try {
        detail = String((JSON.parse(body) as { description?: string }).description ?? "");
      } catch {}
      return { ok: false as const, error: "telegram" as const, detail };
    }
    return { ok: true as const };
  } catch (e) {
    console.error("telegram fetch failed", e instanceof Error ? e.message : e);
    return { ok: false as const, error: "timeout" as const };
  }
}
