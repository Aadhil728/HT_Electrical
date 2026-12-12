"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { CartLine } from "@/lib/types";
import { categories } from "@/lib/products";
import { categorySlug } from "@/lib/store";
import Icon, { categoryIcon, type IconName } from "./Icons";

export default function MobileTabBar() {
  const path = usePathname();
  const [count, setCount] = useState(0);
  const [sheet, setSheet] = useState(false);

  useEffect(() => {
    const update = () => setCount((JSON.parse(localStorage.getItem("ht-cart") ?? "[]") as CartLine[]).reduce((t, l) => t + l.quantity, 0));
    const t = window.setTimeout(update, 0);
    window.addEventListener("ht-cart-updated", update);
    window.addEventListener("storage", update);
    return () => { window.clearTimeout(t); window.removeEventListener("ht-cart-updated", update); window.removeEventListener("storage", update); };
  }, []);
  useEffect(() => { const t = window.setTimeout(() => setSheet(false), 0); return () => window.clearTimeout(t); }, [path]);

  const tab = (href: string, label: string, icon: IconName, active: boolean, badge?: number) =>
    <Link href={href} className={active ? "on" : ""} aria-current={active ? "page" : undefined}><span className="ic"><Icon name={icon} size={22} />{badge ? <b>{badge}</b> : null}</span>{label}</Link>;

  return <>
    {sheet && <div className="tab-backdrop" onClick={() => setSheet(false)} />}
    <div className={`tab-sheet ${sheet ? "open" : ""}`} role="dialog" aria-label="Categories" aria-hidden={!sheet}>
      <div className="tab-sheet-head"><strong>Shop by category</strong><button onClick={() => setSheet(false)} aria-label="Close"><Icon name="close" size={18} /></button></div>
      <div className="tab-sheet-grid">{categories.slice(1).map((c) => <Link key={c} href={`/categories/${categorySlug(c)}`}><span><Icon name={categoryIcon(c)} size={22} /></span>{c}</Link>)}</div>
    </div>
    <nav className="tab-bar" aria-label="App navigation">
      {tab("/", "Home", "store", path === "/")}
      {tab("/shop", "Shop", "grid", path.startsWith("/shop"))}
      <button className={path.startsWith("/categories") || sheet ? "on" : ""} onClick={() => setSheet((s) => !s)} aria-expanded={sheet}><span className="ic"><Icon name="bulb" size={22} /></span>Categories</button>
      {tab("/cart", "Cart", "cart", path === "/cart" || path === "/checkout", count)}
      <a href="tel:+94769130318"><span className="ic"><Icon name="phone" size={22} /></span>Call</a>
    </nav>
  </>;
}
