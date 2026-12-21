import { Reveal } from "./Reveal";

export function SectionHead({ eyebrow, title, subtitle, index, className = "" }: { eyebrow: string; title: string; subtitle?: string; index?: string; className?: string }) {
  return (
    <div className={`mb-10 md:mb-14 ${className}`}>
      <Reveal>
        <div className="flex items-center justify-between gap-4">
          <span className="eyebrow">{eyebrow}</span>
          {index && <span className="font-mono text-xs text-dim">/{index}</span>}
        </div>
      </Reveal>
      <Reveal delay={0.05}>
        <h2 className="display mt-5 max-w-4xl text-[clamp(1.75rem,4.6vw,3.6rem)] text-balance">{title}</h2>
      </Reveal>
      {subtitle && (
        <Reveal delay={0.1}>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted md:text-lg">{subtitle}</p>
        </Reveal>
      )}
    </div>
  );
}
