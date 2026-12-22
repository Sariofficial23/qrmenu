import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/server/admin-auth";
import { sendTelegram } from "@/lib/server/telegram";
import { telegramConfig } from "@/lib/server/settings";

export const runtime = "nodejs";

/**
 * POST { action: "test" }  → sends a test message with the saved settings.
 * POST { action: "chats" } → lists chats the bot has seen recently (helps find the chat id).
 */
export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  const { action } = (await req.json().catch(() => ({}))) as { action?: string };
  const cfg = await telegramConfig();

  if (action === "test") {
    if (!cfg.ok) return NextResponse.json({ ok: false, error: "not_configured" }, { status: 400 });
    const r = await sendTelegram("✅ <b>SARDOR.AI</b>: test xabari. Arizalar shu chatga keladi.");
    return NextResponse.json(r, { status: r.ok ? 200 : 502 });
  }

  if (action === "chats") {
    if (!cfg.token) return NextResponse.json({ ok: false, error: "no_token" }, { status: 400 });
    try {
      const r = await fetch(`https://api.telegram.org/bot${cfg.token}/getUpdates?limit=100`, { signal: AbortSignal.timeout(10_000) });
      const j = (await r.json()) as {
        ok: boolean;
        description?: string;
        result?: { message?: { chat: Chat }; my_chat_member?: { chat: Chat }; channel_post?: { chat: Chat } }[];
      };
      if (!j.ok) return NextResponse.json({ ok: false, error: "telegram", detail: j.description ?? "" }, { status: 502 });
      const seen = new Map<string, { id: string; title: string; type: string }>();
      for (const u of j.result ?? []) {
        const c = u.message?.chat ?? u.my_chat_member?.chat ?? u.channel_post?.chat;
        if (c) seen.set(String(c.id), { id: String(c.id), title: c.title || [c.first_name, c.username && `@${c.username}`].filter(Boolean).join(" "), type: c.type });
      }
      return NextResponse.json({ ok: true, chats: [...seen.values()] });
    } catch {
      return NextResponse.json({ ok: false, error: "timeout" }, { status: 504 });
    }
  }
  return NextResponse.json({ ok: false, error: "bad_action" }, { status: 400 });
}

type Chat = { id: number; title?: string; first_name?: string; username?: string; type: string };
