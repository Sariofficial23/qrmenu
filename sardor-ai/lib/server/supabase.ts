/**
 * Optional: stores leads in Supabase through its REST API (no SDK needed).
 * Enabled only when SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are set. Table schema: see README.
 */
export async function saveLeadToSupabase(row: Record<string, unknown>) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return { ok: false as const, skipped: true };
  const table = process.env.SUPABASE_LEADS_TABLE || "leads";
  try {
    const r = await fetch(`${url.replace(/\/$/, "")}/rest/v1/${table}`, {
      method: "POST",
      headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify(row),
      signal: AbortSignal.timeout(8_000),
    });
    if (!r.ok) console.error("supabase error", r.status, (await r.text()).slice(0, 300));
    return { ok: r.ok, skipped: false };
  } catch (e) {
    console.error("supabase failed", e instanceof Error ? e.message : e);
    return { ok: false as const, skipped: false };
  }
}
