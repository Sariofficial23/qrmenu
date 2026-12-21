import type { Dict } from "@/lib/i18n";
import { Reveal } from "../ui/Reveal";
import { SectionHead } from "../ui/SectionHead";

// Stack used across Sardor's projects (see the portfolio repositories).
const STACK: Record<keyof Dict["tech"]["groups"], string[]> = {
  ai: ["Gemini API", "LLM assistants", "Computer Vision", "Speech AI"],
  web: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Framer Motion", "Three.js"],
  mobile: ["Capacitor", "PWA", "Android"],
  backend: ["Node.js", "Fastify", "Python", "FastAPI", "PostgreSQL", "Prisma", "Supabase"],
  bots: ["Telegram Bot API", "Telegraf", "Mini Apps", "Webhooks"],
  infra: ["Vercel", "Render", "Docker", "GitHub Actions"],
};

export function Tech({ t }: { t: Dict }) {
  const keys = Object.keys(STACK) as (keyof typeof STACK)[];
  return (
    <section id="tech" className="container-x py-24 md:py-32">
      <SectionHead eyebrow={t.tech.eyebrow} title={t.tech.title} index="07" />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {keys.map((k, i) => (
          <Reveal key={k} delay={(i % 3) * 0.06}>
            <div className="surface h-full p-6">
              <p className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.14em] text-dim">
                {t.tech.groups[k]} <span className="text-accent">{String(i + 1).padStart(2, "0")}</span>
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                {STACK[k].map((s) => (
                  <span key={s} className="rounded-full border border-line-strong px-3 py-1.5 text-sm text-white/85 transition-colors hover:border-accent hover:text-white">{s}</span>
                ))}
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
