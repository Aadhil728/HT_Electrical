import { notFound } from "next/navigation";
import ShopLayout from "@/components/ShopLayout";
import ShopCatalogue from "@/components/ShopCatalogue";
import { categories } from "@/lib/products";
import { categorySlug } from "@/lib/store";
import { getProducts } from "@/lib/db";
import Link from "next/link";
import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import { breadcrumbJsonLd } from "@/lib/site";

export function generateStaticParams() { return categories.slice(1).map((category) => ({ slug: categorySlug(category) })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const category = categories.find((item) => categorySlug(item) === slug);
  if (!category) return { title: "Category not found", robots: { index: false } };
  const count = (await getProducts()).filter((p) => p.category === category).length;
  const title = `${category} in Sri Lanka`;
  const description = `Shop ${category.toLowerCase()} from HT Electrical & Multi Center, Malwana. ${count} product${count === 1 ? "" : "s"} with islandwide delivery. Order online and confirm on WhatsApp.`;
  return { title, description, alternates: { canonical: `/categories/${slug}` }, openGraph: { title, description, url: `/categories/${slug}` } };
}
export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const category = categories.find((item) => categorySlug(item) === slug);
  if (!category) notFound();
  const initialProducts = await getProducts();
  return <ShopLayout><JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Shop", path: "/shop" }, { name: category, path: `/categories/${slug}` }])} /><div className="shop-container category-page"><nav className="breadcrumbs"><Link href="/">Home</Link><span>/</span><Link href="/shop">Shop</Link><span>/</span><strong>{category}</strong></nav></div><ShopCatalogue key={slug} products={initialProducts} title={category} initialCategory={category} /></ShopLayout>;
}
