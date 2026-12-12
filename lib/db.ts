import "server-only";
import { initialProducts } from "./products";
import type { CartLine, CustomerDetails, Order, Product, StockStatus } from "./types";
import { statusFromQty } from "./stock";

/**
 * Server-only database access (Supabase PostgREST). Uses the secret key, so it must never be imported
 * from a client component. If the database is not configured or unreachable, the shop falls back to the
 * built-in product list so the storefront never goes blank.
 */
const url = () => (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").replace(/\/+$/, "");
const key = () => process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
export const dbConfigured = () => Boolean(url() && key());

type Row = Record<string, unknown>;

async function rest<T = unknown>(path: string, init: RequestInit & { prefer?: string; revalidate?: number } = {}): Promise<T> {
  const { prefer, revalidate, ...rest } = init;
  const res = await fetch(`${url()}/rest/v1/${path}`, {
    ...rest,
    ...(revalidate ? { next: { revalidate } } : { cache: "no-store" as const }),
    headers: { apikey: key(), Authorization: `Bearer ${key()}`, "Content-Type": "application/json", ...(prefer ? { Prefer: prefer } : {}), ...(rest.headers ?? {}) },
  });
  if (!res.ok) throw new Error(`Database ${res.status}: ${(await res.text()).slice(0, 200)}`);
  if (res.status === 204) return undefined as T;
  const text = await res.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

/* ---------------- Products ---------------- */
const STOCK: StockStatus[] = ["in_stock", "low_stock", "out_of_stock", "preorder"];

function rowToProduct(r: Row): Product {
  return {
    id: String(r.id), code: String(r.code), name: String(r.name), category: String(r.category),
    price: r.price == null ? null : Number(r.price),
    image: String(r.image ?? ""), images: (r.images as string[]) ?? [],
    variantLabel: (r.variant_label as string) || undefined, variants: (r.variants as Product["variants"]) ?? [],
    highlights: (r.highlights as string[]) ?? [],
    description: String(r.description ?? ""),
    stockQty: typeof r.stock_qty === "number" ? r.stock_qty : null,
    stockStatus: typeof r.stock_qty === "number" ? statusFromQty(r.stock_qty, r.stock_status as StockStatus) : (r.stock_status as StockStatus),
    featured: Boolean(r.featured), newArrival: Boolean(r.new_arrival), warranty: (r.warranty as string) || undefined,
  };
}

const str = (v: unknown, max: number) => String(v ?? "").trim().slice(0, max);

/** True once the stock_qty column exists (the stock migration has been run). Learned from the first read. */
let stockColumn: boolean | null = null;

function stockFields(p: Partial<Product>): Row {
  const manual = STOCK.includes(p.stockStatus as StockStatus) ? (p.stockStatus as StockStatus) : "in_stock";
  const q = p.stockQty;
  const qty = q == null || Number.isNaN(Number(q)) ? null : Math.max(0, Math.min(1_000_000, Math.floor(Number(q))));
  const fields: Row = { stock_status: qty == null ? manual : statusFromQty(qty, manual) };
  if (stockColumn !== false) fields.stock_qty = qty;
  return fields;
}

/** Validates and converts an admin-submitted product into a database row. */
export function productToRow(p: Partial<Product>): Row {
  const price = p.price == null || Number.isNaN(Number(p.price)) ? null : Math.max(0, Math.round(Number(p.price) * 100) / 100);
  const images = (Array.isArray(p.images) ? p.images : []).map((u) => str(u, 600)).filter(Boolean).slice(0, 5);
  const variants = (Array.isArray(p.variants) ? p.variants : []).slice(0, 5)
    .map((v, i) => ({ id: str(v.id, 40) || `v${i + 1}`, label: str(v.label, 60), price: v.price == null || Number.isNaN(Number(v.price)) ? null : Math.max(0, Number(v.price)) }))
    .filter((v) => v.label);
  return {
    id: str(p.id, 80), code: str(p.code, 60).toUpperCase(), name: str(p.name, 140), category: str(p.category, 80), price,
    image: images[0] ?? str(p.image, 600), images,
    variant_label: variants.length ? str(p.variantLabel, 40) || "Option" : null, variants,
    highlights: (Array.isArray(p.highlights) ? p.highlights : []).map((h) => str(h, 140)).filter(Boolean).slice(0, 8),
    description: str(p.description, 2000), ...stockFields(p),
    featured: Boolean(p.featured), new_arrival: Boolean(p.newArrival), warranty: str(p.warranty, 60) || null,
    published: true, updated_at: new Date().toISOString(),
  };
}

/** Published products for the storefront. Falls back to the built-in list if the database is empty or down. */
export async function getProducts(opts: { fresh?: boolean } = {}): Promise<Product[]> {
  if (!dbConfigured()) return initialProducts;
  try {
    // Storefront pages are cached for a minute (and refreshed instantly when the admin saves); orders read fresh data.
    const rows = await rest<Row[]>("products?select=*&published=eq.true&order=created_at.asc", opts.fresh ? {} : { revalidate: 60 });
    if (rows.length) stockColumn = "stock_qty" in rows[0];
    return rows.length ? rows.map(rowToProduct) : initialProducts;
  } catch (e) {
    console.error("[db] getProducts failed, using built-in list:", e);
    return initialProducts;
  }
}

export async function getProduct(id: string) {
  return (await getProducts()).find((p) => p.id === id);
}

export async function listAllProducts(): Promise<Product[]> {
  const rows = await rest<Row[]>("products?select=*&order=created_at.desc");
  if (rows.length) stockColumn = "stock_qty" in rows[0];
  return rows.map(rowToProduct);
}

/** Whether the stock migration has been applied (null until products have been read). */
export function stockReady() {
  return stockColumn;
}

export async function upsertProduct(p: Partial<Product>) {
  const row = productToRow(p);
  if (!row.id || !row.name || !row.code || !row.category) throw new Error("Product needs an id, name, code and category.");
  await rest("products?on_conflict=id", { method: "POST", prefer: "resolution=merge-duplicates,return=minimal", body: JSON.stringify(row) });
  return rowToProduct({ ...row });
}

export async function deleteProducts(ids: string[]) {
  const safe = ids.map((i) => i.replace(/[^a-zA-Z0-9_:-]/g, "")).filter(Boolean);
  if (!safe.length) return;
  await rest(`products?id=in.(${safe.map((i) => `"${i}"`).join(",")})`, { method: "DELETE", prefer: "return=minimal" });
}

export async function setStock(ids: string[], status: StockStatus) {
  if (!STOCK.includes(status)) throw new Error("Invalid stock status.");
  const safe = ids.map((i) => i.replace(/[^a-zA-Z0-9_:-]/g, "")).filter(Boolean);
  if (!safe.length) return;
  await rest(`products?id=in.(${safe.map((i) => `"${i}"`).join(",")})`, { method: "PATCH", prefer: "return=minimal", body: JSON.stringify({ stock_status: status, updated_at: new Date().toISOString() }) });
}

/** One-off: loads the built-in products into an empty table. */
export async function seedProductsIfEmpty() {
  const existing = await rest<Row[]>("products?select=id&limit=1");
  if (existing.length) return 0;
  const rows = initialProducts.map((p) => productToRow(p));
  await rest("products", { method: "POST", prefer: "return=minimal", body: JSON.stringify(rows) });
  return rows.length;
}


/* ---------------- Stock quantities ---------------- */
export async function setStockQty(id: string, qty: number | null) {
  const safe = id.replace(/[^a-zA-Z0-9_:-]/g, "");
  const [row] = await rest<Row[]>(`products?select=stock_status&id=eq.${safe}`);
  if (!row) throw new OrderError("Product not found.");
  const q = qty == null ? null : Math.max(0, Math.min(1_000_000, Math.floor(Number(qty))));
  const patch: Row = { stock_qty: q, updated_at: new Date().toISOString() };
  if (q != null) patch.stock_status = statusFromQty(q, row.stock_status as StockStatus);
  await rest(`products?id=eq.${safe}`, { method: "PATCH", prefer: "return=minimal", body: JSON.stringify(patch) });
}

const baseOf = (id: string) => id.split(":")[0].replace(/[^a-zA-Z0-9_-]/g, "");

/**
 * Takes `by` units off a product's stock. Safe when two customers order at once: the update only succeeds if the
 * quantity is still what we read, otherwise it re-reads and tries again. Products without a count are skipped.
 * `allowShort` lets the quantity drop to zero instead of refusing (used when an order is reopened).
 */
async function takeStock(id: string, by: number, allowShort = false): Promise<{ ok: boolean; left?: number; name?: string }> {
  if (stockColumn === false) return { ok: true };
  for (let attempt = 0; attempt < 6; attempt++) {
    const [row] = await rest<Row[]>(`products?select=name,stock_qty,stock_status&id=eq.${id}`);
    if (!row || typeof row.stock_qty !== "number") return { ok: true };
    const have = row.stock_qty;
    if (have < by && !allowShort) return { ok: false, left: have, name: String(row.name) };
    const next = Math.max(0, have - by);
    const done = await rest<Row[]>(`products?id=eq.${id}&stock_qty=eq.${have}`, { method: "PATCH", prefer: "return=representation", body: JSON.stringify({ stock_qty: next, stock_status: statusFromQty(next, row.stock_status as StockStatus), updated_at: new Date().toISOString() }) });
    if (done.length) return { ok: true, left: next };
  }
  throw new Error("Stock was busy, please try again.");
}

async function giveStock(id: string, by: number) {
  if (stockColumn === false) return;
  for (let attempt = 0; attempt < 6; attempt++) {
    const [row] = await rest<Row[]>(`products?select=stock_qty,stock_status&id=eq.${id}`);
    if (!row || typeof row.stock_qty !== "number") return;
    const next = row.stock_qty + by;
    const done = await rest<Row[]>(`products?id=eq.${id}&stock_qty=eq.${row.stock_qty}`, { method: "PATCH", prefer: "return=representation", body: JSON.stringify({ stock_qty: next, stock_status: statusFromQty(next, row.stock_status as StockStatus), updated_at: new Date().toISOString() }) });
    if (done.length) return;
  }
}

/** Total units per product across an order's lines (variants of one product share its stock). */
function unitsByProduct(lines: CartLine[]) {
  const units = new Map<string, number>();
  for (const l of lines) units.set(baseOf(l.product.id), (units.get(baseOf(l.product.id)) ?? 0) + l.quantity);
  return units;
}

/** Reserves stock for every line, or none at all. Throws a customer-friendly message if something is short. */
async function reserveStock(lines: CartLine[]) {
  const taken: [string, number][] = [];
  try {
    for (const [id, by] of unitsByProduct(lines)) {
      const r = await takeStock(id, by);
      if (!r.ok) throw new OrderError(r.left ? `Only ${r.left} of ${r.name} left. Please lower the quantity in your cart.` : `${r.name} is now out of stock.`);
      taken.push([id, by]);
    }
  } catch (e) {
    for (const [id, by] of taken) await giveStock(id, by).catch(() => {});
    throw e;
  }
  return taken;
}

/* ---------------- Orders ---------------- */
type History = NonNullable<Order["history"]>;

function rowToOrder(r: Row): Order {
  return {
    id: String(r.id), name: String(r.customer_name), phone: String(r.phone), district: String(r.district ?? ""),
    deliveryMethod: r.delivery_method as Order["deliveryMethod"], address: String(r.address ?? ""), notes: String(r.notes ?? ""),
    lines: r.lines as CartLine[], subtotal: Number(r.subtotal), status: r.status as Order["status"], createdAt: String(r.created_at),
    cancelledAt: (r.cancelled_at as string) || undefined, cancelReason: (r.cancel_reason as string) || undefined,
    history: ((r.history as History) ?? []).length ? (r.history as History) : [{ status: r.status as Order["status"], at: String(r.created_at) }],
  };
}

export async function listOrders(): Promise<Order[]> {
  const rows = await rest<Row[]>("orders?select=*&order=created_at.desc&limit=1000");
  return rows.map(rowToOrder);
}

export class OrderError extends Error {}

/**
 * Creates an order from the customer's cart. Prices, names and codes are taken from the database,
 * never from the browser, so a customer cannot change what they pay.
 */
export async function createOrder(details: Partial<CustomerDetails>, items: { id: string; quantity: number }[]): Promise<Order> {
  const name = str(details.name, 80), phone = str(details.phone, 20).replace(/[^\d+\s-]/g, "");
  if (name.length < 2) throw new OrderError("Please enter your name.");
  if (phone.replace(/\D/g, "").length < 9) throw new OrderError("Please enter a valid phone number.");
  const deliveryMethod = details.deliveryMethod === "pickup" ? "pickup" : "delivery";
  const address = str(details.address, 300), district = str(details.district, 60);
  if (deliveryMethod === "delivery" && (!address || !district)) throw new OrderError("Please enter your delivery address and district.");
  if (!Array.isArray(items) || !items.length || items.length > 40) throw new OrderError("Your cart is empty.");

  const catalogue = await getProducts({ fresh: true });
  const lines: CartLine[] = items.map((it) => {
    const [pid, vid] = String(it.id).split(":");
    const product = catalogue.find((p) => p.id === pid);
    const quantity = Math.floor(Number(it.quantity));
    if (!product || !(quantity >= 1 && quantity <= 99)) throw new OrderError("Some items in your cart are no longer available. Please review your cart.");
    if (product.stockStatus === "out_of_stock") throw new OrderError(`${product.name} is out of stock.`);
    const variant = vid ? product.variants?.find((v) => v.id === vid) : undefined;
    if (vid && !variant) throw new OrderError("An option you chose is no longer available.");
    const price = variant ? (variant.price ?? product.price) : product.price;
    return { product: variant ? { ...product, id: `${product.id}:${variant.id}`, name: `${product.name} (${variant.label})`, price } : product, quantity };
  });
  const subtotal = lines.reduce((s, l) => s + (l.product.price ?? 0) * l.quantity, 0);
  const reserved = await reserveStock(lines); // throws if any item is short

  const now = new Date();
  const day = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Colombo" }).format(now).replace(/-/g, "");
  for (let attempt = 0; attempt < 6; attempt++) {
    const last = await rest<Row[]>(`orders?select=id&id=like.HT-${day}-*&order=id.desc&limit=1`);
    const n = last.length ? parseInt(String(last[0].id).split("-")[2], 10) + 1 + attempt : 1 + attempt;
    const id = `HT-${day}-${String(n).padStart(4, "0")}`;
    const at = now.toISOString();
    try {
      await rest("orders", { method: "POST", prefer: "return=minimal", body: JSON.stringify({
        id, customer_name: name, phone, district, delivery_method: deliveryMethod, address, notes: str(details.notes, 500),
        lines, subtotal, status: "new", history: [{ status: "new", at }], created_at: at,
      }) });
      return { id, name, phone, district, deliveryMethod, address, notes: str(details.notes, 500), lines, subtotal, status: "new", createdAt: at, history: [{ status: "new", at }] };
    } catch (e) {
      if (attempt < 5 && String(e).includes("409")) continue;
      for (const [pid, by] of reserved) await giveStock(pid, by).catch(() => {});
      throw e;
    }
  }
  for (const [pid, by] of reserved) await giveStock(pid, by).catch(() => {});
  throw new Error("Could not allocate an order number.");
}

export async function updateOrderStatus(id: string, status: Order["status"], reason?: string) {
  const allowed = ["new", "contacted", "confirmed", "preparing", "dispatched", "delivered", "cancelled"];
  if (!allowed.includes(status)) throw new Error("Invalid status.");
  const safeId = id.replace(/[^A-Za-z0-9-]/g, "");
  const [row] = await rest<Row[]>(`orders?select=*&id=eq.${safeId}`);
  if (!row) throw new OrderError("Order not found.");
  if (row.status === status) return rowToOrder(row);
  const at = new Date().toISOString();
  const history = [...((row.history as History) ?? []).length ? (row.history as History) : [{ status: row.status as Order["status"], at: String(row.created_at) }], { status, at, ...(reason ? { note: str(reason, 200) } : {}) }];
  const patch = status === "cancelled" ? { status, history, cancelled_at: at, cancel_reason: str(reason, 200) || null } : { status, history, cancelled_at: null, cancel_reason: null };
  const [updated] = await rest<Row[]>(`orders?id=eq.${safeId}`, { method: "PATCH", prefer: "return=representation", body: JSON.stringify(patch) });
  // Cancelling puts the items back on the shelf; reopening a cancelled order takes them off again.
  const lines = (row.lines as CartLine[]) ?? [];
  if (status === "cancelled" && row.status !== "cancelled") for (const [pid, by] of unitsByProduct(lines)) await giveStock(pid, by);
  if (row.status === "cancelled" && status !== "cancelled") for (const [pid, by] of unitsByProduct(lines)) await takeStock(pid, by, true);
  return rowToOrder(updated);
}

/* ---------------- Photo storage ---------------- */
const BUCKET = "product-images";

export async function uploadImage(dataUrl: string) {
  const m = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
  if (!m) throw new OrderError("Unsupported image.");
  const bytes = Buffer.from(m[2], "base64");
  if (bytes.length > 4 * 1024 * 1024) throw new OrderError("Image is too large (max 4 MB).");
  const ext = m[1] === "image/png" ? "png" : m[1] === "image/webp" ? "webp" : "jpg";
  const name = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const res = await fetch(`${url()}/storage/v1/object/${BUCKET}/${name}`, {
    method: "POST", headers: { apikey: key(), Authorization: `Bearer ${key()}`, "Content-Type": m[1], "x-upsert": "false" }, body: bytes,
  });
  if (!res.ok) throw new Error(`Upload failed ${res.status}: ${(await res.text()).slice(0, 160)}`);
  return `${url()}/storage/v1/object/public/${BUCKET}/${name}`;
}
