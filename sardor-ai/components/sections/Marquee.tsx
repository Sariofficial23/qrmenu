import { Sparkle } from "lucide-react";

export function Marquee({ items }: { items: string[] }) {
  const row = [...items, ...items];
  return (
    <div className="relative overflow-hidden border-y border-line bg-card/40 py-5" aria-hidden>
      <div className="flex w-max animate-marquee items-center gap-8 pr-8 motion-reduce:animate-none">
        {row.map((s, i) => (
          <span key={i} className="flex items-center gap-8 whitespace-nowrap font-display text-lg font-medium text-white/70 md:text-2xl">
            {s}
            <Sparkle className="size-4 text-accent" />
          </span>
        ))}
      </div>
      <div className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-ink to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-ink to-transparent" />
    </div>
  );
}
