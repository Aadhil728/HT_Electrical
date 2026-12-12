import { createOrder } from "@/lib/db";
import { dbConfigured } from "@/lib/db";
import { fail, json, rateLimited, refreshStorefront } from "@/lib/api";

export async function POST(req: Request) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    if (rateLimited(`order:${ip}`)) return json({ error: "Too many orders from this connection. Please try again in a few minutes." }, 429);
    if (!dbConfigured()) return json({ error: "Online ordering is temporarily unavailable. Please order on WhatsApp." }, 503);
    const body = (await req.json()) as { details?: Record<string, string>; items?: { id: string; quantity: number }[]; website?: string };
    if (body.website) return json({ ok: true }); // honeypot field: real customers never fill it
    const order = await createOrder(body.details ?? {}, body.items ?? []);
    refreshStorefront(); // stock counts changed
    return json({ order }, 201);
  } catch (e) {
    return fail(e);
  }
}
