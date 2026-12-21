/* Lightweight illustrative visuals for the service cards: pure SVG/CSS, no image requests. */
import type { ReactNode } from "react";

const Frame = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <div className={`relative h-full w-full overflow-hidden rounded-2xl border border-line bg-[#111113] ${className}`}>{children}</div>
);
const Bar = ({ w, c = "bg-white/10", h = "h-2" }: { w: string; c?: string; h?: string }) => <div className={`${h} rounded-full ${c}`} style={{ width: w }} />;

const AI_LINES = {
  uz: ["Mijoz: “Yetkazib berish narxi qancha?”", "AI: Shahar ichida bepul. Buyurtmani rasmiylashtiraymi?"],
  ru: ["Клиент: «Сколько стоит доставка?»", "AI: По городу бесплатно. Оформить заказ?"],
  en: ["Client: “How much is delivery?”", "AI: Free within the city. Shall I place the order?"],
};

export function AiVisual({ lang }: { lang: "uz" | "ru" | "en" }) {
  const [q, a] = AI_LINES[lang];
  return (
    <Frame className="p-5">
      <div className="absolute -right-16 -top-16 size-64 rounded-full bg-accent/20 blur-3xl transition-transform duration-700 group-hover:scale-125" />
      <div className="relative flex h-full flex-col justify-end gap-3">
        <div className="max-w-[75%] self-start rounded-2xl rounded-bl-md border border-line bg-white/[0.04] px-4 py-3 text-[13px] text-white/80">
          {q}
        </div>
        <div className="max-w-[80%] self-end rounded-2xl rounded-br-md bg-accent px-4 py-3 text-[13px] font-semibold text-ink shadow-[0_10px_40px_-10px_rgba(255,121,0,.7)]">
          {a}
        </div>
        <div className="flex items-center gap-2 font-mono text-[11px] text-white/40">
          <span className="relative flex size-2"><span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-60" /><span className="relative size-2 rounded-full bg-accent" /></span>
          24/7 · UZ / RU
        </div>
      </div>
      <svg className="absolute right-5 top-5 size-16 text-accent/80 transition-transform duration-700 group-hover:rotate-90" viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden>
        <circle cx="32" cy="32" r="10" />
        <circle cx="32" cy="32" r="20" strokeDasharray="3 5" />
        <circle cx="32" cy="32" r="30" strokeOpacity=".4" />
        <circle cx="32" cy="12" r="2.5" fill="currentColor" />
        <circle cx="52" cy="32" r="2.5" fill="currentColor" />
      </svg>
    </Frame>
  );
}

export function WebVisual() {
  return (
    <Frame>
      <div className="flex items-center gap-1.5 border-b border-line px-3 py-2">
        {[0, 1, 2].map((i) => <span key={i} className="size-2 rounded-full bg-white/15" />)}
        <div className="ml-2 h-3.5 flex-1 rounded-full bg-white/[0.05]" />
      </div>
      <div className="space-y-2.5 p-4 transition-transform duration-700 group-hover:-translate-y-2">
        <Bar w="55%" c="bg-white/70" h="h-2.5" />
        <Bar w="80%" />
        <Bar w="65%" />
        <div className="flex gap-2 pt-1">
          <div className="h-6 w-20 rounded-full bg-accent" />
          <div className="h-6 w-16 rounded-full border border-white/15" />
        </div>
        <div className="grid grid-cols-3 gap-2 pt-2">
          {[0, 1, 2].map((i) => <div key={i} className="h-10 rounded-lg bg-white/[0.04]" />)}
        </div>
      </div>
    </Frame>
  );
}

export function MobileVisual() {
  return (
    <Frame className="grid place-items-center">
      <div className="relative h-[130%] w-[42%] translate-y-[18%] rounded-[1.6rem] border border-white/15 bg-ink p-2 transition-transform duration-700 group-hover:translate-y-[10%]">
        <div className="mx-auto mb-2 h-1.5 w-10 rounded-full bg-white/10" />
        <div className="space-y-2 px-1">
          <div className="h-14 rounded-xl bg-gradient-to-br from-accent to-accent-2" />
          <div className="grid grid-cols-2 gap-1.5">
            {[0, 1, 2, 3].map((i) => <div key={i} className="h-9 rounded-lg bg-white/[0.06]" />)}
          </div>
          <Bar w="70%" />
        </div>
      </div>
    </Frame>
  );
}

export function BotVisual() {
  return (
    <Frame className="p-4">
      <div className="space-y-2 text-[12px]">
        <div className="w-fit rounded-xl rounded-tl-sm bg-white/[0.06] px-3 py-2 text-white/80">🍔 Menyu · 🛒 Savat</div>
        <div className="ml-auto w-fit rounded-xl rounded-tr-sm bg-[#2b5278] px-3 py-2 text-white">2× Burger</div>
        <div className="w-fit rounded-xl rounded-tl-sm bg-white/[0.06] px-3 py-2 text-white/80">✅ Buyurtma qabul qilindi</div>
        <div className="grid grid-cols-2 gap-1.5 pt-1 transition-opacity duration-500 group-hover:opacity-100 opacity-70">
          <div className="rounded-lg border border-white/10 py-1.5 text-center text-white/60">To‘lov</div>
          <div className="rounded-lg border border-white/10 py-1.5 text-center text-white/60">Manzil</div>
        </div>
      </div>
    </Frame>
  );
}

