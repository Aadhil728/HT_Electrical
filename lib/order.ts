import type { CartLine, CustomerDetails, Order } from "./types";

export function createOrderId(sequence = Math.floor(10 + Math.random() * 89)) {
  const now = new Date();
  const date = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
  return `HT-${date}-${String(sequence).padStart(4, "0")}`;
}

export function calculateSubtotal(lines: CartLine[]) {
  return lines.reduce((sum, line) => sum + (line.product.price ?? 0) * line.quantity, 0);
}

export function buildOrder(details: CustomerDetails, lines: CartLine[]): Order {
  return {
    ...details,
    id: createOrderId(),
    lines,
    subtotal: calculateSubtotal(lines),
    status: "new",
    createdAt: new Date().toISOString()
  };
}

export function buildWhatsAppMessage(order: Order) {
  const items = order.lines.map(({ product, quantity }) => {
    const price = product.price ? `LKR ${(product.price * quantity).toLocaleString()}` : "Price to confirm";
    return `${quantity} x ${product.name} (${product.code}) - ${price}`;
  });
  return [
    "Hello HT Electrical, I placed an order through your website.",
    "",
    `Order ID: ${order.id}`,
    `Customer: ${order.name}`,
    `Phone: ${order.phone}`,
    `Method: ${order.deliveryMethod === "delivery" ? "Islandwide delivery" : "Showroom pickup"}`,
    order.district ? `District: ${order.district}` : "",
    "",
    ...items,
    "",
    `Listed subtotal: LKR ${order.subtotal.toLocaleString()}`,
    "Please confirm availability, final price and delivery charge."
  ].filter(Boolean).join("\n");
}
