"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowUp, Check, LoaderCircle, RotateCcw, Sparkles } from "lucide-react";
import type { Dict, Lang } from "@/lib/i18n";
import type { ChatLead } from "@/lib/lead-schema";
import { submitLead } from "@/lib/submit-lead";
import { track } from "@/lib/track";
import { Reveal } from "../ui/Reveal";

type Msg = { role: "user" | "model"; text: string };
type State = "checking" | "ready" | "off";
const STORE = "sardor-chat";

export function Consultant({ t, lang }: { t: Dict; lang: Lang }) {
  const c = t.chat;
  const [state, setState] = useState<State>("checking");
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lead, setLead] = useState<ChatLead | null>(null);
  const [consent, setConsent] = useState(false);
  const [leadStatus, setLeadStatus] = useState<"idle" | "sending" | "ok" | "err">("idle");
  const scroller = useRef<HTMLDivElement>(null);

  // Is Gemini configured? Restore the session's conversation.
  useEffect(() => {
    let alive = true;
    const restore = () => {
      try {
        const saved = JSON.parse(sessionStorage.getItem(STORE) || "[]");
        if (Array.isArray(saved)) setMsgs(saved.slice(-30));
      } catch { /* ignore */ }
    };
    fetch("/api/chat", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (!alive) return;
        setState(d.configured ? "ready" : "off");
        if (d.configured) restore();
      })
      .catch(() => alive && setState("off"));
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    try { sessionStorage.setItem(STORE, JSON.stringify(msgs.slice(-30))); } catch { /* ignore */ }
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" });
  }, [msgs, busy, lead]);

  const send = async (text: string) => {
    const q = text.trim().slice(0, 2000);
    if (!q || busy || state !== "ready") return;
    const next: Msg[] = [...msgs, { role: "user", text: q }];
    if (!msgs.length) track("ChatStarted", { lang });
    setMsgs(next);
    setInput("");
    setBusy(true);
    setError(null);
    try {
      const r = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lang, messages: next.slice(-20) }),
        signal: AbortSignal.timeout(30_000),
      });
      const d = await r.json().catch(() => ({}));
      if (r.status === 503) { setState("off"); return; }
      if (r.status === 429) { setError(c.rateLimited); return; }
      if (!r.ok || !d.ok) { setError(c.error); return; }
      setMsgs((m) => [...m, { role: "model", text: d.reply }]);
      if (d.lead) { setLead(d.lead); setLeadStatus("idle"); setConsent(false); }
    } catch {
      setError(c.error);
    } finally {
      setBusy(false);
    }
  };

  const sendLead = async () => {
    if (!lead || !consent) return;
    setLeadStatus("sending");
    const details = [
      lead.business && `${c.leadFields.business}: ${lead.business}`,
      lead.need && `${c.leadFields.need}: ${lead.need}`,
      lead.brief && `${c.leadFields.brief}: ${lead.brief}`,
    ].filter(Boolean).join("\n");
    const r = await submitLead({ name: lead.name, phone: lead.phone, consent: true, lang, source: "chat", details });
    setLeadStatus(r.ok ? "ok" : "err");
  };

  const reset = () => {
    setMsgs([]); setLead(null); setError(null); setLeadStatus("idle");
  };

  return (
    <section id="ai" className="relative overflow-hidden border-y border-line bg-[#0e0e10] py-24 md:py-36">
      <div className="pointer-events-none absolute -left-20 top-1/4 size-[30rem] rounded-full bg-accent/10 blur-[130px]" />
      <div className="container-x relative grid items-start gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
        <div className="lg:sticky lg:top-28">
          <Reveal><span className="eyebrow">{c.eyebrow}</span></Reveal>
          <Reveal delay={0.05}><h2 className="display mt-5 text-[clamp(1.75rem,4.4vw,3.4rem)] text-balance">{c.title}</h2></Reveal>
          <Reveal delay={0.1}><p className="mt-5 max-w-lg text-base leading-relaxed text-muted md:text-lg">{c.subtitle}</p></Reveal>
          <Reveal delay={0.15}>
            <ol className="mt-8 grid gap-3 font-mono text-[12px] text-white/70">
              {t.process.steps.slice(0, 3).map((s, i) => (
                <li key={s.title} className="flex items-center gap-3">
                  <span className="grid size-7 place-items-center rounded-full border border-line-strong text-accent">{i + 1}</span>
                  {s.title}
                </li>
              ))}
            </ol>
          </Reveal>
        </div>

        <Reveal delay={0.1}>
          <div className="surface flex h-[min(640px,82svh)] flex-col overflow-hidden shadow-[0_40px_120px_-40px_rgba(255,121,0,.25)]">
            <div className="flex items-center gap-3 border-b border-line px-5 py-4">
              <span className="relative grid size-10 place-items-center rounded-full bg-gradient-to-br from-accent to-accent-2 text-ink">
                <Sparkles className="size-5" />
                <span className={`absolute -bottom-0.5 -right-0.5 size-3 rounded-full border-2 border-card ${state === "ready" ? "bg-emerald-400" : "bg-zinc-500"}`} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold">{c.name}</p>
                <p className="truncate text-xs text-muted">{state === "off" ? "—" : c.online}</p>
              </div>
              {msgs.length > 0 && (
                <button type="button" onClick={reset} className="grid size-9 place-items-center rounded-full border border-line-strong text-muted hover:text-white" aria-label={c.reset} title={c.reset}>
                  <RotateCcw className="size-4" />
                </button>
              )}
            </div>

            <div ref={scroller} className="flex-1 space-y-3 overflow-y-auto px-4 py-5 md:px-5" aria-live="polite">
              <Bubble role="model">{c.greeting}</Bubble>
              {msgs.map((m, i) => <Bubble key={i} role={m.role}>{m.text}</Bubble>)}
              {busy && (
                <div className="flex w-fit items-center gap-2 rounded-2xl rounded-bl-md bg-white/[0.05] px-4 py-3 text-sm text-muted">
                  <LoaderCircle className="size-4 animate-spin text-accent" /> {c.thinking}
                </div>
              )}
              {state === "off" && (
                <div className="rounded-2xl border border-accent/30 bg-accent/[0.06] p-4 text-sm leading-relaxed">
                  <p>{c.notConfigured}</p>
                  <a href="#contact" className="btn btn-primary mt-4 h-11 w-full text-sm">{c.toForm}</a>
                </div>
              )}
              {error && (
                <div role="alert" className="rounded-2xl border border-red-400/30 bg-red-400/[0.06] p-4 text-sm">
                  <p>{error}</p>
                  <a href="#contact" className="mt-2 inline-block font-bold text-accent underline-offset-4 hover:underline">{c.toForm}</a>
                </div>
              )}
              {lead && (
                <div className="rounded-2xl border border-accent/40 bg-ink p-4 text-sm">
                  <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-accent">{c.leadTitle}</p>
                  <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5">
                    {(["name", "phone", "business", "need", "brief"] as const).map((k) => lead[k] ? (
                      <div key={k} className="contents"><dt className="text-dim">{c.leadFields[k]}</dt><dd className="text-white/90">{lead[k]}</dd></div>
                    ) : null)}
                  </dl>
                  {leadStatus === "ok" ? (
                    <p className="mt-4 flex items-center gap-2 font-semibold text-emerald-300"><Check className="size-4" /> {c.leadSent}</p>
                  ) : (
                    <>
                      <label className="mt-4 flex items-start gap-2.5 text-muted">
                        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 size-4 accent-[#FF7900]" />
                        {c.leadConsent}
                      </label>
                      <button type="button" onClick={sendLead} disabled={!consent || leadStatus === "sending"} className="btn btn-primary mt-3 h-11 w-full text-sm disabled:opacity-40">
                        {leadStatus === "sending" ? <LoaderCircle className="size-4 animate-spin" /> : c.leadSend}
                      </button>
                      {leadStatus === "err" && <p className="mt-2 text-xs text-red-400">{t.contact.form.error}</p>}
                    </>
                  )}
                </div>
              )}
            </div>

            {state !== "off" && msgs.length === 0 && (
              <div className="no-scrollbar flex gap-2 overflow-x-auto px-4 pb-3">
                {c.suggestions.map((s) => (
                  <button key={s} type="button" onClick={() => send(s)} disabled={state !== "ready"} className="chip shrink-0 text-white/80 hover:border-accent hover:text-white disabled:opacity-50">{s}</button>
                ))}
              </div>
            )}

            <form className="flex items-end gap-2 border-t border-line p-3" onSubmit={(e) => { e.preventDefault(); send(input); }}>
              <label htmlFor="chat-input" className="sr-only">{c.placeholder}</label>
              <textarea
                id="chat-input"
                rows={1}
                value={input}
                maxLength={2000}
                disabled={state !== "ready"}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input); } }}
                placeholder={state === "off" ? c.notConfigured.split(".")[0] : c.placeholder}
                className="field max-h-32 min-h-12 flex-1 resize-none py-3 text-[15px] disabled:opacity-50"
              />
              <button type="submit" disabled={!input.trim() || busy || state !== "ready"} aria-label={c.send} className="grid size-12 shrink-0 place-items-center rounded-full bg-accent text-ink transition-opacity disabled:opacity-30">
                <ArrowUp className="size-5" />
              </button>
            </form>
            <p className="px-4 pb-3 text-center text-[11px] text-dim">{c.disclaimer}</p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Bubble({ role, children }: { role: Msg["role"]; children: React.ReactNode }) {
  const me = role === "user";
  return (
    <div className={`max-w-[88%] whitespace-pre-wrap break-words rounded-2xl px-4 py-3 text-[15px] leading-relaxed ${me ? "ml-auto rounded-br-md bg-accent font-medium text-ink" : "rounded-bl-md bg-white/[0.05] text-white/90"}`}>
      {children}
    </div>
  );
}
