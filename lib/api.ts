import "server-only";
import { revalidatePath } from "next/cache";
import { isAdminAuthenticated } from "./admin-auth";
import { OrderError } from "./db";

export const json = (data: unknown, status = 200) => Response.json(data, { status, headers: { "Cache-Control": "no-store" } });

/** Returns a 401 response when the caller is not a signed-in admin. */
export async function requireAdmin() {
  return (await isAdminAuthenticated()) ? null : json({ error: "Please sign in again." }, 401);
}

/** Makes the storefront pick up catalogue changes straight away. */
export const refreshStorefront = () => revalidatePath("/", "layout");

export function fail(e: unknown) {
  if (e instanceof OrderError) return json({ error: e.message }, 400);
  console.error("[api]", e);
  return json({ error: "Something went wrong. Please try again." }, 500);
}

const hits = new Map<string, number[]>();
/** Small in-memory limiter (per server instance): at most `max` calls per `windowMs` per key. */
export function rateLimited(key: string, max = 8, windowMs = 10 * 60 * 1000) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > max;
}
