export type StockStatus = "in_stock" | "low_stock" | "out_of_stock" | "preorder";

export type ProductVariant = { id: string; label: string; price: number | null };

export type Product = {
  id: string;
  code: string;
  name: string;
  category: string;
  price: number | null;
  image: string;
  images?: string[];
  variantLabel?: string;
  variants?: ProductVariant[];
  highlights?: string[];
  description: string;
  stockStatus: StockStatus;
  /** Units in stock. null/undefined means the shop does not count this product and availability is set by hand. */
  stockQty?: number | null;
  featured?: boolean;
  newArrival?: boolean;
  warranty?: string;
};

export type CartLine = { product: Product; quantity: number };

export type CustomerDetails = {
  name: string;
  phone: string;
  district: string;
  deliveryMethod: "delivery" | "pickup";
  address: string;
  notes: string;
};

export type Order = CustomerDetails & {
  id: string;
  lines: CartLine[];
  subtotal: number;
  status: "new" | "contacted" | "confirmed" | "preparing" | "dispatched" | "delivered" | "cancelled";
  createdAt: string;
  cancelledAt?: string;
  cancelReason?: string;
  history?: { status: Order["status"]; at: string; note?: string }[];
};
