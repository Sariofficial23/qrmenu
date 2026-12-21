"use client";
import { AnimatePresence, LazyMotion, domAnimation, m } from "framer-motion";
import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Check, LoaderCircle } from "lucide-react";
import { estimate, formatMoney, pricing, type FeatureId, type ProjectTypeId, type TimelineId } from "@/config/pricing";
import type { Dict, Lang } from "@/lib/i18n";
import type { ServiceId } from "@/lib/lead-schema";
import { isValidPhone } from "@/lib/lead-schema";
import { submitLead } from "@/lib/submit-lead";
import { track } from "@/lib/track";
import { SectionHead } from "../ui/SectionHead";

const TYPE_SERVICE: Record<ProjectTypeId, ServiceId> = {
  landing: "web", website: "web", mobile: "mobile", telegramBot: "bots", miniApp: "miniapps", crm: "crm", ai: "ai", restaurant: "restaurant", video: "video", voice: "voice",
};

export function Calculator({ t, lang }: { t: Dict; lang: Lang }) {
  const c = t.calc;
  const [step, setStep] = useState(0);
  const [type, setType] = useState<ProjectTypeId | null>(null);
  const [features, setFeatures] = useState<FeatureId[]>([]);
  const [timeline, setTimeline] = useState<TimelineId>("standard");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<"idle" | "sending" | "ok" | string>("idle");
  const [touched, setTouched] = useState(false);

  const result = useMemo(() => (type ? estimate(type, features, timeline) : null), [type, features, timeline]);
  const toggle = (f: FeatureId) => setFeatures((v) => (v.includes(f) ? v.filter((x) => x !== f) : [...v, f]));
  const canNext = step === 0 ? Boolean(type) : true;

  const go = (n: number) => {
    setStep(n);
    if (n === 3 && type && result) track("CalculatorEstimate", { type, min: result.min, max: result.max });
  };

  const summary = type && result
    ? [
        `${c.steps[0]}: ${c.types[type]}`,
        `${c.steps[1]}: ${features.length ? features.map((f) => c.features[f]).join(", ") : "—"}`,
        `${c.steps[2]}: ${c.timelines[timeline].title}`,
        `${c.resultLabel}: ${formatMoney(result.min)} – ${formatMoney(result.max)}`,
        `${c.weeksLabel}: ${result.weeks[0]}–${result.weeks[1]} ${c.weeks}`,
      ]
    : [];

  const nameOk = name.trim().length >= 2;
  const phoneOk = isValidPhone(phone);
  const send = async () => {
    setTouched(true);
    if (!type || !nameOk || !phoneOk || !consent) return;
    setStatus("sending");
    const r = await submitLead({ name, phone, consent: true, lang, source: "calculator", service: TYPE_SERVICE[type], details: summary.join("\n") });
    setStatus(r.ok ? "ok" : r.error);
  };
  const errMsg: Record<string, string> = {
    not_configured: t.contact.form.notConfigured, rate_limited: t.contact.form.rateLimited,
    validation: t.contact.form.invalidPhone, network: t.contact.form.error, server: t.contact.form.error,
  };

  const tile = (active: boolean) =>
    `relative rounded-2xl border p-4 text-left transition-all duration-300 ${active ? "border-accent bg-accent/[0.08] shadow-[0_0_0_1px_rgba(255,121,0,.4)]" : "border-line bg-white/[0.02] hover:border-white/20"}`;

  return (
    <section id="calculator" className="container-x py-24 md:py-36">
      <SectionHead eyebrow={c.eyebrow} title={c.title} subtitle={c.subtitle} index="04" />
      <div className="surface overflow-hidden">
        {/* Progress */}
        <ol className="grid grid-cols-5 border-b border-line">
          {c.steps.map((s, i) => (
            <li key={s} className="relative px-2 py-4 text-center md:px-4">
              <span className={`font-mono text-[10px] uppercase tracking-[0.12em] md:text-[11px] ${i <= step ? "text-white" : "text-dim"}`}>
                <span className={i <= step ? "text-accent" : ""}>0{i + 1}</span>
                <span className="hidden md:inline"> · {s}</span>
              </span>
              <span className={`absolute inset-x-0 bottom-0 h-0.5 origin-left transition-transform duration-700 ${i <= step ? "scale-x-100 bg-accent" : "scale-x-0"}`} />
            </li>
          ))}
        </ol>

        <div className="min-h-[24rem] p-5 md:p-10">
          <p className="mb-6 font-display text-xl font-semibold md:hidden">{c.steps[step]}</p>
          <LazyMotion features={domAnimation} strict>
            <AnimatePresence mode="wait">
              <m.div key={step} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}>
                {step === 0 && (
                  <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
                    {(Object.keys(pricing.types) as ProjectTypeId[]).map((k) => (
                      <button key={k} type="button" aria-pressed={type === k} onClick={() => setType(k)} className={tile(type === k)}>
                        <span className="block text-sm font-bold leading-snug">{c.types[k]}</span>
                        <span className="mt-2 block font-mono text-[11px] text-dim">{formatMoney(pricing.types[k].base)}+</span>
                        {type === k && <Check className="absolute right-3 top-3 size-4 text-accent" />}
                      </button>
                    ))}
                  </div>
                )}

                {step === 1 && (
                  <div>
                    <p className="mb-5 text-sm text-muted">{c.featuresHint}</p>
                    <div className="flex flex-wrap gap-2.5">
                      {(Object.keys(pricing.features) as FeatureId[]).map((f) => {
                        const on = features.includes(f);
                        return (
                          <button key={f} type="button" aria-pressed={on} onClick={() => toggle(f)}
                            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-semibold transition-all ${on ? "border-accent bg-accent text-ink" : "border-line-strong text-white/80 hover:border-white/30"}`}>
                            {on ? <Check className="size-4" /> : <span className="size-4 rounded-full border border-white/25" />}
                            {c.features[f]}
                            <span className={`font-mono text-[11px] ${on ? "text-ink/70" : "text-dim"}`}>+{formatMoney(pricing.features[f])}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div className="grid gap-3 md:grid-cols-3">
                    {(Object.keys(pricing.timelines) as TimelineId[]).map((k) => (
                      <button key={k} type="button" aria-pressed={timeline === k} onClick={() => setTimeline(k)} className={`${tile(timeline === k)} p-6`}>
                        <span className="block font-display text-lg font-semibold">{c.timelines[k].title}</span>
                        <span className="mt-1 block text-sm text-muted">{c.timelines[k].desc}</span>
                        <span className="mt-4 block font-mono text-xs text-dim">×{pricing.timelines[k]}</span>
                      </button>
                    ))}
                  </div>
                )}

                {step === 3 && result && (
                  <div className="grid gap-8 md:grid-cols-[1.2fr_1fr] md:items-end">
                    <div>
                      <p className="eyebrow">{c.resultLabel}</p>
                      <p className="display mt-4 text-[clamp(2.2rem,6vw,4.4rem)] leading-none">
                        <span className="text-gradient">{formatMoney(result.min)}</span>
                        <span className="text-white/30"> – </span>
                        {formatMoney(result.max)}
                      </p>
                      <p className="mt-4 text-white/80">
                        {c.weeksLabel}: <b>{result.weeks[0]}–{result.weeks[1]} {c.weeks}</b>
                      </p>
                      <p className="mt-5 max-w-lg rounded-xl border border-accent/30 bg-accent/[0.06] p-4 text-sm leading-relaxed text-white/80">{c.disclaimer}</p>
                    </div>
                    <div className="rounded-2xl border border-line bg-white/[0.02] p-5">
                      <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-dim">{c.summary}</p>
                      <ul className="mt-3 space-y-2 text-sm text-white/80">{summary.slice(0, 3).map((s) => <li key={s}>{s}</li>)}</ul>
                    </div>
                  </div>
                )}

                {step === 4 && (
                  status === "ok" ? (
                    <div className="grid min-h-[16rem] place-items-center text-center">
                      <div>
                        <span className="mx-auto grid size-14 place-items-center rounded-full bg-accent text-ink"><Check className="size-7" /></span>
                        <p className="mt-5 max-w-md text-lg">{t.contact.form.success}</p>
                      </div>
                    </div>
                  ) : (
                    <form className="grid gap-4 md:max-w-xl" noValidate onSubmit={(e) => { e.preventDefault(); send(); }}>
                      <label className="grid gap-2 text-sm font-semibold">
                        {t.contact.form.name}
                        <input className="field" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={80} placeholder={t.contact.form.namePh} aria-invalid={touched && !nameOk} />
                        {touched && !nameOk && <span className="text-xs font-normal text-red-400">{t.contact.form.invalidName}</span>}
                      </label>
                      <label className="grid gap-2 text-sm font-semibold">
                        {t.contact.form.phone}
                        <input className="field" value={phone} onChange={(e) => setPhone(e.target.value)} type="tel" inputMode="tel" autoComplete="tel" maxLength={25} placeholder="+998 __ ___ __ __" aria-invalid={touched && !phoneOk} />
                        {touched && !phoneOk && <span className="text-xs font-normal text-red-400">{t.contact.form.invalidPhone}</span>}
                      </label>
                      <label className="flex items-start gap-3 text-sm text-muted">
                        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 size-5 accent-[#FF7900]" />
                        <span>{t.contact.form.consent}{touched && !consent && <span className="block text-xs text-red-400">{t.contact.form.invalidConsent}</span>}</span>
                      </label>
                      <button type="submit" disabled={status === "sending"} className="btn btn-primary w-full md:w-fit">
                        {status === "sending" ? <><LoaderCircle className="size-4 animate-spin" /> {t.contact.form.sending}</> : c.getExact}
                      </button>
                      {status !== "idle" && status !== "sending" && <p role="alert" className="text-sm text-red-400">{errMsg[status] ?? t.contact.form.error}</p>}
                    </form>
                  )
                )}
              </m.div>
            </AnimatePresence>
          </LazyMotion>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-line p-4 md:px-10">
          <button type="button" onClick={() => go(Math.max(0, step - 1))} disabled={step === 0} className="btn btn-ghost h-11 px-4 disabled:opacity-30">
            <ArrowLeft className="size-4" /> {c.back}
          </button>
          {result && step < 4 && (
            <span className="hidden font-mono text-xs text-muted sm:block">≈ {formatMoney(result.min)} – {formatMoney(result.max)}</span>
          )}
          {step < 4 && (
            <button type="button" onClick={() => go(step + 1)} disabled={!canNext} className="btn btn-primary h-11 px-5 disabled:opacity-40 disabled:shadow-none">
              {step === 3 ? c.getExact : c.next} <ArrowRight className="size-4" />
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
