"use client";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const Particles = dynamic(() => import("./Particles"), { ssr: false });

type Nav = Navigator & { deviceMemory?: number; connection?: { saveData?: boolean; effectiveType?: string } };

/**
 * Loads the 3D layer only when it won't hurt: no reduced motion, no data saver / slow network,
 * enough CPU cores and memory. It is fetched once the page is idle, so it never blocks LCP.
 */
export function HeroFx() {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const n = navigator as Nav;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const slow = Boolean(n.connection?.saveData) || /(^|-)(2g|3g)$/.test(n.connection?.effectiveType ?? "");
    const weak = (n.hardwareConcurrency ?? 4) < 4 || (n.deviceMemory ?? 4) < 4;
    if (reduce || slow || weak) return;
    const mobile = window.matchMedia("(max-width: 767px)").matches;
    const start = () => setCount(mobile ? 260 : 700);
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
    if (w.requestIdleCallback) w.requestIdleCallback(start, { timeout: 2500 });
    else window.setTimeout(start, 1200);
  }, []);
  if (!count) return null;
  return (
    <div className="pointer-events-none absolute inset-0 opacity-70 mix-blend-screen" aria-hidden>
      <Particles count={count} />
    </div>
  );
}
