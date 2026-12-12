import type { Product, StockStatus } from "./types";

/** A product with this many units or fewer is flagged as low stock. */
export const LOW_STOCK_AT = 10;

/** True when the shop counts units for this product (otherwise availability is set by hand). */
export const isTracked = (p: Pick<Product, "stockQty">): p is { stockQty: number } => typeof p.stockQty === "number";

/**
 * Availability derived from the number of units left.
 * 0 is out of stock (or pre-order, if that was chosen), 1 to 10 is low stock, anything above is in stock.
 */
export function statusFromQty(qty: number, manual?: StockStatus): StockStatus {
  if (qty <= 0) return manual === "preorder" ? "preorder" : "out_of_stock";
  return qty <= LOW_STOCK_AT ? "low_stock" : "in_stock";
}

/** Customer-facing stock line, e.g. "Only 4 left". */
export function leftText(p: Pick<Product, "stockQty" | "stockStatus">) {
  return isTracked(p) && p.stockQty > 0 && p.stockQty <= LOW_STOCK_AT ? `Only ${p.stockQty} left` : null;
}
