"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { CartLine, CustomerDetails, Order, Product } from "@/lib/types";
import { buildOrder, buildWhatsAppMessage, calculateSubtotal } from "@/lib/order";
import { categories, initialProducts } from "@/lib/products";

const currency = new Intl.NumberFormat("en-LK", { style: "currency", currency: "LKR", maximumFractionDigits: 0 });

function ProductCard({ product, onAdd }: { product: Product; onAdd: (product: Product) => void }) {
  return (
    <article className="product-card">
      <div className="product-image-wrap">
        <Image src={product.image} alt={`${product.name} placeholder product image`} fill sizes="(max-width: 720px) 100vw, 33vw" className="product-image" />
      </div>
      <div className="product-card-copy">
        <div className="product-meta"><span>{product.category}</span><span>{product.code}</span></div>
        <h3>{product.name}</h3>
        <p>{product.description}</p>
        <div className="product-bottom">
          <strong>{product.price ? currency.format(product.price) : "Ask for price"}</strong>
          <button onClick={() => onAdd(product)} disabled={product.stockStatus === "out_of_stock"}>Add to order</button>
        </div>
      </div>
    </article>
  );
}

const emptyDetails: CustomerDetails = { name: "", phone: "", district: "", deliveryMethod: "delivery", address: "", notes: "" };

