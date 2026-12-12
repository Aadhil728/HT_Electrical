import { deleteProducts, setStock, setStockQty, upsertProduct } from "@/lib/db";
import { fail, json, refreshStorefront, requireAdmin } from "@/lib/api";
import type { Product, StockStatus } from "@/lib/types";

export async function POST(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  try {
    const product = await upsertProduct((await req.json()) as Partial<Product>);
    refreshStorefront();
    return json({ product });
  } catch (e) {
    return fail(e);
  }
}

export async function DELETE(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  try {
    const { ids } = (await req.json()) as { ids: string[] };
    await deleteProducts(ids ?? []);
    refreshStorefront();
    return json({ ok: true });
  } catch (e) {
    return fail(e);
  }
}

export async function PATCH(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  try {
    const body = (await req.json()) as { ids?: string[]; stockStatus?: StockStatus; id?: string; stockQty?: number | null };
    if (body.id !== undefined && "stockQty" in body) await setStockQty(body.id, body.stockQty ?? null);
    else await setStock(body.ids ?? [], body.stockStatus as StockStatus);
    refreshStorefront();
    return json({ ok: true });
  } catch (e) {
    return fail(e);
  }
}
