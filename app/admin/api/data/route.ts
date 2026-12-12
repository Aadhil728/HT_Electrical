import { listAllProducts, listOrders, seedProductsIfEmpty } from "@/lib/db";
import { fail, json, requireAdmin } from "@/lib/api";

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  try {
    await seedProductsIfEmpty();
    const [products, orders] = await Promise.all([listAllProducts(), listOrders()]);
    return json({ products, orders });
  } catch (e) {
    return fail(e);
  }
}
