import { z } from "zod";

export const serviceIds = ["ai", "web", "mobile", "bots", "miniapps", "crm", "restaurant", "video", "voice", "other"] as const;
export type ServiceId = (typeof serviceIds)[number];

/** Digits only; Uzbek numbers are 9 local digits (12 with 998). Accept 9–15 digits for foreign numbers. */
export const phoneDigits = (v: string) => v.replace(/\D/g, "");
export const isValidPhone = (v: string) => {
  const d = phoneDigits(v);
  return d.length >= 9 && d.length <= 15;
};

const utmSchema = z
  .object({
    utm_source: z.string().max(120).optional(),
    utm_medium: z.string().max(120).optional(),
    utm_campaign: z.string().max(160).optional(),
    utm_content: z.string().max(160).optional(),
    utm_term: z.string().max(160).optional(),
    referrer: z.string().max(300).optional(),
    landing: z.string().max(300).optional(),
  })
  .partial()
  .optional();

export const leadSchema = z.object({
  name: z.string().trim().min(2).max(80),
  phone: z.string().trim().max(25).refine(isValidPhone, "phone"),
  service: z.enum(serviceIds).optional(),
  message: z.string().trim().max(2000).optional(),
  consent: z.literal(true),
  lang: z.enum(["uz", "ru", "en"]).default("uz"),
  source: z.enum(["form", "calculator", "chat"]).default("form"),
  /** Calculator summary or AI brief, already formatted as plain text lines. */
  details: z.string().trim().max(3000).optional(),
  utm: utmSchema,
  /** Honeypot: real users never fill it. */
  website: z.string().max(200).optional(),
});
export type LeadInput = z.input<typeof leadSchema>;
export type Lead = z.output<typeof leadSchema>;

/** Lead extracted by the AI consultant (validated on the server before it reaches the client). */
export const chatLeadSchema = z.object({
  name: z.string().trim().min(2).max(80),
  phone: z.string().trim().max(25).refine(isValidPhone, "phone"),
  business: z.string().trim().max(200).optional().default(""),
  need: z.string().trim().max(400).optional().default(""),
  brief: z.string().trim().max(1500).optional().default(""),
});
export type ChatLead = z.output<typeof chatLeadSchema>;
