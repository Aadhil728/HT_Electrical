"use client";

import Image from "next/image";
import Link from "next/link";
import type { CartLine, Product } from "@/lib/types";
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
  const hasOptions = Boolean(product.variants?.length);
  const out = product.stockStatus === "out_of_stock";
  const prices = [product.price, ...(product.variants ?? []).map((v) => v.price)].filter((p): p is number => typeof p === "number");
  const from = hasOptions && prices.length > 1 && Math.min(...prices) !== Math.max(...prices);
  return <article className="commerce-card">
    <Link href={`/shop/${product.id}`} className="commerce-image"><Image src={product.image || "/brand/logo-cropped.png"} alt={product.name} fill sizes="(max-width: 700px) 50vw, 240px" />{product.newArrival && <span>New</span>}{out && <em className="sold-out">Out of stock</em>}</Link>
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
