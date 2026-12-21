/**
 * Demonstration UI visualizations for portfolio items that have no screenshots yet.
 * They are intentionally abstract and always shown with a "Demo visualization" label.
 */
import type { MockupKind } from "@/config/projects";

const B = ({ w, c = "bg-white/10", h = "h-2" }: { w: string; c?: string; h?: string }) => <div className={`${h} shrink-0 rounded-full ${c}`} style={{ width: w }} />;
const Chrome = ({ children, title }: { children: React.ReactNode; title: string }) => (
  <div className="flex h-full w-full flex-col overflow-hidden bg-[#101012]">
    <div className="flex items-center gap-1.5 border-b border-white/[0.06] px-3 py-2">
      <span className="size-2 rounded-full bg-white/15" /><span className="size-2 rounded-full bg-white/15" /><span className="size-2 rounded-full bg-white/15" />
      <span className="ml-2 font-mono text-[9px] uppercase tracking-widest text-white/35">{title}</span>
    </div>
    <div className="relative flex-1 overflow-hidden">{children}</div>
  </div>
);

function MapScreen() {
  return (
    <Chrome title="map">
      <svg viewBox="0 0 400 240" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden>
        <defs><pattern id="g" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="rgba(255,255,255,.04)" /></pattern></defs>
        <rect width="400" height="240" fill="url(#g)" />
        <path d="M40 190 C120 140 160 200 220 120 S330 60 370 40" fill="none" stroke="#FF7900" strokeWidth="3" strokeDasharray="8 6" />
        <path d="M30 60 C100 90 180 40 260 90 S340 200 380 190" fill="none" stroke="rgba(255,179,71,.45)" strokeWidth="2" />
        {[[40, 190], [220, 120], [370, 40]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="7" fill="#0b0b0d" stroke="#FF7900" strokeWidth="3" />)}
      </svg>
      <div className="absolute bottom-3 left-3 w-40 space-y-1.5 rounded-xl border border-white/10 bg-ink/85 p-3">
        <B w="60%" c="bg-white/70" /><B w="85%" /><div className="h-5 w-full rounded-md bg-accent/90" />
      </div>
    </Chrome>
  );
}
function PhoneScreen({ accent = "from-accent to-accent-2" }: { accent?: string }) {
  return (
    <div className="grid h-full w-full place-items-center bg-[#0f0f11]">
      <div className="h-[86%] w-[38%] min-w-[110px] rounded-[1.4rem] border border-white/15 bg-ink p-2">
        <div className="mx-auto mb-2 h-1 w-8 rounded-full bg-white/15" />
        <div className={`h-[28%] rounded-xl bg-gradient-to-br ${accent}`} />
        <div className="mt-2 space-y-1.5">{[70, 90, 55, 80].map((w, i) => <div key={i} className="flex items-center gap-1.5 rounded-lg bg-white/[0.04] p-1.5"><span className="size-3 rounded bg-white/15" /><B w={`${w}%`} h="h-1.5" /></div>)}</div>
      </div>
    </div>
  );
}
function TableScreen({ title }: { title: string }) {
  return (
    <Chrome title={title}>
      <div className="space-y-2 p-4">
        <div className="flex gap-2"><B w="18%" c="bg-white/60" h="h-2.5" /><div className="ml-auto h-5 w-16 rounded-full bg-accent/90" /></div>
        {[0, 1, 2, 3, 4].map((r) => (
          <div key={r} className="grid grid-cols-[1fr_1fr_0.6fr_0.5fr] items-center gap-3 rounded-lg bg-white/[0.03] px-3 py-2">
            <B w="80%" /><B w="60%" /><B w="70%" />
            <span className={`h-3.5 rounded-full ${r % 3 === 0 ? "bg-accent/80" : r % 3 === 1 ? "bg-emerald-400/60" : "bg-white/15"}`} />
          </div>
        ))}
      </div>
    </Chrome>
  );
}
function SearchScreen() {
  return (
    <Chrome title="search">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,121,0,.25),transparent_60%)]" />
      <div className="relative space-y-3 p-5">
        <B w="45%" c="bg-white/80" h="h-3" /><B w="65%" />
        <div className="mt-4 grid grid-cols-[1fr_1fr_auto] gap-2 rounded-2xl border border-white/10 bg-ink/70 p-2">
          <div className="h-9 rounded-xl bg-white/[0.05]" /><div className="h-9 rounded-xl bg-white/[0.05]" />
          <div className="h-9 w-20 rounded-xl bg-accent" />
        </div>
        <div className="flex gap-2 pt-1">{["TAS", "→", "JED"].map((s) => <span key={s} className="rounded-md bg-white/[0.06] px-2 py-1 font-mono text-[10px] text-white/60">{s}</span>)}</div>
      </div>
    </Chrome>
  );
}
function ListScreen() {
  return (
    <Chrome title="results">
      <div className="space-y-2 p-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.03] p-3">
            <div className="font-mono text-[10px] text-white/50">0{i + 7}:30</div>
            <div className="h-px flex-1 bg-gradient-to-r from-white/20 via-accent/60 to-white/20" />
            <div className="font-mono text-[10px] text-white/50">1{i}:45</div>
            <div className={`h-6 w-14 rounded-md ${i === 1 ? "bg-accent" : "bg-white/10"}`} />
          </div>
        ))}
      </div>
    </Chrome>
  );
}
function FormScreen() {
  return (
    <Chrome title="request">
      <div className="mx-auto max-w-[75%] space-y-2.5 p-5">
        <B w="50%" c="bg-white/70" h="h-2.5" />
        {[0, 1, 2].map((i) => <div key={i} className="h-8 rounded-lg border border-white/10 bg-white/[0.03]" />)}
        <div className="h-9 rounded-full bg-accent" />
      </div>
    </Chrome>
  );
}
function HeroScreen() {
  return (
    <Chrome title="home">
      <div className="absolute inset-0 bg-[linear-gradient(160deg,#2a1a0c,#0f0f11_60%)]" />
      <div className="absolute -right-10 top-4 size-40 rounded-full bg-accent-2/20 blur-2xl" />
      <div className="relative space-y-2.5 p-5">
        <B w="30%" c="bg-accent-2/70" h="h-1.5" /><B w="70%" c="bg-white/80" h="h-3.5" /><B w="55%" c="bg-white/80" h="h-3.5" /><B w="75%" />
        <div className="flex gap-2 pt-2"><div className="h-7 w-24 rounded-full bg-accent" /><div className="h-7 w-20 rounded-full border border-white/20" /></div>
      </div>
    </Chrome>
  );
}
function PricingScreen() {
  return (
    <Chrome title="packages">
      <div className="grid h-full grid-cols-3 gap-2 p-4">
        {[0, 1, 2].map((i) => (
          <div key={i} className={`flex flex-col gap-2 rounded-xl p-3 ${i === 1 ? "border border-accent/60 bg-accent/[0.08]" : "border border-white/[0.06] bg-white/[0.03]"}`}>
            <B w="60%" c="bg-white/60" /><B w="40%" c={i === 1 ? "bg-accent" : "bg-white/25"} h="h-3" />
            <div className="space-y-1.5 pt-1">{[0, 1, 2].map((j) => <B key={j} w={`${70 - j * 10}%`} h="h-1.5" />)}</div>
            <div className={`mt-auto h-6 rounded-md ${i === 1 ? "bg-accent" : "bg-white/10"}`} />
          </div>
        ))}
      </div>
    </Chrome>
  );
}
function CamsScreen() {
  return (
    <Chrome title="cameras">
      <div className="grid h-full grid-cols-3 grid-rows-2 gap-1.5 p-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="relative overflow-hidden rounded-md bg-[radial-gradient(circle_at_40%_40%,#26262a,#141416)]">
            <span className="absolute left-1.5 top-1 font-mono text-[8px] text-white/50">CAM 0{i + 1}</span>
            {i === 1 || i === 4 ? <div className="absolute left-[35%] top-[30%] h-[50%] w-[25%] border-2 border-accent" /> : null}
          </div>
        ))}
      </div>
    </Chrome>
  );
}
function ChartScreen({ title }: { title: string }) {
  const bars = [40, 62, 48, 75, 58, 88, 70];
  return (
    <Chrome title={title}>
      <div className="flex h-full flex-col p-4">
        <div className="grid grid-cols-3 gap-2">{[0, 1, 2].map((i) => <div key={i} className="space-y-1.5 rounded-lg bg-white/[0.04] p-2"><B w="50%" h="h-1.5" /><B w="70%" c={i === 0 ? "bg-accent" : "bg-white/50"} h="h-2.5" /></div>)}</div>
        <div className="mt-3 flex flex-1 items-end gap-2">
          {bars.map((h, i) => <div key={i} className={`flex-1 rounded-t-md ${i === 5 ? "bg-accent" : "bg-white/12 bg-white/10"}`} style={{ height: `${h}%` }} />)}
        </div>
      </div>
    </Chrome>
  );
}
function ChatScreen() {
  return (
    <div className="h-full w-full space-y-2 bg-[#0e1621] p-4 text-[11px]">
      <div className="w-fit rounded-xl rounded-tl-sm bg-[#182533] px-3 py-2 text-white/80">📊 Kunlik hisobot</div>
      <div className="w-[70%] space-y-1.5 rounded-xl rounded-tl-sm bg-[#182533] p-3">
        <B w="60%" c="bg-white/50" /><B w="80%" /><B w="45%" c="bg-accent/80" />
      </div>
      <div className="ml-auto w-fit rounded-xl rounded-tr-sm bg-[#2b5278] px-3 py-2 text-white">/report</div>
      <div className="grid grid-cols-2 gap-1.5 pt-1">
        {["Savdo", "Hisobot"].map((s) => <div key={s} className="rounded-lg bg-[#182533] py-1.5 text-center text-white/60">{s}</div>)}
      </div>
    </div>
  );
}
function CartScreen() {
  return (
    <div className="grid h-full w-full place-items-center bg-[#0f0f11]">
      <div className="h-[86%] w-[38%] min-w-[110px] space-y-1.5 rounded-[1.4rem] border border-white/15 bg-[#f4efe6] p-2">
        <div className="mx-auto mb-1 h-1 w-8 rounded-full bg-black/15" />
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex items-center gap-1.5 rounded-lg bg-white p-1.5">
            <span className="size-5 rounded-md bg-orange-200" /><B w="50%" c="bg-black/20" h="h-1.5" /><span className="ml-auto size-4 rounded bg-accent" />
          </div>
        ))}
        <div className="!mt-3 h-6 rounded-full bg-accent" />
      </div>
    </div>
  );
}

const SCREENS: Record<MockupKind, [() => React.ReactNode, () => React.ReactNode, () => React.ReactNode]> = {
  logistics: [() => <MapScreen />, () => <PhoneScreen />, () => <TableScreen title="dispatch" />],
  flights: [() => <SearchScreen />, () => <ListScreen />, () => <FormScreen />],
  travel: [() => <HeroScreen />, () => <PricingScreen />, () => <FormScreen />],
  cctv: [() => <CamsScreen />, () => <TableScreen title="events" />, () => <ChartScreen title="stats" />],
  bot: [() => <PhoneScreen />, () => <CartScreen />, () => <FormScreen />],
  pos: [() => <ChartScreen title="sales" />, () => <TableScreen title="reports" />, () => <ChatScreen />],
};

export function Mockup({ kind, screen = 0 }: { kind: MockupKind; screen?: 0 | 1 | 2 }) {
  return <>{SCREENS[kind][screen]()}</>;
}
