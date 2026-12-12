import Link from "next/link";
import Icon from "./Icons";
import ShopLayout from "./ShopLayout";

export type InfoSection = { id: string; title: string; body: React.ReactNode };

const pages = [["About us", "/about"], ["Privacy policy", "/privacy-policy"], ["Returns & refund policy", "/returns-and-refunds"]];

export default function InfoPage({ path, title, intro, updated, sections, children }: { path: string; title: string; intro: string; updated?: string; sections?: InfoSection[]; children?: React.ReactNode }) {
  return <ShopLayout>
    <div className="info-hero"><div className="shop-container"><nav className="breadcrumbs"><Link href="/">Home</Link><span>/</span><strong>{title}</strong></nav><h1>{title}</h1><p>{intro}</p>{updated && <small>Last updated {updated}</small>}</div></div>
    <div className="shop-container info-layout">
      <aside className="info-side">
        {sections && <nav aria-label="On this page" className="info-toc"><h2>On this page</h2>{sections.map((s) => <a key={s.id} href={`#${s.id}`}>{s.title}</a>)}</nav>}
        <nav aria-label="More information"><h2>More information</h2>{pages.map(([l, h]) => <Link key={h} href={h} className={h === path ? "on" : ""}>{l}</Link>)}</nav>
        <div className="info-help"><Icon name="headset" size={22} /><strong>Questions?</strong><span>We are happy to help.</span><a href="tel:+94769130318">076 913 0318</a><a href="https://wa.me/94769130318" target="_blank" rel="noopener noreferrer">WhatsApp us</a></div>
      </aside>
      <article className="info-body">
        {children}
        {sections?.map((s, i) => <section key={s.id} id={s.id}><h2><span>{i + 1}</span>{s.title}</h2>{s.body}</section>)}
      </article>
    </div>
  </ShopLayout>;
}
