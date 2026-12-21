/**
 * Brand and contact settings. Contacts are the ones already published on the current site
 * (qrmenu/landing/config.js). Each can be overridden with an env variable without touching code.
 */
const env = (v: string | undefined, fallback: string) => (v && v.trim() ? v.trim() : fallback);

export const site = {
  name: "SARDOR.AI",
  owner: "Sardor",
  url: env(
    process.env.NEXT_PUBLIC_SITE_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000",
  ),
  phone: env(process.env.NEXT_PUBLIC_CONTACT_PHONE, "+998 99 362 49 04"),
  telegram: env(process.env.NEXT_PUBLIC_CONTACT_TELEGRAM, "Sardor199821").replace(/^@/, ""),
  instagram: env(process.env.NEXT_PUBLIC_CONTACT_INSTAGRAM, "sardor.ai.hizmatlar").replace(/^@/, ""),
} as const;

export const links = {
  tel: `tel:${site.phone.replace(/[^\d+]/g, "")}`,
  telegram: `https://t.me/${site.telegram}`,
  instagram: `https://instagram.com/${site.instagram}`,
};

/** Analytics IDs come only from env: nothing is loaded when they are empty. */
export const analytics = {
  gaId: process.env.NEXT_PUBLIC_GA_ID?.trim() || "",
  metaPixelId: process.env.NEXT_PUBLIC_META_PIXEL_ID?.trim() || "",
};

/**
 * Search engines index the site only on a Vercel production deployment
 * with NEXT_PUBLIC_SITE_URL set (the real domain). Test addresses stay hidden.
 */
export const indexable =
  process.env.VERCEL_ENV === "production" && Boolean(process.env.NEXT_PUBLIC_SITE_URL);
