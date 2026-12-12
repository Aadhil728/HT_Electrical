"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { Product } from "@/lib/types";
import ProductCard from "./ProductCard";

export default function ProductGrid({ products, title, query = "", liveCatalogue = false }: { products: Product[]; title?: string; query?: string; liveCatalogue?: boolean }) {
  const [sort, setSort] = useState("featured");
  const [notice, setNotice] = useState("");
  const [sourceProducts, setSourceProducts] = useState(products);
  useEffect(() => {
    if (!liveCatalogue) return;
    const saved = localStorage.getItem("ht-products");
    if (!saved) return;
    const timer = window.setTimeout(() => {
      const catalogue = JSON.parse(saved) as Product[];
      setSourceProducts(title && title !== "Shop all products" && !title.startsWith("Search results") ? catalogue.filter((product) => product.category === title) : catalogue);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [liveCatalogue, title]);
  const visible = useMemo(() => {
    const filtered = sourceProducts.filter((product) => `${product.name} ${product.category} ${product.code}`.toLowerCase().includes(query.toLowerCase()));
    return [...filtered].sort((a, b) => sort === "low" ? (a.price ?? Infinity) - (b.price ?? Infinity) : sort === "high" ? (b.price ?? 0) - (a.price ?? 0) : Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
  }, [sourceProducts, query, sort]);

  function flash(message: string) { setNotice(message); window.setTimeout(() => setNotice(""), 2200); }

  return <section className="catalogue-section">
    <div className="catalogue-toolbar"><div><h1>{title ?? "Shop all products"}</h1><p>{visible.length} products available</p></div><label>Sort by<select value={sort} onChange={(event) => setSort(event.target.value)}><option value="featured">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option></select></label></div>
    {visible.length ? <div className="commerce-grid">{visible.map((product) => <ProductCard key={product.id} product={product} onAdded={flash} />)}</div> : <div className="empty-commerce"><h2>No matching products</h2><p>Try a broader search or browse all categories.</p><Link href="/shop" className="primary-button">View all products</Link></div>}
    {notice && <div className="cart-toast" role="status">{notice}<Link href="/cart">View cart</Link></div>}
  </section>;
}
