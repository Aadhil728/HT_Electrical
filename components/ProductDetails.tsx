"use client";

import { isTracked, leftText } from "@/lib/stock";
import { useMemo, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import type { CartLine, Product } from "@/lib/types";
import Icon from "./Icons";

const currency = new Intl.NumberFormat("en-LK", { style: "currency", currency: "LKR", maximumFractionDigits: 0 });
const stockText = { in_stock: "In stock", low_stock: "Limited stock", preorder: "Available to pre-order", out_of_stock: "Out of stock" } as const;

export default function ProductDetails({ product }: { product: Product }) {
  const router = useRouter();
  const images = useMemo(() => { const list = (product.images?.length ? product.images : [product.image]).filter(Boolean); return list.length ? list : [product.image]; }, [product]);
  const variants = product.variants ?? [];
  const [active, setActive] = useState(0);
  const [variantId, setVariantId] = useState(variants[0]?.id ?? "");
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState<"description" | "features" | "delivery">("description");

  const variant = variants.find((v) => v.id === variantId);
  const price = variant?.price ?? product.price;
  const out = product.stockStatus === "out_of_stock";
  const maxQty = isTracked(product) ? Math.max(1, Math.min(99, product.stockQty)) : 99;
  const go = (i: number) => setActive((i + images.length) % images.length);

  function add(redirect: boolean) {
    const item: Product = variant ? { ...product, id: `${product.id}:${variant.id}`, name: `${product.name} (${variant.label})`, price } : product;
    const cart = JSON.parse(localStorage.getItem("ht-cart") ?? "[]") as CartLine[];
    const existing = cart.find((l) => l.product.id === item.id);
    const next = existing ? cart.map((l) => (l.product.id === item.id ? { ...l, quantity: l.quantity + qty } : l)) : [...cart, { product: item, quantity: qty }];
    localStorage.setItem("ht-cart", JSON.stringify(next));
    window.dispatchEvent(new Event("ht-cart-updated"));
    if (redirect) router.push("/cart");
  }

  const waText = encodeURIComponent(`Hi, I'm interested in ${product.name}${variant ? ` (${variant.label})` : ""} [${product.code}]. Could you confirm price and availability?`);

  return <>
    <div className="pd-gallery">
      <div className="pd-main" onKeyDown={(e) => { if (e.key === "ArrowRight") go(active + 1); if (e.key === "ArrowLeft") go(active - 1); }} tabIndex={0} aria-label="Product images">
        <Image key={images[active]} src={images[active]} alt={`${product.name} - image ${active + 1}`} fill priority sizes="(max-width: 800px) 100vw, 440px" />
        {product.newArrival && <span className="pd-badge">New</span>}
        {images.length > 1 && <>
          <button className="pd-nav prev" onClick={() => go(active - 1)} aria-label="Previous image"><Icon name="arrow" size={16} /></button>
          <button className="pd-nav next" onClick={() => go(active + 1)} aria-label="Next image"><Icon name="arrow" size={16} /></button>
          <span className="pd-count">{active + 1} / {images.length}</span>
        </>}
      </div>
      {images.length > 1 && <div className="pd-thumbs" role="tablist" aria-label="Choose image">{images.map((src, i) => <button key={src + i} role="tab" aria-selected={i === active} className={i === active ? "on" : ""} onClick={() => setActive(i)}><Image src={src} alt={`View ${i + 1}`} fill sizes="72px" /></button>)}</div>}
    </div>

    <div className="pd-info">
      <p className="product-category">{product.category}</p>
      <h1>{product.name}</h1>
      <div className="pd-meta"><span>Code: {product.code}</span><span className={`pd-stock ${product.stockStatus}`}><i />{leftText(product) ?? stockText[product.stockStatus]}</span></div>
      <div className="pd-pricebox">
        <div className="pd-price">{price ? currency.format(price) : "Ask for price"}{price && variant && <small>for {variant.label}</small>}</div>
        <p>{price ? "Final stock and delivery confirmed after you order." : "Send us a message and we will reply with the price."}</p>
      </div>
      {product.description && <p className="pd-lead">{product.description}</p>}

      {variants.length > 0 && <div className="pd-variants"><div className="pd-label">{product.variantLabel || "Option"}: <b>{variant?.label}</b></div><div role="radiogroup" aria-label={product.variantLabel || "Option"}>{variants.map((v) => <button key={v.id} role="radio" aria-checked={v.id === variantId} className={v.id === variantId ? "on" : ""} onClick={() => setVariantId(v.id)}>{v.label}</button>)}</div></div>}

      <div className="pd-qtyrow">
        <div className="pd-label">Quantity</div>
        <div className="pd-qty" aria-label="Quantity"><button onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease">−</button><span>{qty}</span><button onClick={() => setQty((q) => Math.min(maxQty, q + 1))} aria-label="Increase">+</button></div>
        {qty >= maxQty && isTracked(product) && product.stockQty <= 99 ? <div className="pd-total" style={{ color: "#a31521" }}>Max available</div> : null}{price ? <div className="pd-total">Total <b>{currency.format(price * qty)}</b></div> : null}
      </div>
      <div className="pd-actions">
        <button className="primary-button" onClick={() => add(true)} disabled={out}><Icon name="cart" size={17} />{out ? "Out of stock" : price ? "Add to cart" : "Request price"}</button>
        <a className="secondary-button" href={`https://wa.me/94769130318?text=${waText}`} target="_blank" rel="noopener noreferrer"><Icon name="chat" size={17} />Order on WhatsApp</a>
      </div>

      <ul className="pd-assure">
        <li><Icon name="truck" size={20} /><span><b>Islandwide delivery</b>Cost confirmed on WhatsApp</span></li>
        <li><Icon name="store" size={20} /><span><b>Store pickup</b>Malwana, Mon–Sat</span></li>
        {product.warranty && <li><Icon name="shield" size={20} /><span><b>{product.warranty} warranty</b>Where supplied</span></li>}
        <li><Icon name="wallet" size={20} /><span><b>Pay after confirmation</b>No online payment</span></li>
      </ul>
      <p className="pd-help">Need help choosing? <a href="tel:+94769130318"><Icon name="phone" size={14} />Call 076 913 0318</a></p>
    </div>

    <div className="pd-sticky" role="region" aria-label="Quick purchase">
      <div><small>{variant ? variant.label : "Price"}</small><b>{price ? currency.format(price * qty) : "Ask for price"}</b></div>
      <button className="primary-button" onClick={() => add(true)} disabled={out}><Icon name="cart" size={17} />{out ? "Out of stock" : price ? "Add to cart" : "Request price"}</button>
    </div>

    <div className="pd-tabs">
      <div role="tablist">{([["description", "Description"], ["features", "Key features"], ["delivery", "Ordering & delivery"]] as const).map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? "on" : ""} onClick={() => setTab(k)}>{l}</button>)}</div>
      <div className="pd-panel" role="tabpanel">
        {tab === "description" && <p>{product.description || "Details for this product will be added soon."}</p>}
        {tab === "features" && (product.highlights?.length ? <ul>{product.highlights.map((h) => <li key={h}><Icon name="check" size={16} />{h}</li>)}</ul> : <p>Key features will be added soon. Call us for specifications.</p>)}
        {tab === "delivery" && <ul><li><Icon name="check" size={16} />Place your order online. No payment is taken on the website.</li><li><Icon name="check" size={16} />Our team confirms stock, price and delivery on WhatsApp.</li><li><Icon name="check" size={16} />Pay by cash on delivery, bank transfer or at the store.</li><li><Icon name="phone" size={16} />Need advice? Call <a href="tel:+94769130318">076 913 0318</a>.</li></ul>}
      </div>
    </div>
  </>;
}
