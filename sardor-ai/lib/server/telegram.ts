/** Sends an HTML message to the owner's Telegram chat. Token and chat id stay on the server. */
export const escapeHtml = (s: string) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]!);

export function telegramConfigured() {
  return Boolean(process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID);
}

export async function sendTelegram(html: string) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return { ok: false as const, error: "not_configured" as const };
  try {
    const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text: html.slice(0, 4000), parse_mode: "HTML", disable_web_page_preview: true }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!r.ok) {
      console.error("telegram error", r.status, (await r.text()).slice(0, 300));
      return { ok: false as const, error: "telegram" as const };
    }
    return { ok: true as const };
  } catch (e) {
    console.error("telegram fetch failed", e instanceof Error ? e.message : e);
    return { ok: false as const, error: "timeout" as const };
  }
}
