import "server-only";
import { get, put } from "@vercel/blob";

/**
 * Settings the owner fills in at /admin (Telegram bot, Gemini key).
 * Stored as one PRIVATE JSON file in Vercel Blob: never served publicly, read only here on the server.
 * Values saved in the admin panel win over environment variables.
 */
export type Settings = {
  telegramBotToken?: string;
  telegramChatId?: string;
  geminiApiKey?: string;
  updatedAt?: string;
};

const PATH = "config/settings.json";
const TTL = 30_000; // each server instance re-reads at most every 30 s
let cache: { at: number; value: Settings } | null = null;

export const storageConfigured = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);

export async function readSettings(fresh = false): Promise<Settings> {
  if (!storageConfigured()) return {};
  if (!fresh && cache && Date.now() - cache.at < TTL) return cache.value;
  try {
    const r = await get(PATH, { access: "private", useCache: false });
    const value: Settings = r && r.statusCode === 200 ? JSON.parse(await new Response(r.stream).text()) : {};
    cache = { at: Date.now(), value };
    return value;
  } catch (e) {
    console.error("settings read failed", e instanceof Error ? e.message : e);
    return cache?.value ?? {};
  }
}

export async function writeSettings(patch: Settings) {
  const next: Settings = { ...(await readSettings(true)), ...patch, updatedAt: new Date().toISOString() };
  for (const k of Object.keys(next) as (keyof Settings)[]) if (next[k] === "") delete next[k];
  await put(PATH, JSON.stringify(next), {
    access: "private",
    contentType: "application/json",
    addRandomSuffix: false,
    allowOverwrite: true,
  });
  cache = { at: Date.now(), value: next };
  return next;
}

/** Effective Telegram config: admin panel first, then env. */
export async function telegramConfig() {
  const s = await readSettings();
  const token = s.telegramBotToken || process.env.TELEGRAM_BOT_TOKEN || "";
  const chatId = s.telegramChatId || process.env.TELEGRAM_CHAT_ID || "";
  return { token, chatId, ok: Boolean(token && chatId) };
}

export async function geminiKey() {
  const s = await readSettings();
  return s.geminiApiKey || process.env.GEMINI_API_KEY || "";
}

/** "123456:ABC…xyz" → "123456:•••xyz" */
export const mask = (v?: string) => (!v ? "" : v.length <= 8 ? "••••" : `${v.slice(0, v.indexOf(":") > 0 ? v.indexOf(":") + 1 : 4)}•••${v.slice(-4)}`);
