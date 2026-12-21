import Image from "next/image";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import type { Dict } from "@/lib/i18n";
import { HeroFx } from "../three/HeroFx";
import portrait from "@/public/images/sardor-portrait.jpg";

/**
 * Cinematic hero. The photo is only cropped, scaled and vignetted at the edges — the face is untouched.
 * Desktop: copy left, portrait right, giant wordmark along the bottom.
 * Mobile (Instagram traffic): portrait first with the wordmark over it, then headline and full-width CTAs.
 */
export function Hero({ t }: { t: Dict }) {
  const tail = t.hero.titleTail.startsWith(".") ? t.hero.titleTail : ` ${t.hero.titleTail}`;
  return (
    <section id="top" className="relative isolate overflow-hidden md:min-h-[100svh]">
      {/* Portrait layer */}
      <div className="relative h-[54svh] min-h-[380px] w-full md:absolute md:inset-y-0 md:right-0 md:h-auto md:w-[60%] lg:w-[56%]">
        <div className="absolute inset-0 animate-[rise_1.4s_var(--ease-out-expo)_both] md:[mask-image:linear-gradient(to_right,transparent_0%,black_38%)]">
          <Image
            src={portrait}
            alt={t.hero.portraitAlt}
            fill
            preload
            fetchPriority="high"
            quality={82}
            placeholder="blur"
            sizes="(max-width: 767px) 100vw, 60vw"
            className="object-cover object-[50%_18%] md:object-[46%_30%]"
          />
        </div>
        {/* Vignettes that melt the orange backdrop into the page */}
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/20 to-transparent md:hidden" />
        <div className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-ink to-transparent" />
        <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-ink/80 to-transparent" />
                <HeroFx />

        {/* Floating capability chips (desktop) */}
        <div className="pointer-events-none absolute right-8 top-1/3 hidden flex-col items-end gap-2.5 lg:flex">
          {t.hero.chips.map((c, i) => (
            <span
              key={c}
              className="chip animate-rise border-white/15 bg-ink/55 text-white/85 backdrop-blur-md"
              style={{ animationDelay: `${0.9 + i * 0.15}s` }}
            >
              <span className="size-1.5 rounded-full bg-accent" />
              {c}
            </span>
          ))}
        </div>

        {/* Mobile wordmark over the photo */}
        <p aria-hidden className="display absolute inset-x-0 bottom-3 px-4 text-[11.2vw] leading-none text-white md:hidden">
          SARDOR<span className="text-accent">.AI</span>
        </p>
      </div>


      <div className="container-x relative flex flex-col md:min-h-[100svh] md:pt-28">
        {/* Meta row */}
        <dl className="hidden grid-cols-3 gap-8 border-b border-line pb-5 font-mono text-[11px] uppercase tracking-[0.14em] md:grid md:max-w-[640px]">
          {t.hero.meta.map((m, i) => (
            <div key={m.k} className="animate-rise" style={{ animationDelay: `${0.1 + i * 0.08}s` }}>
              <dt className="text-dim">{m.k}</dt>
              <dd className="mt-1.5 text-white/85">{m.v}</dd>
            </div>
          ))}
        </dl>

        <div className="flex flex-1 flex-col justify-center pb-10 pt-4 md:max-w-[640px] md:py-12">
          <p className="chip w-fit animate-rise text-white/80" style={{ animationDelay: "0.15s" }}>
            <span className="size-2 animate-pulse-dot rounded-full bg-accent" />
            {t.hero.badge}
          </p>
          <h1
            className="display mt-6 animate-rise text-[clamp(1.9rem,7.6vw,3.5rem)] font-semibold leading-[1.02] text-balance md:text-[clamp(2.3rem,3.9vw,3.7rem)]"
            style={{ animationDelay: "0.25s" }}
          >
            {t.hero.titleLead} <span className="text-gradient">{t.hero.titleAccent}</span>
            {tail}
          </h1>
          <p className="mt-6 max-w-xl animate-rise text-[1.05rem] leading-relaxed text-muted md:text-lg" style={{ animationDelay: "0.38s" }}>
            {t.hero.subtitle}
          </p>
          <div className="mt-9 flex animate-rise flex-col gap-3 sm:flex-row" style={{ animationDelay: "0.5s" }}>
            <a href="#contact" className="btn btn-primary h-14 px-7 text-base" data-track="hero">
              {t.hero.ctaPrimary}
              <ArrowUpRight className="size-5" />
            </a>
            <a href="#work" className="btn btn-ghost h-14 px-7 text-base">
              {t.hero.ctaSecondary}
              <ArrowDownRight className="size-5" />
            </a>
          </div>
          <div className="mt-8 flex flex-wrap gap-2 md:hidden">
            {t.hero.chips.map((c) => (
              <span key={c} className="chip">
                <span className="size-1.5 rounded-full bg-accent" />
                {c}
              </span>
            ))}
          </div>
        </div>

        {/* Desktop wordmark */}
        <div aria-hidden className="relative hidden items-end justify-between gap-6 pb-8 md:flex">
          <p className="display animate-rise text-[clamp(4rem,9.4vw,9.6rem)] leading-[0.8] text-white" style={{ animationDelay: "0.35s" }}>
            SARDOR<span className="text-accent">.AI</span>
            <span className="ml-1 inline-block w-[0.42em] animate-pulse border-b-[0.09em] border-accent" />
          </p>
          <span className="mb-3 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-dim">
            {t.hero.scroll} <ArrowDownRight className="size-3.5" />
          </span>
        </div>
      </div>
    </section>
  );
}
