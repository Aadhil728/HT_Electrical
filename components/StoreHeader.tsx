"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { CartLine } from "@/lib/types";
import Icon, { categoryIcon } from "./Icons";

export default function StoreHeader() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const update = () => {
      const lines = JSON.parse(localStorage.getItem("ht-cart") ?? "[]") as CartLine[];
      setCount(lines.reduce((total, line) => total + line.quantity, 0));
    };
    const timer = window.setTimeout(update, 0);
    window.addEventListener("ht-cart-updated", update);
    window.addEventListener("storage", update);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("ht-cart-updated", update);
      window.removeEventListener("storage", update);
    };
  }, []);

  return <>
    <div className="announcement"><Icon name="truck" size={15} />Islandwide delivery available. Order now and confirm through WhatsApp.</div>
    <header className="store-header" id="top">
      <div className="header-main shop-container">
        <Link href="/" className="brand"><Image src="/brand/logo-cropped.png" alt="HT Electrical & Multi Center" width={616} height={191} priority /></Link>
        <form action="/shop" className="site-search"><Icon name="search" size={18} className="search-icon" /><input name="q" aria-label="Search products" placeholder="Search lights, fans, switches and more" /><button type="submit">Search</button></form>
        <div className="header-actions"><a href="tel:+94769130318" className="call-link"><Icon name="phone" size={22} /><span><small>Call to order</small><strong>076 913 0318</strong></span></a><Link href="/cart" className="cart-link"><Icon name="cart" size={22} /><span>Cart</span><b>{count}</b></Link></div>
      </div>
      <nav className="store-nav" aria-label="Main navigation"><div className="shop-container"><Link href="/shop" className="all-products"><Icon name="grid" size={17} />All products</Link>{[["Wall lights","wall-lights","Wall lights"],["Outdoor","outdoor-lights","Outdoor lights"],["Fans","fans","Fans"],["Switches","switches-and-sockets","Switches and sockets"],["MCB & breakers","breakers-and-mcb-boxes","Breakers and MCB boxes"],["Wires","wires-and-cables","Wires and cables"]].map(([label, slug, cat]) => <Link key={slug} href={`/categories/${slug}`}><Icon name={categoryIcon(cat)} size={16} />{label}</Link>)}</div></nav>
    </header>
  </>;
}
