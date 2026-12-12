"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { initialProducts } from "@/lib/products";
import { categorySlug } from "@/lib/store";
import type { Product } from "@/lib/types";
import Icon from "./Icons";

const MAX = 6;
const lkr = (n: number) => `LKR ${n.toLocaleString("en-LK")}`;

function score(p: Product, terms: string[]) {
  const name = p.name.toLowerCase();
  const hay = `${name} ${p.code} ${p.category} ${p.description ?? ""}`.toLowerCase();
  if (!terms.every((t) => hay.includes(t))) return -1;
  let s = 0;
  for (const t of terms) {
    if (name.startsWith(t)) s += 6;
    else if (name.split(/\s+/).some((w) => w.startsWith(t))) s += 4;
    else if (name.includes(t)) s += 3;
    else if (p.code.toLowerCase().includes(t)) s += 2;
    else s += 1;
  }
  return s;
}

function Highlight({ text, terms }: { text: string; terms: string[] }) {
  const re = new RegExp(`(${terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "ig");
  return <>{text.split(re).map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : part))}</>;
}

export default function SearchBox() {
  const router = useRouter();
  const [catalogue, setCatalogue] = useState<Product[]>(initialProducts);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const root = useRef<HTMLFormElement>(null);

  const loaded = useRef(false);
  const load = () => {
    if (loaded.current) return;
    loaded.current = true;
    fetch("/api/products").then((r) => (r.ok ? r.json() : Promise.reject())).then((list: Product[]) => { if (Array.isArray(list) && list.length) setCatalogue(list); }).catch(() => { loaded.current = false; });
  };

  useEffect(() => {
    const away = (e: MouseEvent) => { if (root.current && !root.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", away);
    return () => document.removeEventListener("mousedown", away);
  }, []);

  const terms = useMemo(() => q.toLowerCase().split(/\s+/).filter(Boolean), [q]);
  const { results, total } = useMemo(() => {
    if (!terms.length) return { results: [] as Product[], total: 0 };
    const scored = catalogue.map((p) => ({ p, s: score(p, terms) })).filter((x) => x.s >= 0).sort((a, b) => b.s - a.s);
    return { results: scored.slice(0, MAX).map((x) => x.p), total: scored.length };
  }, [catalogue, terms]);

  const categories = useMemo(() => {
    if (!terms.length) return [] as string[];
    return [...new Set(catalogue.map((p) => p.category))].filter((c) => terms.every((t) => c.toLowerCase().includes(t))).slice(0, 2);
  }, [catalogue, terms]);

  const go = (path: string) => { setOpen(false); setActive(-1); router.push(path); };
  const submit = () => go(`/shop?q=${encodeURIComponent(q.trim())}`);

  function onKey(e: React.KeyboardEvent) {
    const count = results.length + 1;
    if (e.key === "ArrowDown") { e.preventDefault(); setOpen(true); setActive((a) => (a + 1) % count); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => (a <= 0 ? count - 1 : a - 1)); }
    else if (e.key === "Escape") { setOpen(false); setActive(-1); }
    else if (e.key === "Enter" && active >= 0 && active < results.length) { e.preventDefault(); go(`/shop/${results[active].id}`); }
  }

  const showPanel = open && q.trim().length > 0;
  return <form ref={root} className="site-search" role="search" onSubmit={(e) => { e.preventDefault(); if (q.trim()) submit(); }}>
    <Icon name="search" size={18} className="search-icon" />
    <input name="q" value={q} autoComplete="off" role="combobox" aria-expanded={showPanel} aria-controls="search-results" aria-autocomplete="list"
      aria-activedescendant={active >= 0 ? `sr-${active}` : undefined} aria-label="Search products" placeholder="Search lights, fans, switches and more"
      onChange={(e) => { setQ(e.target.value); setOpen(true); setActive(-1); }} onFocus={() => { setOpen(true); load(); }} onKeyDown={onKey} />
    {q && <button type="button" className="search-clear" aria-label="Clear search" onClick={() => { setQ(""); setActive(-1); }}><Icon name="close" size={15} /></button>}
    <button type="submit">Search</button>
    {showPanel && <div className="search-panel" id="search-results" role="listbox">
      {categories.map((c) => <button type="button" key={c} className="sr-cat" onClick={() => go(`/categories/${categorySlug(c)}`)}><Icon name="grid" size={15} /> Browse <b>{c}</b></button>)}
      {results.map((p, i) => <button type="button" role="option" aria-selected={i === active} id={`sr-${i}`} key={p.id} className={`sr-item${i === active ? " on" : ""}`}
        onMouseEnter={() => setActive(i)} onClick={() => go(`/shop/${p.id}`)}>
        <span className="sr-img"><Image src={p.image} alt="" width={46} height={46} /></span>
        <span className="sr-text"><strong><Highlight text={p.name} terms={terms} /></strong><small>{p.category} · {p.code}</small></span>
        <span className="sr-price">{p.price ? lkr(p.price) : "Ask for price"}</span>
      </button>)}
      {!results.length && <div className="sr-empty"><Icon name="search" size={22} /><b>No products found for “{q.trim()}”</b><span>Try a shorter word, or call us on 076 913 0318.</span></div>}
      {results.length > 0 && <button type="button" id={`sr-${results.length}`} role="option" aria-selected={active === results.length} className={`sr-all${active === results.length ? " on" : ""}`} onClick={submit}>
        See all {total} result{total === 1 ? "" : "s"} for “{q.trim()}” <Icon name="arrow" size={15} /></button>}
    </div>}
  </form>;
}
