"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Plus, X } from "lucide-react";
import { projects, type Project, type ProjectId } from "@/config/projects";
import type { Dict } from "@/lib/i18n";
import type { ServiceId } from "@/lib/lead-schema";
import { track } from "@/lib/track";
import { Mockup } from "../ui/Mockups";
import { Reveal } from "../ui/Reveal";
import { SectionHead } from "../ui/SectionHead";
import { pickService } from "./Services";

const SERVICE_FOR: Record<ProjectId, ServiceId> = {
  yukzor: "web", saudiyaga: "web", umra: "web", monitoring: "video", delivery: "bots", clopos: "restaurant",
};

function Screen({ p, i, t, sizes }: { p: Project; i: 0 | 1 | 2; t: Dict; sizes: string }) {
  const real = i === 0 && p.cover;
  return (
    <div className="relative h-full w-full overflow-hidden">
      {real ? (
        <Image src={p.cover!} alt={`${p.name} — ${t.work.items[p.id].screens[0]}`} fill sizes={sizes} quality={70} className="object-cover" />
      ) : (
        <div aria-hidden className="h-full w-full">
          <Mockup kind={p.demo} screen={i} />
        </div>
      )}
      <span className={`absolute right-3 top-3 rounded-full px-2.5 py-1 font-mono text-[9px] font-medium uppercase tracking-[0.14em] backdrop-blur-md ${real ? "bg-ink/80 text-emerald-300 ring-1 ring-emerald-300/30" : "bg-ink/70 text-white/60 ring-1 ring-white/10"}`}>
        {real ? t.work.realLabel : t.work.demoLabel}
      </span>
    </div>
  );
}

function ProjectDialog({ p, t, onClose }: { p: Project; t: Dict; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [shot, setShot] = useState<0 | 1 | 2>(0);
  const item = t.work.items[p.id];

  useEffect(() => {
    const d = ref.current;
    d?.showModal();
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, []);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && ref.current?.close()}
      aria-labelledby={`dlg-${p.id}`}
      className="m-0 h-[100dvh] max-h-none w-full max-w-none bg-transparent p-0 text-white backdrop:bg-black/75 backdrop:backdrop-blur-sm md:m-auto md:h-auto md:max-h-[92vh] md:max-w-5xl md:rounded-3xl"
    >
      <div className="flex h-full flex-col overflow-y-auto bg-card md:rounded-3xl md:border md:border-line">
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-line bg-card/90 px-5 py-4 backdrop-blur md:px-8">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-accent">{item.category}</p>
            <h3 id={`dlg-${p.id}`} className="display mt-1 text-2xl md:text-3xl">{p.name}</h3>
          </div>
          <button type="button" onClick={() => ref.current?.close()} aria-label={t.work.close} className="grid size-11 shrink-0 place-items-center rounded-full border border-line-strong hover:bg-white/5">
            <X className="size-5" />
          </button>
        </div>

        <div className="grid gap-8 p-5 md:grid-cols-[1.35fr_1fr] md:p-8">
          <div>
            <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-line">
              <Screen p={p} i={shot} t={t} sizes="(max-width: 768px) 100vw, 60vw" />
            </div>
            <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.14em] text-dim">{t.work.screens}</p>
            <div role="tablist" className="mt-2 grid grid-cols-3 gap-2">
              {([0, 1, 2] as const).map((i) => (
                <button
                  key={i}
                  role="tab"
                  type="button"
                  aria-selected={shot === i}
                  onClick={() => setShot(i)}
                  className={`overflow-hidden rounded-xl border text-left transition-colors ${shot === i ? "border-accent" : "border-line hover:border-white/20"}`}
                >
                  <div className="pointer-events-none relative aspect-[16/10] [&_span.absolute.right-3]:hidden">
                    <Screen p={p} i={i} t={t} sizes="20vw" />
                  </div>
                  <span className="block truncate px-2 py-1.5 text-[11px] text-muted">{item.screens[i]}</span>
                </button>
              ))}
            </div>
            {!(p.cover && shot === 0) && <p className="mt-3 text-xs text-dim">{t.work.demoNote}</p>}
          </div>

          <div className="flex flex-col">
            {p.status && (
              <span className="chip w-fit text-white/80">
                <span className={`size-1.5 rounded-full ${p.status === "live" ? "bg-emerald-400" : "bg-accent"}`} />
                {t.work.status[p.status]}
              </span>
            )}
            <p className="mt-4 leading-relaxed text-white/85">{item.description}</p>

            <h4 className="mt-7 font-mono text-[11px] uppercase tracking-[0.14em] text-dim">{t.work.features}</h4>
            <ul className="mt-3 space-y-2 text-sm text-white/80">
              {item.features.map((f) => (
                <li key={f} className="flex gap-2.5"><span className="mt-2 size-1 shrink-0 rounded-full bg-accent" />{f}</li>
              ))}
            </ul>

            <h4 className="mt-7 font-mono text-[11px] uppercase tracking-[0.14em] text-dim">{t.work.tech}</h4>
            {p.tech.length ? (
              <div className="mt-3 flex flex-wrap gap-1.5">{p.tech.map((s) => <span key={s} className="chip text-white/75">{s}</span>)}</div>
            ) : (
              <p className="mt-3 text-sm text-dim">{t.work.noTech}</p>
            )}

            <div className="mt-8 flex flex-col gap-3 pt-2 md:mt-auto">
              {p.url ? (
                <a href={p.url} target="_blank" rel="noopener" className="btn btn-ghost" data-track={`project_${p.id}`}>
                  {t.work.openProject} <ArrowUpRight className="size-4" />
                </a>
              ) : (
                <p className="text-sm text-dim">{t.work.noLink}</p>
              )}
              <a
                href="#contact"
                className="btn btn-primary"
                onClick={() => {
                  pickService(SERVICE_FOR[p.id]);
                  ref.current?.close();
                }}
              >
                {t.work.discuss}
              </a>
            </div>
          </div>
        </div>
      </div>
    </dialog>
  );
}

