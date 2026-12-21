"use client";
import { ArrowUpRight, Bot, Brain, Cctv, Database, Globe, LayoutGrid, PhoneCall, Smartphone, UtensilsCrossed, type LucideIcon } from "lucide-react";
import type { MouseEvent, ReactNode } from "react";
import type { Dict, Lang } from "@/lib/i18n";
import type { ServiceId } from "@/lib/lead-schema";
import { SectionHead } from "../ui/SectionHead";
import { Reveal } from "../ui/Reveal";
import { AiVisual, BotVisual, CrmVisual, MiniAppVisual, MobileVisual, RestaurantVisual, VideoVisual, VoiceVisual, WebVisual } from "../ui/ServiceVisuals";

type Key = keyof Dict["services"]["items"];

export const SERVICE_EVENT = "sardor:service";
export function pickService(id: ServiceId) {
  window.dispatchEvent(new CustomEvent(SERVICE_EVENT, { detail: id }));
}

const ICONS: Record<Key, LucideIcon> = {
  ai: Brain, web: Globe, mobile: Smartphone, bots: Bot, miniapps: LayoutGrid, crm: Database, restaurant: UtensilsCrossed, video: Cctv, voice: PhoneCall,
};

export function Services({ t, lang }: { t: Dict; lang: Lang }) {
  const visuals: Record<Key, ReactNode> = {
    ai: <AiVisual lang={lang} />, web: <WebVisual />, mobile: <MobileVisual />, bots: <BotVisual />, miniapps: <MiniAppVisual />,
    crm: <CrmVisual />, restaurant: <RestaurantVisual />, video: <VideoVisual />, voice: <VoiceVisual />,
  };
  const layout: Record<Key, string> = {
    ai: "md:col-span-2 lg:col-span-4 lg:row-span-2",
    web: "lg:col-span-2", mobile: "lg:col-span-2", bots: "lg:col-span-2", miniapps: "lg:col-span-2",
    crm: "lg:col-span-2", restaurant: "lg:col-span-2", video: "lg:col-span-2", voice: "md:col-span-2 lg:col-span-2",
  };
  const order = Object.keys(t.services.items) as Key[];

  const onMove = (e: MouseEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  return (
    <section id="services" className="container-x py-24 md:py-36">
      <SectionHead eyebrow={t.services.eyebrow} title={t.services.title} subtitle={t.services.subtitle} index="01" />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-6">
        {order.map((k, i) => {
          const s = t.services.items[k];
          const Icon = ICONS[k];
          const big = k === "ai";
          return (
            <Reveal key={k} as="article" delay={(i % 3) * 0.06} className={`${layout[k]}`}>
              <div
                onMouseMove={onMove}
                className="spotlight surface group flex h-full flex-col p-5 transition-[border-color,transform] duration-500 hover:-translate-y-1 hover:border-white/15 md:p-6"
              >
                <div className={`${big ? "h-48 md:h-72 lg:h-auto lg:min-h-[22rem] lg:flex-1" : "h-32 md:h-40"} mb-5 md:mb-6`} aria-hidden>
                  {visuals[k]}
                </div>
                <div className="flex items-start justify-between gap-4">
                  <h3 className={`font-display font-semibold tracking-tight ${big ? "text-2xl md:text-3xl" : "text-lg"}`}>{s.title}</h3>
                  <span className="grid size-9 shrink-0 place-items-center rounded-full border border-line-strong text-accent">
                    <Icon className="size-4" />
                  </span>
                </div>
                <p className={`mt-3 leading-relaxed text-muted ${big ? "max-w-xl text-base" : "text-sm"}`}>{s.desc}</p>
                <ul className={`mt-4 hidden space-y-1.5 text-sm text-white/75 md:block ${big ? "md:columns-2 md:gap-8" : ""}`}>
                  {s.points.map((p) => (
                    <li key={p} className="flex gap-2 break-inside-avoid">
                      <span className="mt-2 size-1 shrink-0 rounded-full bg-accent" />
                      {p}
                    </li>
                  ))}
                </ul>
                <a
                  href="#contact"
                  onClick={() => pickService(k)}
                  className={`mt-auto inline-flex w-fit items-center gap-2 pt-5 text-sm font-bold md:pt-6 text-white transition-colors hover:text-accent`}
                  data-track={`service_${k}`}
                >
                  {t.services.order}
                  <span className="grid size-7 place-items-center rounded-full bg-white/[0.06] transition-all group-hover:bg-accent group-hover:text-ink">
                    <ArrowUpRight className="size-3.5" />
                  </span>
                </a>
              </div>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
