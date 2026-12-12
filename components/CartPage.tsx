"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { CartLine } from "@/lib/types";

const currency = new Intl.NumberFormat("en-LK", { style: "currency", currency: "LKR", maximumFractionDigits: 0 });

export default function CartPage() {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);
  useEffect(() => { const timer = window.setTimeout(() => { setLines(JSON.parse(localStorage.getItem("ht-cart") ?? "[]")); setReady(true); }, 0); return () => window.clearTimeout(timer); }, []);
  function update(next: CartLine[]) { setLines(next); localStorage.setItem("ht-cart", JSON.stringify(next)); window.dispatchEvent(new Event("ht-cart-updated")); }
  const subtotal = lines.reduce((sum, line) => sum + (line.product.price ?? 0) * line.quantity, 0);
  if (!ready) return <div className="cart-loading" aria-label="Loading cart" />;
  if (!lines.length) return <div className="empty-commerce cart-empty"><h1>Your cart is empty</h1><p>Explore lighting and electrical essentials for your next project.</p><Link href="/shop" className="primary-button">Start shopping</Link></div>;
  return <div className="cart-page"><div><h1>Shopping cart</h1><p className="page-intro">Review your items before sending the order to HT Electrical.</p><div className="cart-lines">{lines.map((line) => <article key={line.product.id}><Image src={line.product.image} alt="" width={112} height={112} /><div><Link href={`/shop/${line.product.id}`}><h2>{line.product.name}</h2></Link><p>{line.product.code}</p><button className="text-button" onClick={() => update(lines.filter((item) => item.product.id !== line.product.id))}>Remove</button></div><div className="quantity"><button aria-label="Decrease quantity" onClick={() => update(lines.map((item) => item.product.id === line.product.id ? { ...item, quantity: Math.max(1, item.quantity - 1) } : item))}>−</button><span>{line.quantity}</span><button aria-label="Increase quantity" onClick={() => update(lines.map((item) => item.product.id === line.product.id ? { ...item, quantity: item.quantity + 1 } : item))}>+</button></div><strong>{line.product.price ? currency.format(line.product.price * line.quantity) : "Price on request"}</strong></article>)}</div></div><aside className="order-summary"><h2>Order summary</h2><div><span>Subtotal</span><strong>{currency.format(subtotal)}</strong></div><div><span>Delivery</span><span>Confirmed on WhatsApp</span></div><p>Items marked “Ask for price” will be confirmed by our team before the order is accepted.</p><Link href="/checkout" className="primary-button">Proceed to checkout</Link><Link href="/shop" className="secondary-button">Continue shopping</Link></aside></div>;
}
