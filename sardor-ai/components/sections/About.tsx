import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import type { Dict } from "@/lib/i18n";
import about from "@/public/images/sardor-about.jpg";
import { Reveal } from "../ui/Reveal";

export function About({ t }: { t: Dict }) {
  return (
    <section id="about" className="container-x py-24 md:py-36">
      <div className="grid items-center gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
        <Reveal>
          <div className="relative mx-auto max-w-md lg:max-w-none">
            <div className="absolute -inset-3 -z-10 rounded-[2.5rem] bg-accent/15 blur-2xl" />
            <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] border border-line">
              <Image src={about} alt={t.about.photoAlt} fill sizes="(max-width: 1024px) 90vw, 40vw" quality={70} placeholder="blur" className="object-cover object-[50%_30%]" />
              <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink/80 to-transparent" />
              <p className="absolute bottom-5 left-5 font-display text-2xl font-bold">SARDOR<span className="text-accent">.AI</span></p>
            </div>
          </div>
        </Reveal>
        <div>
          <Reveal><div className="flex items-center justify-between"><span className="eyebrow">{t.about.eyebrow}</span><span className="font-mono text-xs text-dim">/05</span></div></Reveal>
          <Reveal delay={0.05}><h2 className="display mt-5 text-[clamp(2rem,5vw,4rem)]">{t.about.title}</h2></Reveal>
          <div className="mt-6 space-y-4 text-base leading-relaxed text-white/75 md:text-lg">
            {t.about.paragraphs.map((p, i) => <Reveal key={i} delay={0.08 + i * 0.05}><p>{p}</p></Reveal>)}
          </div>
          <div className="mt-10 grid gap-3 sm:grid-cols-3">
            {t.about.principles.map((p, i) => (
              <Reveal key={p.title} delay={0.1 + i * 0.06}>
                <div className="surface h-full p-5">
                  <span className="font-mono text-xs text-accent">0{i + 1}</span>
                  <p className="mt-3 font-bold">{p.title}</p>
                  <p className="mt-1.5 text-sm text-muted">{p.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal delay={0.2}>
            <a href="#contact" className="btn btn-ghost mt-8">{t.about.cta} <ArrowUpRight className="size-4" /></a>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
