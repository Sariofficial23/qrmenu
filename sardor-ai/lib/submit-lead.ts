"use client";
import type { LeadInput } from "./lead-schema";
import { getUtm, track } from "./track";

export type SubmitResult = { ok: true } | { ok: false; error: "not_configured" | "rate_limited" | "validation" | "network" | "server"; fields?: string[] };

export async function submitLead(input: Omit<LeadInput, "utm">): Promise<SubmitResult> {
  try {
    const r = await fetch("/api/lead", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...input, utm: getUtm() }),
      signal: AbortSignal.timeout(15_000),
    });
    const data = await r.json().catch(() => ({}));
    if (r.ok && data.ok) {
      track("Lead", { source: input.source ?? "form", service: input.service });
      return { ok: true };
    }
    if (r.status === 503) return { ok: false, error: "not_configured" };
    if (r.status === 429) return { ok: false, error: "rate_limited" };
    if (r.status === 400) return { ok: false, error: "validation", fields: data.fields };
    return { ok: false, error: "server" };
  } catch {
    return { ok: false, error: "network" };
  }
}
