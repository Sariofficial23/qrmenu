/**
 * Cost calculator settings. ALL numbers here are editable placeholders — set your own prices
 * before going live. The site always labels the result as a preliminary estimate.
 *
 * Final estimate = (base + sum(selected features)) × timeline multiplier,
 * shown as a range: [total × (1 - spread), total × (1 + spread)], rounded to `round`.
 */
export type ProjectTypeId =
  | "landing" | "website" | "mobile" | "telegramBot" | "miniApp" | "crm" | "ai" | "restaurant" | "video" | "voice";
export type FeatureId =
  | "admin" | "payments" | "ai" | "multilang" | "crmSync" | "analytics" | "notifications" | "auth" | "design" | "support";
export type TimelineId = "urgent" | "standard" | "flexible";

export const pricing = {
  currency: "USD",
  symbol: "$",
  spread: 0.15,
  round: 50,
  types: {
    landing: { base: 400, weeks: [1, 2] },
    website: { base: 900, weeks: [3, 5] },
    mobile: { base: 3000, weeks: [6, 10] },
    telegramBot: { base: 350, weeks: [1, 3] },
    miniApp: { base: 900, weeks: [3, 5] },
    crm: { base: 2500, weeks: [5, 10] },
    ai: { base: 800, weeks: [2, 4] },
    restaurant: { base: 1500, weeks: [3, 6] },
    video: { base: 2000, weeks: [4, 8] },
    voice: { base: 1200, weeks: [3, 6] },
  } satisfies Record<ProjectTypeId, { base: number; weeks: [number, number] }>,
  features: {
    admin: 300,
    payments: 250,
    ai: 400,
    multilang: 150,
    crmSync: 350,
    analytics: 200,
    notifications: 100,
    auth: 200,
    design: 300,
    support: 150,
  } satisfies Record<FeatureId, number>,
  timelines: {
    urgent: 1.3,
    standard: 1,
    flexible: 0.9,
  } satisfies Record<TimelineId, number>,
} as const;

export function estimate(type: ProjectTypeId, features: FeatureId[], timeline: TimelineId) {
  const raw = (pricing.types[type].base + features.reduce((s, f) => s + pricing.features[f], 0)) * pricing.timelines[timeline];
  const r = (n: number) => Math.round(n / pricing.round) * pricing.round;
  const [w1, w2] = pricing.types[type].weeks;
  const wk = timeline === "urgent" ? [Math.max(1, Math.round(w1 * 0.7)), Math.max(1, Math.round(w2 * 0.7))] : timeline === "flexible" ? [w1, Math.round(w2 * 1.3)] : [w1, w2];
  return { min: r(raw * (1 - pricing.spread)), max: r(raw * (1 + pricing.spread)), weeks: wk as [number, number] };
}

export const formatMoney = (n: number) => `${pricing.symbol}${n.toLocaleString("en-US")}`;
