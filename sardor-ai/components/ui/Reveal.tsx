"use client";
import { LazyMotion, domAnimation, m, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

/** Fade/rise-in on scroll. LazyMotion keeps the framer bundle small; reduced motion → no transform. */
export function Reveal({ children, delay = 0, className, as = "div", y = 28 }: { children: ReactNode; delay?: number; className?: string; as?: "div" | "li" | "article"; y?: number }) {
  const reduce = useReducedMotion();
  const Comp = m[as];
  return (
    <LazyMotion features={domAnimation} strict>
      <Comp
        className={className}
        initial={reduce ? { opacity: 0 } : { opacity: 0, y, filter: "blur(6px)" }}
        whileInView={reduce ? { opacity: 1 } : { opacity: 1, y: 0, filter: "blur(0px)" }}
        viewport={{ once: true, margin: "0px 0px -12% 0px" }}
        transition={{ duration: 0.9, delay, ease: [0.16, 1, 0.3, 1] }}
      >
        {children}
      </Comp>
    </LazyMotion>
  );
}
