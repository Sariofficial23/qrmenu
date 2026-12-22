import { NextResponse } from "next/server";
import { z } from "zod";
import { isAdmin } from "@/lib/server/admin-auth";
import { mask, readSettings, storageConfigured, writeSettings } from "@/lib/server/settings";

export const runtime = "nodejs";

const deny = () => NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });

/** Current settings, masked: secrets never go back to the browser in full. */
export async function GET() {
  if (!(await isAdmin())) return deny();
  const s = await readSettings(true);
  return NextResponse.json({
    ok: true,
    storage: storageConfigured(),
    telegramBotToken: mask(s.telegramBotToken),
    telegramChatId: s.telegramChatId ?? "",
    geminiApiKey: mask(s.geminiApiKey),
    env: {
      telegram: Boolean(process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID),
      gemini: Boolean(process.env.GEMINI_API_KEY),
    },
    updatedAt: s.updatedAt ?? null,
  });
}

// Absent field = keep; "" = clear.
const schema = z.object({
  telegramBotToken: z.union([z.literal(""), z.string().regex(/^\d{5,15}:[\w-]{30,60}$/, "token")]).optional(),
  telegramChatId: z.union([z.literal(""), z.string().regex(/^(-?\d{5,20}|@\w{4,40})$/, "chat")]).optional(),
  geminiApiKey: z.union([z.literal(""), z.string().regex(/^[\w-]{20,80}$/, "gemini")]).optional(),
});

export async function PUT(req: Request) {
  if (!(await isAdmin())) return deny();
  if (!storageConfigured()) return NextResponse.json({ ok: false, error: "no_storage" }, { status: 503 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "validation", fields: parsed.error.issues.map((i) => String(i.path[0])) }, { status: 400 });
  }
  const data = Object.fromEntries(Object.entries(parsed.data).map(([k, v]) => [k, v?.trim()]));
  try {
    await writeSettings(data);
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("settings save failed", e instanceof Error ? e.message : e);
    return NextResponse.json({ ok: false, error: "save_failed" }, { status: 502 });
  }
}
