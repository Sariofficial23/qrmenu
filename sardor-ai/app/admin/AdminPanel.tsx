"use client";

import { useCallback, useEffect, useState } from "react";
import { Bot, CheckCircle2, KeyRound, Loader2, LogOut, Search, Send, Sparkles, TriangleAlert } from "lucide-react";

type State = {
  storage: boolean;
  telegramBotToken: string;
  telegramChatId: string;
  geminiApiKey: string;
  env: { telegram: boolean; gemini: boolean };
  updatedAt: string | null;
};
type Note = { kind: "ok" | "err"; text: string } | null;

const ERR: Record<string, string> = {
  wrong_password: "Неверный пароль.",
  rate_limited: "Слишком много попыток. Подождите 15 минут.",
  no_password: "Пароль администратора не задан (переменная ADMIN_PASSWORD в Vercel).",
  no_storage: "Хранилище не подключено (Vercel Blob). Сохранение недоступно.",
  save_failed: "Не удалось сохранить. Попробуйте ещё раз.",
  not_configured: "Сначала сохраните токен бота и Chat ID.",
  no_token: "Сначала сохраните токен бота.",
  telegram: "Telegram отклонил запрос. Проверьте токен и что бот добавлен в чат.",
  timeout: "Telegram не ответил. Попробуйте ещё раз.",
  unauthorized: "Сессия истекла. Войдите снова.",
};
const FIELD_ERR: Record<string, string> = {
  telegramBotToken: "Токен выглядит неверно. Формат: 123456789:AA…",
  telegramChatId: "Chat ID: число (для групп начинается с -100…) или @username канала.",
  geminiApiKey: "Ключ Gemini выглядит неверно.",
};

// Telegram's own error text → what to do about it.
function tgHint(detail: string) {
  const d = detail.toLowerCase();
  if (d.includes("can't initiate conversation") || d.includes("bot can't send messages to bots"))
    return "Бот не может написать первым. Откройте своего бота в Telegram и нажмите «Start» (/start), затем снова «Отправить тест». Или укажите Chat ID группы, в которую добавлен бот.";
  if (d.includes("chat not found"))
    return "Чат не найден. Проверьте Chat ID: для групп он начинается с «-» (часто «-100…»). Нажмите «Найти чаты», чтобы выбрать из списка.";
  if (d.includes("bot was kicked") || d.includes("not a member") || d.includes("bot is not a member"))
    return "Бота нет в этой группе. Добавьте бота в группу и повторите.";
  if (d.includes("blocked by the user")) return "Вы заблокировали бота. Разблокируйте его в Telegram и нажмите «Start».";
  if (d.includes("unauthorized")) return "Неверный токен бота. Скопируйте его заново в @BotFather.";
  if (d.includes("upgraded to a supergroup")) return "Группа стала супергруппой, у неё новый Chat ID. Нажмите «Найти чаты» и выберите её снова.";
  return detail ? `Telegram ответил: ${detail}` : "";
}

async function api(url: string, init?: RequestInit) {
  const r = await fetch(url, { ...init, headers: { "Content-Type": "application/json" } });
  const j = await r.json().catch(() => ({ ok: false, error: "network" }));
  return j as Record<string, unknown> & { ok: boolean; error?: string };
}

export function AdminPanel({ initialAuthed, passwordSet }: { initialAuthed: boolean; passwordSet: boolean }) {
  const [authed, setAuthed] = useState(initialAuthed);
  if (!authed) return <Login passwordSet={passwordSet} onDone={() => setAuthed(true)} />;
  return <Settings onLogout={() => setAuthed(false)} />;
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto w-full max-w-xl px-5 py-10 sm:py-16">
      <p className="mb-8 text-lg font-extrabold tracking-wide">
        SARDOR<span className="text-accent">.AI</span> <span className="ml-2 text-sm font-medium text-muted">админ-панель</span>
      </p>
      {children}
    </main>
  );
}

function Banner({ note }: { note: Note }) {
  if (!note) return null;
  const ok = note.kind === "ok";
  return (
    <p className={`mt-4 flex items-start gap-2 rounded-2xl border px-4 py-3 text-sm ${ok ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-200" : "border-red-500/30 bg-red-500/10 text-red-200"}`} role="status">
      {ok ? <CheckCircle2 className="mt-0.5 size-4 shrink-0" /> : <TriangleAlert className="mt-0.5 size-4 shrink-0" />}
      <span>{note.text}</span>
    </p>
  );
}

