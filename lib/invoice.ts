import type { Order } from "./types";

const esc = (v: string) => v.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] as string));
const lkr = (n: number) => `LKR ${n.toLocaleString("en-LK")}`;

export function invoiceNumber(order: Order) {
  return order.id.replace(/^HT-/, "INV-");
}

/** Builds a complete, print-ready invoice document for an order. */
export function buildInvoiceHtml(order: Order, origin: string) {
  const date = new Date(order.createdAt).toLocaleDateString("en-LK", { day: "2-digit", month: "long", year: "numeric" });
  const hasUnpriced = order.lines.some((l) => !l.product.price);
  const rows = order.lines.map((l, i) => {
    const unit = l.product.price;
    return `<tr><td class="n">${i + 1}</td><td><b>${esc(l.product.name)}</b><br><span class="m">${esc(l.product.code)}</span></td><td class="r">${unit ? lkr(unit) : "To be confirmed"}</td><td class="r">${l.quantity}</td><td class="r">${unit ? lkr(unit * l.quantity) : "—"}</td></tr>`;
  }).join("");
  const address = [order.address, order.district].filter(Boolean).map(esc).join(", ");
  return `<!doctype html><html><head><meta charset="utf-8"><title>${invoiceNumber(order)}</title><style>
*{box-sizing:border-box}body{margin:0;padding:32px;font:13px/1.5 "Segoe UI",Arial,sans-serif;color:#1b2125;background:#fff}
.sheet{max-width:780px;margin:0 auto;position:relative}.stamp{position:absolute;top:240px;left:50%;transform:translateX(-50%) rotate(-14deg);border:5px solid #c91f2d;color:#c91f2d;font-size:54px;font-weight:800;letter-spacing:.1em;padding:4px 26px;opacity:.28;border-radius:10px;pointer-events:none}.top{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:3px solid #c91f2d;padding-bottom:18px}
.top img{width:190px;height:auto}.top .biz{font-size:12px;color:#4a5157;margin-top:6px;line-height:1.55}
.doc{text-align:right}.doc h1{margin:0;font-size:28px;letter-spacing:.08em;color:#c91f2d}.doc p{margin:2px 0;color:#4a5157}
.meta{display:flex;gap:24px;margin:22px 0}.meta>div{flex:1}.lbl{font-size:10.5px;font-weight:700;letter-spacing:.1em;color:#8a9298;text-transform:uppercase;margin-bottom:4px}
table{width:100%;border-collapse:collapse;margin-top:6px}th{background:#f4f6f7;text-align:left;font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:#4a5157;padding:9px 10px;border-bottom:1px solid #dfe3e6}
td{padding:10px;border-bottom:1px solid #eceff1;vertical-align:top}.r{text-align:right}th.r{text-align:right}.n{width:34px;color:#8a9298}.m{color:#8a9298;font-size:11.5px}
.tot{margin:16px 0 0 auto;width:300px}.tot div{display:flex;justify-content:space-between;padding:6px 10px}.tot .g{background:#c91f2d;color:#fff;font-size:15px;font-weight:700;border-radius:6px;margin-top:6px;padding:10px}
.note{margin-top:22px;padding:12px 14px;background:#f8f9fa;border-left:3px solid #c91f2d;font-size:12px;color:#4a5157}
.foot{margin-top:34px;padding-top:14px;border-top:1px solid #dfe3e6;text-align:center;color:#8a9298;font-size:11.5px}
@media print{body{padding:0}@page{margin:14mm}}
</style></head><body><div class="sheet">${order.status === "cancelled" ? `<div class="stamp">CANCELLED</div>` : ""}
<div class="top"><div><img src="${origin}/brand/logo-cropped.png" alt="HT Electrical & Multi Center"><div class="biz">No. 199/F2, Main Street, Pallam, Malwana<br>Tel / WhatsApp: +94 76 913 0318</div></div>
<div class="doc"><h1>INVOICE</h1><p><b>${invoiceNumber(order)}</b></p><p>Date: ${date}</p><p>Order ref: ${esc(order.id)}</p></div></div>
<div class="meta"><div><div class="lbl">Billed to</div><b>${esc(order.name)}</b><br>${esc(order.phone)}</div>
<div><div class="lbl">${order.deliveryMethod === "delivery" ? "Deliver to" : "Collection"}</div>${order.deliveryMethod === "delivery" ? (address || "—") : "Pick up at the shop"}</div>
<div><div class="lbl">Payment</div>Confirmed by the shop (cash on delivery, bank transfer or at the store)</div></div>
<table><thead><tr><th>#</th><th>Item</th><th class="r">Unit price</th><th class="r">Qty</th><th class="r">Amount</th></tr></thead><tbody>${rows}</tbody></table>
<div class="tot"><div><span>Subtotal</span><span>${lkr(order.subtotal)}</span></div><div class="g"><span>Total</span><span>${lkr(order.subtotal)}</span></div></div>
${hasUnpriced ? `<div class="note">Some items are marked “To be confirmed”. Their prices are not included in the total and will be confirmed by the shop.</div>` : ""}
${order.status === "cancelled" ? `<div class="note"><b>This order was cancelled${order.cancelledAt ? ` on ${new Date(order.cancelledAt).toLocaleDateString("en-LK", { day: "2-digit", month: "long", year: "numeric" })}` : ""}.</b>${order.cancelReason ? ` Reason: ${esc(order.cancelReason)}` : ""}</div>` : ""}
${order.notes ? `<div class="note"><b>Customer note:</b> ${esc(order.notes)}</div>` : ""}
<div class="foot">Thank you for shopping with HT Electrical &amp; Multi Center.<br>Please check your items on delivery. This is a computer-generated invoice.</div>
</div></body></html>`;
}

/** Opens the invoice in a new tab and starts the print dialog (choose "Save as PDF" to download). */
export function openInvoice(order: Order, autoPrint = true) {
  const w = window.open("", "_blank");
  if (!w) return false;
  w.document.open();
  w.document.write(buildInvoiceHtml(order, window.location.origin));
  w.document.close();
  if (autoPrint) w.addEventListener("load", () => setTimeout(() => w.print(), 300));
  return true;
}