export function Work({ t }: { t: Dict }) {
  const [open, setOpen] = useState<Project | null>(null);
  return (
    <section id="work" className="relative overflow-x-clip py-24 md:py-36">
      <div className="pointer-events-none absolute left-1/2 top-40 -z-10 h-[30rem] w-[60rem] -translate-x-1/2 rounded-full bg-accent/[0.07] blur-[120px]" />
      <div className="container-x">
        <SectionHead eyebrow={t.work.eyebrow} title={t.work.title} subtitle={t.work.subtitle} index="02" />
        <div className="grid gap-5 md:grid-cols-2 md:gap-6">
          {projects.map((p, i) => {
            const item = t.work.items[p.id];
            return (
              <Reveal key={p.id} as="article" delay={(i % 2) * 0.08} className={i % 2 === 1 ? "md:translate-y-16" : ""}>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(p);
                    track("ViewContent", { content_name: p.name });
                  }}
                  className="group block w-full text-left"
                  aria-haspopup="dialog"
                >
                  <div className="relative aspect-[16/11] overflow-hidden rounded-3xl border border-line bg-card">
                    <div className="absolute inset-0 transition-transform duration-[1.2s] ease-[var(--ease-out-expo)] group-hover:scale-[1.04]">
                      <Screen p={p} i={0} t={t} sizes="(max-width: 768px) 100vw, 50vw" />
                    </div>
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-transparent" />
                    <span className="absolute bottom-4 left-4 font-mono text-[11px] text-white/60">0{i + 1}</span>
                    <span className="absolute bottom-4 right-4 grid size-11 place-items-center rounded-full bg-white text-ink transition-all duration-500 group-hover:rotate-90 group-hover:bg-accent">
                      <Plus className="size-5" />
                    </span>
                  </div>
                  <div className="mt-5 flex items-start justify-between gap-4 px-1">
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-accent">{item.category}</p>
                      <h3 className="display mt-2 text-2xl md:text-[2rem]">{p.name}</h3>
                      <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">{item.summary}</p>
                    </div>
                    {p.status && <span className="chip mt-1 shrink-0 text-[11px]">{t.work.status[p.status]}</span>}
                  </div>
                  {p.tech.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-1.5 px-1">
                      {p.tech.slice(0, 4).map((s) => <span key={s} className="rounded-full bg-white/[0.04] px-2.5 py-1 text-[11px] text-white/55">{s}</span>)}
                    </div>
                  )}
                  <span className="mt-4 inline-flex items-center gap-1.5 px-1 text-sm font-bold group-hover:text-accent">
                    {t.work.open} <ArrowUpRight className="size-4" />
                  </span>
                </button>
              </Reveal>
            );
          })}
        </div>
      </div>
      {open && <ProjectDialog key={open.id} p={open} t={t} onClose={() => setOpen(null)} />}
    </section>
  );
}
