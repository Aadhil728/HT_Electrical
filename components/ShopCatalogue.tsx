"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { Product, StockStatus } from "@/lib/types";
import { categories } from "@/lib/products";
import Icon from "./Icons";
import ProductCard from "./ProductCard";

const currency = new Intl.NumberFormat("en-LK", { style: "currency", currency: "LKR", maximumFractionDigits: 0 });
const PAGE = 12;
const stockOptions: [StockStatus, string][] = [["in_stock", "In stock"], ["low_stock", "Limited stock"], ["preorder", "Pre-order"], ["out_of_stock", "Out of stock"]];
const sorts: [string, string][] = [["featured", "Featured"], ["newest", "Newest first"], ["low", "Price: low to high"], ["high", "Price: high to low"], ["az", "Name: A to Z"]];
const presets: [string, number | null, number | null][] = [["Under 5,000", null, 5000], ["5,000 – 15,000", 5000, 15000], ["15,000 +", 15000, null]];

type Filters = { cats: string[]; stock: StockStatus[]; min: string; max: string; featured: boolean; isNew: boolean; priced: boolean; options: boolean };
const empty = (cats: string[] = []): Filters => ({ cats, stock: [], min: "", max: "", featured: false, isNew: false, priced: false, options: false });

function Group({ title, children, open = true }: { title: string; children: React.ReactNode; open?: boolean }) {
  return <details className="flt-group" open={open}><summary>{title}<Icon name="chevron" size={16} /></summary><div className="flt-body">{children}</div></details>;
}

