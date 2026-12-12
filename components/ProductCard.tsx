"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { CartLine, Product } from "@/lib/types";
import { leftText } from "@/lib/stock";
import Icon from "./Icons";

const currency = new Intl.NumberFormat("en-LK", { style: "currency", currency: "LKR", maximumFractionDigits: 0 });

export function addToCart(product: Product) {
  const cart = JSON.parse(localStorage.getItem("ht-cart") ?? "[]") as CartLine[];
  const existing = cart.find((line) => line.product.id === product.id);
  const next = existing ? cart.map((line) => (line.product.id === product.id ? { ...line, quantity: line.quantity + 1 } : line)) : [...cart, { product, quantity: 1 }];
  localStorage.setItem("ht-cart", JSON.stringify(next));
  window.dispatchEvent(new Event("ht-cart-updated"));
}

export default function ProductCard({ product, onAdded }: { product: Product; onAdded: (message: string) => void }) {
  const gallery = (product.images?.length ? product.images : [product.image]).filter(Boolean).slice(0, 5);
  const multi = gallery.length > 1;
  const [hover, setHover] = useState(false);
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    if (!multi) return;
    if (!hover) { const t = window.setTimeout(() => setIdx(0), 150); return () => window.clearTimeout(t); }
    const first = window.setTimeout(() => setIdx(1), 120);
    const loop = window.setInterval(() => setIdx((i) => (i + 1) % gallery.length), 1100);
    return () => { window.clearTimeout(first); window.clearInterval(loop); };
  }, [hover, multi, gallery.length]);
  const hasOptions = Boolean(product.variants?.length);
  const out = product.stockStatus === "out_of_stock";
  const prices = [product.price, ...(product.variants ?? []).map((v) => v.price)].filter((p): p is number => typeof p === "number");
  const from = hasOptions && prices.length > 1 && Math.min(...prices) !== Math.max(...prices);
  return <article className="commerce-card">
    <Link href={`/shop/${product.id}`} className={`commerce-image${multi ? " has-gallery" : ""}`} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} onFocus={() => setHover(true)} onBlur={() => setHover(false)}>
      {(multi ? gallery : [product.image || "/brand/logo-cropped.png"]).map((src, i) => <Image key={src + i} className={multi ? `card-slide${i === idx ? " on" : ""}` : undefined} src={src} alt={i === 0 ? product.name : ""} fill sizes="(max-width: 700px) 50vw, 240px" />)}
      {product.newArrival && <span>New</span>}{out && <em className="sold-out">Out of stock</em>}{!out && leftText(product) && <em className="low-badge">{leftText(product)}</em>}
      {multi && <><b className="card-count" aria-hidden="true"><Icon name="grid" size={12} />{gallery.length}</b><i className="card-dots" aria-hidden="true">{gallery.map((_, i) => <u key={i} className={i === idx ? "on" : ""} />)}</i></>}
    </Link>
    <div className="commerce-copy">
      <p className="product-category">{product.category}</p>
      <Link href={`/shop/${product.id}`}><h2>{product.name}</h2></Link>
      <p className="product-code">{product.code}{hasOptions && <> · {product.variants!.length} options</>}</p>
      <strong className="product-price">{prices.length ? <>{from && <small>From </small>}{currency.format(Math.min(...prices))}</> : "Ask for price"}</strong>
      {hasOptions ? <Link href={`/shop/${product.id}`} className="card-btn"><Icon name="grid" size={15} />Choose options</Link>
        : <button onClick={() => { addToCart(product); onAdded(`${product.name} added to cart`); }} disabled={out}><Icon name={product.price ? "cart" : "chat"} size={16} />{out ? "Out of stock" : product.price ? "Add to cart" : "Request price"}</button>}
    </div>
  </article>;
}
