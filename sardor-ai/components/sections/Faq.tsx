import { Plus } from "lucide-react";
import type { Dict } from "@/lib/i18n";
import { Reveal } from "../ui/Reveal";
import { SectionHead } from "../ui/SectionHead";

export function Faq({ t }: { t: Dict }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: t.faq.items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
  return (
    <section id="faq" className="container-x py-24 md:py-36">
      <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
        <SectionHead eyebrow={t.faq.eyebrow} title={t.faq.title} index="08" className="lg:sticky lg:top-28 lg:self-start" />
        <div className="border-t border-line">
          {t.faq.items.map((f, i) => (
            <Reveal key={f.q} delay={i * 0.04}>
              <details className="group border-b border-line" name="faq">
                <summary className="flex items-center justify-between gap-6 py-6 text-left">
                  <span className="text-lg font-bold md:text-xl">{f.q}</span>
                  <span className="grid size-10 shrink-0 place-items-center rounded-full border border-line-strong transition-all duration-300 group-open:rotate-45 group-open:border-accent group-open:bg-accent group-open:text-ink">
                    <Plus className="size-4" />
                  </span>
                </summary>
                <p className="-mt-1 max-w-2xl pb-6 pr-14 leading-relaxed text-muted">{f.a}</p>
              </details>
            </Reveal>
          ))}
        </div>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </section>
  );
}