function Login({ passwordSet, onDone }: { passwordSet: boolean; onDone: () => void }) {
  const [pw, setPw] = useState("");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<Note>(passwordSet ? null : { kind: "err", text: ERR.no_password });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const j = await api("/api/admin/login", { method: "POST", body: JSON.stringify({ password: pw }) });
    setBusy(false);
    if (j.ok) onDone();
    else setNote({ kind: "err", text: ERR[j.error ?? ""] ?? "Ошибка входа." });
  }

  return (
    <Shell>
      <form onSubmit={submit} className="surface rounded-3xl p-6 sm:p-8">
        <h1 className="flex items-center gap-2 text-xl font-bold"><KeyRound className="size-5 text-accent" /> Вход</h1>
        <label className="mt-6 block text-sm text-muted" htmlFor="pw">Пароль администратора</label>
        <input id="pw" type="password" autoComplete="current-password" className="field mt-2" value={pw} onChange={(e) => setPw(e.target.value)} required />
        <button className="btn btn-primary mt-5 w-full justify-center" disabled={busy || !passwordSet}>
          {busy ? <Loader2 className="size-4 animate-spin" /> : null} Войти
        </button>
        <Banner note={note} />
      </form>
    </Shell>
  );
}

function Settings({ onLogout }: { onLogout: () => void }) {
  const [s, setS] = useState<State | null>(null);
  const [token, setToken] = useState("");
  const [chatId, setChatId] = useState("");
  const [gemini, setGemini] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [note, setNote] = useState<Note>(null);
  const [chats, setChats] = useState<{ id: string; title: string; type: string }[] | null>(null);

  const load = useCallback(async () => {
    const j = await api("/api/admin/settings");
    if (!j.ok) {
      if (j.error === "unauthorized") onLogout();
      return;
    }
    const st = j as unknown as State;
    setS(st);
    setChatId(st.telegramChatId);
  }, [onLogout]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial fetch
    void load();
  }, [load]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const body: Record<string, string> = { telegramChatId: chatId.trim() };
    if (token.trim()) body.telegramBotToken = token.trim();
    if (gemini.trim()) body.geminiApiKey = gemini.trim();
    setBusy("save");
    setNote(null);
    const j = await api("/api/admin/settings", { method: "PUT", body: JSON.stringify(body) });
    setBusy(null);
    if (j.ok) {
      setToken("");
      setGemini("");
      setNote({ kind: "ok", text: "Сохранено. Теперь нажмите «Отправить тест»." });
      void load();
    } else if (j.error === "validation") {
      const f = (j.fields as string[]) ?? [];
      setNote({ kind: "err", text: f.map((k) => FIELD_ERR[k] ?? k).join(" ") });
    } else setNote({ kind: "err", text: ERR[j.error ?? ""] ?? "Ошибка." });
  }

  async function tg(action: "test" | "chats") {
    setBusy(action);
    setNote(null);
    const j = await api("/api/admin/telegram", { method: "POST", body: JSON.stringify({ action }) });
    setBusy(null);
    if (!j.ok) return setNote({ kind: "err", text: tgHint(String(j.detail ?? "")) || ERR[j.error ?? ""] || "Ошибка." });
    if (action === "test") setNote({ kind: "ok", text: "Тестовое сообщение отправлено. Проверьте Telegram." });
    else {
      const list = (j.chats as { id: string; title: string; type: string }[]) ?? [];
      setChats(list);
      if (!list.length) setNote({ kind: "err", text: "Бот пока не видит чатов. Добавьте бота в группу и напишите там любое сообщение, затем нажмите ещё раз." });
    }
  }

  async function clear(field: "telegramBotToken" | "geminiApiKey") {
    if (!confirm("Удалить сохранённое значение?")) return;
    await api("/api/admin/settings", { method: "PUT", body: JSON.stringify({ [field]: "" }) });
    void load();
  }

  async function logout() {
    await api("/api/admin/login", { method: "DELETE" });
    onLogout();
  }

  if (!s) return <Shell><Loader2 className="size-6 animate-spin text-accent" /></Shell>;
  const tgActive = Boolean((s.telegramBotToken && s.telegramChatId) || s.env.telegram);

  return (
    <Shell>
      {!s.storage && <Banner note={{ kind: "err", text: ERR.no_storage }} />}

      <form onSubmit={save} className="surface mt-4 rounded-3xl p-6 sm:p-8">
        <div className="flex items-center justify-between gap-3">
          <h1 className="flex items-center gap-2 text-xl font-bold"><Bot className="size-5 text-accent" /> Telegram-бот для заявок</h1>
          <span className={`chip shrink-0 whitespace-nowrap text-xs ${tgActive ? "text-emerald-300" : "text-red-300"}`}>{tgActive ? "работает" : "не настроен"}</span>
        </div>

        <ol className="mt-4 list-decimal space-y-1 pl-5 text-sm text-muted">
          <li>В Telegram откройте @BotFather → /newbot (или /mybots для существующего) и скопируйте токен.</li>
          <li>Добавьте бота в группу, куда должны приходить заявки, и напишите там любое сообщение. Если заявки нужны в личку, откройте бота и нажмите «Start».</li>
          <li>Вставьте токен, сохраните, нажмите «Найти чаты» и выберите группу.</li>
          <li>Сохраните ещё раз и нажмите «Отправить тест».</li>
        </ol>

        <label className="mt-6 block text-sm text-muted" htmlFor="token">Токен бота</label>
        {s.telegramBotToken && (
          <p className="mt-1 flex items-center gap-2 text-xs text-muted">
            Сохранён: <code className="text-white">{s.telegramBotToken}</code>
            <button type="button" onClick={() => clear("telegramBotToken")} className="underline">удалить</button>
          </p>
        )}
        <input id="token" className="field mt-2 font-mono text-sm" placeholder={s.telegramBotToken ? "оставьте пустым, чтобы не менять" : "123456789:AA…"} value={token} onChange={(e) => setToken(e.target.value)} autoComplete="off" spellCheck={false} />

        <label className="mt-5 block text-sm text-muted" htmlFor="chat">Chat ID (группа или ваш личный чат)</label>
        <input id="chat" className="field mt-2 font-mono text-sm" placeholder="-100… или 123456789" value={chatId} onChange={(e) => setChatId(e.target.value)} autoComplete="off" spellCheck={false} />

        {chats && chats.length > 0 && (
          <ul className="mt-3 space-y-2">
            {chats.map((c) => (
              <li key={c.id}>
                <button type="button" onClick={() => setChatId(c.id)} className={`w-full rounded-xl border px-3 py-2 text-left text-sm transition ${chatId === c.id ? "border-accent bg-accent/10" : "border-white/10 hover:border-white/25"}`}>
                  <span className="font-medium">{c.title || "Без названия"}</span>
                  <span className="ml-2 text-xs text-muted">{c.type} · {c.id}</span>
                </button>
              </li>
            ))}
          </ul>
        )}

        <details className="mt-6 rounded-2xl border border-white/10 px-4 py-3">
          <summary className="flex cursor-pointer items-center gap-2 text-sm"><Sparkles className="size-4 text-accent" /> Ключ Gemini для ИИ-консультанта (необязательно)</summary>
          {s.geminiApiKey && (
            <p className="mt-3 flex items-center gap-2 text-xs text-muted">
              Сохранён: <code className="text-white">{s.geminiApiKey}</code>
              <button type="button" onClick={() => clear("geminiApiKey")} className="underline">удалить</button>
            </p>
          )}
          <input className="field mt-3 font-mono text-sm" placeholder="AIza… (aistudio.google.com → Get API key)" value={gemini} onChange={(e) => setGemini(e.target.value)} autoComplete="off" spellCheck={false} />
        </details>

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <button className="btn btn-primary justify-center" disabled={busy !== null || !s.storage}>
            {busy === "save" && <Loader2 className="size-4 animate-spin" />} Сохранить
          </button>
          <button type="button" onClick={() => tg("chats")} className="btn btn-ghost justify-center" disabled={busy !== null}>
            {busy === "chats" ? <Loader2 className="size-4 animate-spin" /> : <Search className="size-4" />} Найти чаты
          </button>
          <button type="button" onClick={() => tg("test")} className="btn btn-ghost justify-center" disabled={busy !== null}>
            {busy === "test" ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />} Отправить тест
          </button>
        </div>
        <Banner note={note} />
        {s.updatedAt && <p className="mt-4 text-xs text-muted">Изменено: {new Date(s.updatedAt).toLocaleString("ru-RU")}</p>}
      </form>

      <p className="mt-6 text-xs leading-relaxed text-muted">
        Ключи хранятся в закрытом хранилище Vercel Blob и используются только на сервере. В браузер они не возвращаются, вы видите лишь замаскированный вид.
      </p>
      <button onClick={logout} className="mt-6 inline-flex items-center gap-2 text-sm text-muted hover:text-white"><LogOut className="size-4" /> Выйти</button>
    </Shell>
  );
}
