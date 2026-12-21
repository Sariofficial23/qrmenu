import type { Dict } from "@/lib/i18n";
import { Reveal } from "../ui/Reveal";
import { SectionHead } from "../ui/SectionHead";

export function Process({ t }: { t: Dict }) {
  return (
    <section id="process" className="container-x py-24 md:py-36">
      <SectionHead eyebrow={t.process.eyebrow} title={t.process.title} index="06" />
      <ol className="grid gap-px overflow-hidden rounded-3xl border border-line bg-line md:grid-cols-2 lg:grid-cols-3">
        {t.process.steps.map((s, i) => (
          <Reveal as="li" key={s.title} delay={(i % 3) * 0.06} className="group relative bg-ink p-7 transition-colors duration-500 hover:bg-card md:p-9">
            <span className="display text-[3.5rem] leading-none text-white/[0.07] transition-colors duration-500 group-hover:text-accent/80">0{i + 1}</span>
            <h3 className="mt-6 font-display text-xl font-semibold">{s.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">{s.desc}</p>
            <span className="absolute left-0 top-0 h-0.5 w-0 bg-accent transition-all duration-700 group-hover:w-full" />
          </Reveal>
        ))}
      </ol>
    </section>
  );
}
