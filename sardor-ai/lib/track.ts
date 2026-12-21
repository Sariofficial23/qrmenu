"use client";
/**
 * Marketing helpers. Every call is a no-op when the matching analytics ID is not configured.
 * Events: Lead (form/calculator/chat), Contact (telegram/phone/instagram), CalculatorEstimate, ChatStarted.
 */
type Params = Record<string, string | number | boolean | undefined>;
type W = Window & { gtag?: (...a: unknown[]) => void; fbq?: (...a: unknown[]) => void };

const META_STANDARD = new Set(["Lead", "Contact", "Schedule", "ViewContent"]);

export function track(event: string, params: Params = {}) {
  if (typeof window === "undefined") return;
  const w = window as W;
  try {
    w.gtag?.("event", event, params);
    if (w.fbq) w.fbq(META_STANDARD.has(event) ? "track" : "trackCustom", event, params);
  } catch {
    /* analytics must never break the page */
  }
}

const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;
const STORE = "sardor-utm";

/** First-touch UTM + referrer, kept for the session and attached to every lead. */
export function captureUtm() {
  if (typeof window === "undefined") return;
  try {
    if (sessionStorage.getItem(STORE)) return;
    const q = new URLSearchParams(location.search);
    const data: Record<string, string> = {};
    for (const k of UTM_KEYS) {
      const v = q.get(k);
      if (v) data[k] = v.slice(0, 160);
    }
    if (document.referrer && !document.referrer.startsWith(location.origin)) data.referrer = document.referrer.slice(0, 300);
    data.landing = location.pathname.slice(0, 300);
    sessionStorage.setItem(STORE, JSON.stringify(data));
  } catch {
    /* private mode */
  }
}

export function getUtm(): Record<string, string> {
  try {
    return JSON.parse(sessionStorage.getItem(STORE) || "{}");
  } catch {
    return {};
  }
}
