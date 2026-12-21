"use client";
import { useEffect, useState } from "react";
import { ArrowUpRight, Check, LoaderCircle, Phone } from "lucide-react";
import { links, site } from "@/config/site";
import type { Dict, Lang } from "@/lib/i18n";
import { isValidPhone, serviceIds, type ServiceId } from "@/lib/lead-schema";
import { submitLead } from "@/lib/submit-lead";
import { InstagramIcon, TelegramIcon } from "../ui/BrandIcons";
import { Reveal } from "../ui/Reveal";
import { SERVICE_EVENT } from "./Services";

export function Contact({ t, lang }: { t: Dict; lang: Lang }) {
  const f = t.contact.form;
  const [service, setService] = useState<ServiceId | "">("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState("");
  const [touched, setTouched] = useState(false);
  const [status, setStatus] = useState<"idle" | "sending" | "ok" | string>("idle");

  useEffect(() => {
    const on = (e: Event) => setService((e as CustomEvent<ServiceId>).detail);
    window.addEventListener(SERVICE_EVENT, on);
    return () => window.removeEventListener(SERVICE_EVENT, on);
  }, []);

  const nameOk = name.trim().length >= 2;
  const phoneOk = isValidPhone(phone);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!nameOk || !phoneOk || !consent) return;
    setStatus("sending");
    const r = await submitLead({ name, phone, message: message || undefined, service: service || undefined, consent: true, lang, source: "form", website });
    setStatus(r.ok ? "ok" : r.error);
  };
  const errMsg: Record<string, string> = { not_configured: f.notConfigured, rate_limited: f.rateLimited, validation: f.invalidPhone };
  const serviceLabel = (id: ServiceId) => (id === "other" ? f.other : t.services.items[id].title);

  const channels = [
    { href: links.tel, label: t.contact.call, value: site.phone, icon: <Phone className="size-5" />, ext: false },
    { href: links.telegram, label: t.contact.telegram, value: `@${site.telegram}`, icon: <TelegramIcon className="size-5" />, ext: true },
    { href: links.instagram, label: t.contact.instagram, value: `@${site.instagram}`, icon: <InstagramIcon className="size-5" />, ext: true },
  ];

  return (
    <section id="contact" className="relative overflow-hidden py-24 md:py-36">
      <div className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[26rem] w-[60rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/10 blur-[140px]" />
      <div className="container-x grid gap-12 lg:grid-cols-[1fr_1.05fr] lg:gap-20">
        <div>
          <Reveal><div className="flex items-center justify-between"><span className="eyebrow">{t.contact.eyebrow}</span><span className="font-mono text-xs text-dim">/09</span></div></Reveal>
          <Reveal delay={0.05}><h2 className="display mt-5 text-[clamp(2.2rem,6vw,4.8rem)] text-balance">{t.contact.title}</h2></Reveal>
          <Reveal delay={0.1}><p className="mt-5 max-w-md text-base leading-relaxed text-muted md:text-lg">{t.contact.subtitle}</p></Reveal>
          <div className="mt-10 grid gap-3">
            {channels.map((ch, i) => (
              <Reveal key={ch.href} delay={0.12 + i * 0.05}>
                <a href={ch.href} {...(ch.ext ? { target: "_blank", rel: "noopener" } : {})} data-track="contact"
                  className="group flex items-center gap-4 rounded-2xl border border-line bg-white/[0.02] p-4 transition-all duration-300 hover:border-accent/60 hover:bg-accent/[0.05]">
                  <span className="grid size-12 place-items-center rounded-full bg-white/[0.06] text-accent transition-colors group-hover:bg-accent group-hover:text-ink">{ch.icon}</span>
                  <span className="flex-1">
                    <span className="block text-xs text-muted">{ch.label}</span>
                    <span className="block font-bold">{ch.value}</span>
                  </span>
                  <ArrowUpRight className="size-5 text-dim transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white" />
                </a>
              </Reveal>
            ))}
          </div>
        </div>

        <Reveal delay={0.1}>
          <div className="surface p-6 md:p-9">
            {status === "ok" ? (
              <div className="grid min-h-[26rem] place-items-center text-center">
                <div>
                  <span className="mx-auto grid size-16 place-items-center rounded-full bg-accent text-ink"><Check className="size-8" /></span>
                  <p className="mx-auto mt-6 max-w-sm text-lg">{f.success}</p>
                </div>
              </div>
            ) : (
              <form onSubmit={submit} noValidate className="grid gap-5">
                <label className="grid gap-2 text-sm font-semibold">
                  {f.name}
                  <input className="field" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={80} placeholder={f.namePh} aria-invalid={touched && !nameOk} />
                  {touched && !nameOk && <span className="text-xs font-normal text-red-400">{f.invalidName}</span>}
                </label>
                <label className="grid gap-2 text-sm font-semibold">
                  {f.phone}
                  <input className="field" value={phone} onChange={(e) => setPhone(e.target.value)} type="tel" inputMode="tel" autoComplete="tel" maxLength={25} placeholder="+998 __ ___ __ __" aria-invalid={touched && !phoneOk} />
                  {touched && !phoneOk && <span className="text-xs font-normal text-red-400">{f.invalidPhone}</span>}
                </label>
                <label className="grid gap-2 text-sm font-semibold">
                  {f.service}
                  <select className="field" value={service} onChange={(e) => setService(e.target.value as ServiceId | "")}>
                    <option value="">{f.servicePh}</option>
                    {serviceIds.map((id) => <option key={id} value={id}>{serviceLabel(id)}</option>)}
                  </select>
                </label>
                <label className="grid gap-2 text-sm font-semibold">
                  {f.message}
                  <textarea className="field" value={message} onChange={(e) => setMessage(e.target.value)} maxLength={2000} rows={4} placeholder={f.messagePh} />
                </label>
                <input type="text" name="website" value={website} onChange={(e) => setWebsite(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] h-0 w-0 opacity-0" />
                <label className="flex items-start gap-3 text-sm text-muted">
                  <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 size-5 shrink-0 accent-[#FF7900]" />
                  <span>{f.consent}{touched && !consent && <span className="block text-xs text-red-400">{f.invalidConsent}</span>}</span>
                </label>
                <button type="submit" disabled={status === "sending"} className="btn btn-primary h-14 w-full text-base">
                  {status === "sending" ? <><LoaderCircle className="size-5 animate-spin" /> {f.sending}</> : <>{f.submit} <ArrowUpRight className="size-5" /></>}
                </button>
                {status !== "idle" && status !== "sending" && (
                  <p role="alert" className="rounded-xl border border-red-400/30 bg-red-400/[0.06] p-3 text-sm text-red-200">
                    {errMsg[status] ?? f.error}{" "}
                    <a href={links.telegram} target="_blank" rel="noopener" className="font-bold text-white underline underline-offset-4" data-track="form_error">@{site.telegram}</a>
                  </p>
                )}
              </form>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