export function MiniAppVisual() {
  return (
    <Frame className="p-4">
      <div className="grid h-full grid-cols-3 gap-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className={`rounded-xl transition-all duration-500 ${i === 1 ? "bg-accent/90 group-hover:scale-105" : "bg-white/[0.05]"}`}
            style={{ transitionDelay: `${i * 40}ms` }}
          />
        ))}
      </div>
      <div className="absolute inset-x-4 bottom-3 h-7 rounded-full bg-accent text-center font-mono text-[11px] leading-7 font-semibold text-ink">OPEN APP</div>
    </Frame>
  );
}

export function CrmVisual() {
  const cols = [3, 2, 4];
  return (
    <Frame className="p-4">
      <div className="grid h-full grid-cols-3 gap-2">
        {cols.map((n, c) => (
          <div key={c} className="space-y-1.5 rounded-xl bg-white/[0.03] p-1.5">
            <div className={`h-1.5 w-1/2 rounded-full ${c === 2 ? "bg-accent" : "bg-white/25"}`} />
            {Array.from({ length: n }).map((_, i) => (
              <div key={i} className="h-5 rounded-md border border-white/[0.06] bg-white/[0.05] transition-transform duration-500 group-hover:translate-x-0.5" />
            ))}
          </div>
        ))}
      </div>
    </Frame>
  );
}

export function RestaurantVisual() {
  return (
    <Frame className="flex items-center gap-4 p-4">
      <svg viewBox="0 0 21 21" className="size-20 shrink-0 rounded-lg bg-white p-1.5 transition-transform duration-500 group-hover:scale-105" aria-hidden>
        {[
          "M0 0h7v7H0zM2 2v3h3V2z", "M14 0h7v7h-7zM16 2v3h3V2z", "M0 14h7v7H0zM2 16v3h3v-3z",
          "M9 0h2v2H9zM9 4h3v2H9zM8 8h2v3H8zM12 9h2v2h-2zM15 9h3v2h-3zM9 13h3v2H9zM14 14h2v3h-2zM18 13h3v2h-3zM12 17h2v4h-2zM17 18h4v3h-4z",
        ].map((d, i) => <path key={i} d={d} fill="#0b0b0d" fillRule="evenodd" />)}
      </svg>
      <div className="flex-1 space-y-2 font-mono text-[11px] text-white/60">
        <div className="flex justify-between"><span>Stol 5</span><span className="text-accent">● yangi</span></div>
        <div className="hairline" />
        <div className="flex justify-between"><span>Lavash ×2</span><span>—</span></div>
        <div className="flex justify-between"><span>Choy ×1</span><span>—</span></div>
        <div className="h-6 rounded-md bg-accent/90 text-center leading-6 font-semibold text-ink">→ Oshxona</div>
      </div>
    </Frame>
  );
}

export function VideoVisual() {
  return (
    <Frame>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_40%,rgba(255,255,255,.06),transparent_60%)]" />
      <div className="absolute left-[30%] top-[22%] h-[56%] w-[22%] rounded-sm border-2 border-accent transition-all duration-700 group-hover:left-[48%]">
        <span className="absolute -top-5 left-0 whitespace-nowrap bg-accent px-1 font-mono text-[9px] font-bold text-ink">PERSON 0.97</span>
      </div>
      <div className="absolute left-3 top-3 flex items-center gap-1.5 font-mono text-[10px] text-white/70">
        <span className="size-1.5 animate-pulse rounded-full bg-red-500" /> REC · CAM 02
      </div>
      <div className="absolute bottom-3 right-3 rounded-md bg-ink/80 px-2 py-1 font-mono text-[10px] text-accent-2">⚡ Telegram alert</div>
    </Frame>
  );
}

export function VoiceVisual() {
  const bars = [6, 14, 22, 30, 18, 34, 26, 12, 28, 20, 10, 24, 16, 8, 20, 30, 14, 6];
  return (
    <Frame className="flex items-center justify-center gap-1 px-4">
      {bars.map((h, i) => (
        <span
          key={i}
          className="w-1.5 origin-center rounded-full bg-gradient-to-t from-accent to-accent-2 transition-transform duration-500 group-hover:scale-y-125"
          style={{ height: `${h * 1.8}px`, transitionDelay: `${i * 20}ms` }}
        />
      ))}
      <span className="absolute left-3 top-3 font-mono text-[10px] text-white/50">📞 00:42</span>
    </Frame>
  );
}