export default function ShopCatalogue({ products, title, query = "", initialCategory }: { products: Product[]; title: string; query?: string; initialCategory?: string }) {
  const [catalogue, setCatalogue] = useState(products);
  const [f, setF] = useState<Filters>(() => empty(initialCategory ? [initialCategory] : []));
  const [search, setSearch] = useState(query);
  const [sort, setSort] = useState("featured");
  const [shown, setShown] = useState(PAGE);
  const [drawer, setDrawer] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem("ht-products");
    if (!saved) return;
    const t = window.setTimeout(() => setCatalogue(JSON.parse(saved) as Product[]), 0);
    return () => window.clearTimeout(t);
  }, []);
  useEffect(() => { document.body.style.overflow = drawer ? "hidden" : ""; return () => { document.body.style.overflow = ""; }; }, [drawer]);

  const set = <K extends keyof Filters>(k: K, v: Filters[K]) => { setF((p) => ({ ...p, [k]: v })); setShown(PAGE); };
  const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
  const priceOf = (p: Product) => { const all = [p.price, ...(p.variants ?? []).map((v) => v.price)].filter((x): x is number => typeof x === "number"); return all.length ? Math.min(...all) : null; };

  const matches = (p: Product, skip?: "cats" | "stock") => {
    const q = search.trim().toLowerCase();
    if (q && !`${p.name} ${p.category} ${p.code}`.toLowerCase().includes(q)) return false;
    if (skip !== "cats" && f.cats.length && !f.cats.includes(p.category)) return false;
    if (skip !== "stock" && f.stock.length && !f.stock.includes(p.stockStatus)) return false;
    const price = priceOf(p);
    if (f.min && (price === null || price < Number(f.min))) return false;
    if (f.max && (price === null || price > Number(f.max))) return false;
    if (f.featured && !p.featured) return false;
    if (f.isNew && !p.newArrival) return false;
    if (f.priced && price === null) return false;
    if (f.options && !p.variants?.length) return false;
    return true;
  };

  const results = useMemo(() => {
    const list = catalogue.filter((p) => matches(p));
    const price = (p: Product) => priceOf(p);
    return list.sort((a, b) => sort === "low" ? (price(a) ?? Infinity) - (price(b) ?? Infinity) : sort === "high" ? (price(b) ?? 0) - (price(a) ?? 0) : sort === "az" ? a.name.localeCompare(b.name) : sort === "newest" ? Number(Boolean(b.newArrival)) - Number(Boolean(a.newArrival)) : Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [catalogue, f, search, sort]);

  const catCounts = useMemo(() => Object.fromEntries(categories.slice(1).map((c) => [c, catalogue.filter((p) => p.category === c && matches(p, "cats")).length])),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [catalogue, f, search]);
  const stockCounts = useMemo(() => Object.fromEntries(stockOptions.map(([s]) => [s, catalogue.filter((p) => p.stockStatus === s && matches(p, "stock")).length])),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [catalogue, f, search]);

  const chips: { label: string; clear: () => void }[] = [
    ...f.cats.map((c) => ({ label: c, clear: () => set("cats", f.cats.filter((x) => x !== c)) })),
    ...f.stock.map((s) => ({ label: stockOptions.find(([k]) => k === s)![1], clear: () => set("stock", f.stock.filter((x) => x !== s)) })),
    ...(f.min || f.max ? [{ label: `${f.min ? currency.format(Number(f.min)) : "Any"} – ${f.max ? currency.format(Number(f.max)) : "Any"}`, clear: () => setF((p) => ({ ...p, min: "", max: "" })) }] : []),
    ...(f.featured ? [{ label: "Featured", clear: () => set("featured", false) }] : []),
    ...(f.isNew ? [{ label: "New arrivals", clear: () => set("isNew", false) }] : []),
    ...(f.priced ? [{ label: "Price listed", clear: () => set("priced", false) }] : []),
    ...(f.options ? [{ label: "Has options", clear: () => set("options", false) }] : []),
    ...(search.trim() ? [{ label: `“${search.trim()}”`, clear: () => setSearch("") }] : []),
  ];
  const clearAll = () => { setF(empty()); setSearch(""); setShown(PAGE); };
  const flash = (m: string) => { setNotice(m); window.setTimeout(() => setNotice(""), 2200); };

  const panel = <div className="flt-panel">
    <div className="flt-head"><h2><Icon name="filter" size={17} />Filters</h2>{chips.length > 0 && <button onClick={clearAll}>Clear all</button>}<button className="flt-close" onClick={() => setDrawer(false)} aria-label="Close filters"><Icon name="close" size={18} /></button></div>
    <Group title="Category">
      {categories.slice(1).map((c) => <label key={c} className="flt-check"><input type="checkbox" checked={f.cats.includes(c)} onChange={() => set("cats", toggle(f.cats, c))} /><span>{c}</span><em>{catCounts[c]}</em></label>)}
    </Group>
    <Group title="Price (LKR)">
      <div className="flt-price"><input inputMode="numeric" aria-label="Minimum price" placeholder="Min" value={f.min} onChange={(e) => set("min", e.target.value.replace(/\D/g, ""))} /><span>–</span><input inputMode="numeric" aria-label="Maximum price" placeholder="Max" value={f.max} onChange={(e) => set("max", e.target.value.replace(/\D/g, ""))} /></div>
      <div className="flt-presets">{presets.map(([l, a, b]) => { const on = f.min === (a ? String(a) : "") && f.max === (b ? String(b) : ""); return <button key={l} className={on ? "on" : ""} onClick={() => setF((p) => on ? { ...p, min: "", max: "" } : { ...p, min: a ? String(a) : "", max: b ? String(b) : "" })}>{l}</button>; })}</div>
      <label className="flt-check"><input type="checkbox" checked={f.priced} onChange={(e) => set("priced", e.target.checked)} /><span>Only show items with a price</span></label>
    </Group>
    <Group title="Availability">
      {stockOptions.map(([k, l]) => <label key={k} className="flt-check"><input type="checkbox" checked={f.stock.includes(k)} onChange={() => set("stock", toggle(f.stock, k))} /><span>{l}</span><em>{stockCounts[k]}</em></label>)}
    </Group>
    <Group title="Product type">
      <label className="flt-check"><input type="checkbox" checked={f.isNew} onChange={(e) => set("isNew", e.target.checked)} /><span>New arrivals</span></label>
      <label className="flt-check"><input type="checkbox" checked={f.featured} onChange={(e) => set("featured", e.target.checked)} /><span>Featured</span></label>
      <label className="flt-check"><input type="checkbox" checked={f.options} onChange={(e) => set("options", e.target.checked)} /><span>Has colour / size options</span></label>
    </Group>
    <button className="primary-button flt-apply" onClick={() => setDrawer(false)}>Show {results.length} product{results.length === 1 ? "" : "s"}</button>
  </div>;

  return <div className="shop-container listing-layout">
    <aside className={`category-sidebar flt ${drawer ? "open" : ""}`}>{panel}</aside>
    {drawer && <div className="flt-backdrop" onClick={() => setDrawer(false)} />}
    <section className="catalogue-section">
      <div className="catalogue-toolbar"><div><h1>{title}</h1><p>{results.length} product{results.length === 1 ? "" : "s"}</p></div>
        <div className="toolbar-controls">
          <label className="toolbar-search"><Icon name="search" size={16} /><input value={search} onChange={(e) => { setSearch(e.target.value); setShown(PAGE); }} placeholder="Search in results" aria-label="Search products" /></label>
          <button className="toolbar-filter" onClick={() => setDrawer(true)}><Icon name="filter" size={16} />Filters{chips.length > 0 && <b>{chips.length}</b>}</button>
          <label>Sort by<select value={sort} onChange={(e) => setSort(e.target.value)}>{sorts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
        </div>
      </div>
      {chips.length > 0 && <div className="flt-chips">{chips.map((c) => <button key={c.label} onClick={c.clear}>{c.label}<Icon name="close" size={13} /></button>)}<button className="clear" onClick={clearAll}>Clear all</button></div>}
      {results.length ? <>
        <div className="commerce-grid">{results.slice(0, shown).map((p) => <ProductCard key={p.id} product={p} onAdded={flash} />)}</div>
        {results.length > shown && <div className="load-more"><p>Showing {shown} of {results.length}</p><button className="secondary-button" onClick={() => setShown((s) => s + PAGE)}>Load more products</button></div>}
      </> : <div className="empty-commerce"><h2>No products match these filters</h2><p>Try removing a filter or widening the price range.</p><button className="primary-button" onClick={clearAll}>Clear all filters</button></div>}
      {notice && <div className="cart-toast" role="status">{notice}<Link href="/cart">View cart</Link></div>}
    </section>
  </div>;
}
