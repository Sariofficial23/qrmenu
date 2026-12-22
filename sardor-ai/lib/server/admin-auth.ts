import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

/**
 * Admin access is guarded by ADMIN_PASSWORD (env, set in Vercel).
 * After login the browser holds an httpOnly cookie: an HMAC of the expiry, keyed by the password,
 * so changing the password logs everyone out.
 */
export const ADMIN_COOKIE = "sa_admin";
const MAX_AGE = 60 * 60 * 24 * 7; // 7 days

const secret = () => process.env.ADMIN_PASSWORD || "";
export const adminConfigured = () => secret().length >= 8;

const sign = (exp: string) => createHmac("sha256", secret()).update(`admin:${exp}`).digest("hex");

function safeEqual(a: string, b: string) {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export const passwordMatches = (input: string) => adminConfigured() && safeEqual(input, secret());

export function sessionValue() {
  const exp = String(Math.floor(Date.now() / 1000) + MAX_AGE);
  return { value: `${exp}.${sign(exp)}`, maxAge: MAX_AGE };
}

export async function isAdmin() {
  if (!adminConfigured()) return false;
  const raw = (await cookies()).get(ADMIN_COOKIE)?.value ?? "";
  const [exp, sig] = raw.split(".");
  if (!exp || !sig || Number(exp) * 1000 < Date.now()) return false;
  return safeEqual(sig, sign(exp));
}
