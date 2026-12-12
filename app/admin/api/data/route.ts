import { listAllProducts, listOrders, seedProductsIfEmpty, stockReady } from "@/lib/db";
import { fail, json, requireAdmin } from "@/lib/api";

export async function GET(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  try {
    // Light refresh used by the live order feed: orders only.
    if (new URL(req.url).searchParams.get("only") === "orders") return json({ orders: await listOrders() });
    await seedProductsIfEmpty();
    const [products, orders] = await Promise.all([listAllProducts(), listOrders()]);
    return json({ products, orders, stockReady: stockReady() !== false });
  } catch (e) {
    return fail(e);
  }
}