export default function Storefront() {
  const [products, setProducts] = useState(initialProducts);
  const [selectedCategory, setSelectedCategory] = useState(categories[0]);
  const [query, setQuery] = useState("");
  const [cart, setCart] = useState<CartLine[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkout, setCheckout] = useState(false);
  const [details, setDetails] = useState<CustomerDetails>(emptyDetails);
  const [order, setOrder] = useState<Order | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem("ht-products");
    if (!stored) return;
    const timer = window.setTimeout(() => setProducts(JSON.parse(stored)), 0);
    return () => window.clearTimeout(timer);
  }, []);

  const filtered = useMemo(() => products.filter((product) => {
    const categoryMatch = selectedCategory === categories[0] || product.category === selectedCategory;
    const queryMatch = `${product.name} ${product.code} ${product.category}`.toLowerCase().includes(query.toLowerCase());
    return categoryMatch && queryMatch;
  }), [products, selectedCategory, query]);

  const itemCount = cart.reduce((sum, line) => sum + line.quantity, 0);
  const subtotal = calculateSubtotal(cart);

  function addProduct(product: Product) {
    setCart((current) => {
      const existing = current.find((line) => line.product.id === product.id);
      return existing
        ? current.map((line) => line.product.id === product.id ? { ...line, quantity: line.quantity + 1 } : line)
        : [...current, { product, quantity: 1 }];
    });
    setCartOpen(true);
  }

  function changeQuantity(id: string, amount: number) {
    setCart((current) => current
      .map((line) => line.product.id === id ? { ...line, quantity: Math.max(0, line.quantity + amount) } : line)
      .filter((line) => line.quantity > 0));
  }

  function submitOrder(event: React.FormEvent) {
    event.preventDefault();
    const nextOrder = buildOrder(details, cart);
    const existing = JSON.parse(localStorage.getItem("ht-orders") ?? "[]") as Order[];
    localStorage.setItem("ht-orders", JSON.stringify([nextOrder, ...existing]));
    setOrder(nextOrder);
    setCheckout(false);
  }

  function openWhatsApp() {
    if (!order) return;
    const number = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "94769130318";
    window.open(`https://wa.me/${number}?text=${encodeURIComponent(buildWhatsAppMessage(order))}`, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="site-shell">
      <header className="site-header">
        <Link href="/" className="brand" aria-label="HT Electrical home">
          <Image src="/brand/logo-cropped.png" alt="HT Electrical & Multi Center" width={616} height={191} priority />
        </Link>
        <nav aria-label="Main navigation"><a href="#shop">Shop</a><a href="#services">Delivery</a><a href="#contact">Contact</a></nav>
        <div className="header-actions">
          <Link href="/admin" className="admin-link">Owner login</Link>
          <button className="cart-button" onClick={() => setCartOpen(true)}>Order <span>{itemCount}</span></button>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="hero-copy">
            <p className="eyebrow">Lighting showroom in Malwana</p>
            <h1>Light every space with confidence.</h1>
            <p>Wall, ceiling and outdoor lighting with practical advice and islandwide delivery.</p>
            <a className="primary-link" href="#shop">Browse products</a>
          </div>
          <div className="hero-visual" aria-label="Decorative lighting placeholder photography">
            <Image src="https://picsum.photos/seed/ht-lighting-showroom/1200/1000" alt="Placeholder for the HT Electrical lighting showroom" fill priority sizes="(max-width: 800px) 100vw, 50vw" />
          </div>
        </section>

        <section className="service-rail" id="services" aria-label="Service information">
          <div><strong>Islandwide delivery</strong><span>Delivery charge confirmed before dispatch</span></div>
          <div><strong>Flexible payment</strong><span>COD, card and online transfer</span></div>
          <div><strong>Direct assistance</strong><span>Talk to the showroom on WhatsApp</span></div>
        </section>

        <section className="catalogue" id="shop">
          <div className="section-heading"><p>Current collection</p><h2>Find the right light for the job.</h2></div>
          <div className="catalogue-tools">
            <div className="category-scroll" aria-label="Product categories">
              {categories.map((category) => <button key={category} className={selectedCategory === category ? "active" : ""} onClick={() => setSelectedCategory(category)}>{category}</button>)}
            </div>
            <label className="search-field"><span>Search</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Name or product code" /></label>
          </div>
          {filtered.length ? <div className="product-grid">{filtered.map((product) => <ProductCard key={product.id} product={product} onAdd={addProduct} />)}</div> : <div className="empty-state"><h3>No products found</h3><p>Try another category or search term.</p></div>}
        </section>

        <section className="contact-band" id="contact">
          <div><p>Visit the showroom</p><h2>No. 199/F2, Main Street, Pallam, Malwana</h2></div>
          <a href="tel:+94769130318">+94 76 913 0318</a>
        </section>
      </main>

      <footer><span>HT Electrical & Multi Center</span><span>Product data and photography are placeholders pending owner approval.</span></footer>

      {cartOpen && <div className="overlay" role="presentation" onMouseDown={() => setCartOpen(false)}>
        <aside className="cart-panel" role="dialog" aria-modal="true" aria-label="Your order" onMouseDown={(event) => event.stopPropagation()}>
          <div className="panel-header"><div><p>Your order</p><h2>{itemCount} {itemCount === 1 ? "item" : "items"}</h2></div><button onClick={() => setCartOpen(false)} aria-label="Close order">Close</button></div>
          <div className="cart-lines">
            {cart.length ? cart.map((line) => <div className="cart-line" key={line.product.id}>
              <Image src={line.product.image} alt="" width={76} height={76} />
              <div><strong>{line.product.name}</strong><span>{line.product.price ? currency.format(line.product.price) : "Price to confirm"}</span><div className="quantity"><button onClick={() => changeQuantity(line.product.id, -1)}>-</button><span>{line.quantity}</span><button onClick={() => changeQuantity(line.product.id, 1)}>+</button></div></div>
            </div>) : <div className="empty-state"><h3>Your order is empty</h3><p>Add products to prepare a WhatsApp order.</p></div>}
          </div>
          {cart.length > 0 && <div className="cart-summary"><div><span>Listed subtotal</span><strong>{currency.format(subtotal)}</strong></div><p>Final stock, pricing and delivery are confirmed by the shop.</p><button className="primary-button" onClick={() => { setCartOpen(false); setCheckout(true); }}>Continue</button></div>}
        </aside>
      </div>}

      {checkout && <div className="overlay form-overlay"><form className="checkout-form" onSubmit={submitOrder}>
        <div className="panel-header"><div><p>Order details</p><h2>Where should we contact you?</h2></div><button type="button" onClick={() => setCheckout(false)}>Close</button></div>
        <div className="form-grid">
          <label><span>Name</span><input required value={details.name} onChange={(e) => setDetails({ ...details, name: e.target.value })} /></label>
          <label><span>WhatsApp number</span><input required inputMode="tel" value={details.phone} onChange={(e) => setDetails({ ...details, phone: e.target.value })} /></label>
          <label><span>District</span><input required={details.deliveryMethod === "delivery"} value={details.district} onChange={(e) => setDetails({ ...details, district: e.target.value })} /></label>
          <label><span>Fulfilment</span><select value={details.deliveryMethod} onChange={(e) => setDetails({ ...details, deliveryMethod: e.target.value as CustomerDetails["deliveryMethod"] })}><option value="delivery">Islandwide delivery</option><option value="pickup">Showroom pickup</option></select></label>
          <label className="wide"><span>Address</span><textarea required={details.deliveryMethod === "delivery"} value={details.address} onChange={(e) => setDetails({ ...details, address: e.target.value })} /></label>
          <label className="wide"><span>Order notes (optional)</span><textarea value={details.notes} onChange={(e) => setDetails({ ...details, notes: e.target.value })} /></label>
        </div>
        <button className="primary-button" type="submit">Place order</button>
      </form></div>}

      {order && <div className="overlay confirmation-overlay"><section className="confirmation" role="dialog" aria-modal="true" aria-label="Order confirmed">
        <p className="eyebrow">Order saved</p><h2>{order.id}</h2><p>Your order is recorded. Send the prepared WhatsApp message so the showroom can confirm stock and delivery.</p>
        <button className="whatsapp-button" onClick={openWhatsApp}>Continue on WhatsApp</button>
        <button className="text-button" onClick={() => { setOrder(null); setCart([]); setDetails(emptyDetails); }}>Return to shop</button>
      </section></div>}
    </div>
  );
}
