import { notFound } from "next/navigation";
import ShopLayout from "@/components/ShopLayout";
import ProductDetails from "@/components/ProductDetails";
import ProductGrid from "@/components/ProductGrid";
import { getProduct, getProducts } from "@/lib/db";
import Link from "next/link";
import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import { breadcrumbJsonLd, productJsonLd } from "@/lib/site";
import { categorySlug } from "@/lib/store";
export async function generateStaticParams() { return (await getProducts()).map((product) => ({ id: product.id })); }
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const product = await getProduct(id);
  if (!product) return { title: "Product not found", robots: { index: false } };
  const title = `${product.name} (${product.code})`;
  const price = product.price ? ` Price LKR ${product.price.toLocaleString("en-LK")}.` : "";
  const description = `${product.description}${price} Order online from HT Electrical & Multi Center, Malwana with islandwide delivery.`.slice(0, 300);
  const images = (product.images?.length ? product.images : [product.image]).slice(0, 3).map((url) => ({ url, alt: product.name }));
  return { title, description, alternates: { canonical: `/shop/${product.id}` }, openGraph: { type: "website", title, description, url: `/shop/${product.id}`, images }, twitter: { card: "summary_large_image", title, description, images: images.map((i) => i.url) } };
}
export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) { const { id } = await params; const product = await getProduct(id); if (!product) notFound(); const related = (await getProducts()).filter((item) => item.category === product.category && item.id !== product.id).slice(0, 4); return <ShopLayout><JsonLd data={productJsonLd(product)} /><JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Shop", path: "/shop" }, { name: product.category, path: `/categories/${categorySlug(product.category)}` }, { name: product.name, path: `/shop/${product.id}` }])} /><div className="shop-container"><nav className="breadcrumbs"><Link href="/">Home</Link><span>/</span><Link href="/shop">Shop</Link><span>/</span><strong>{product.name}</strong></nav><section className="product-detail"><ProductDetails product={product} /></section>{related.length > 0 && <div className="related-products"><ProductGrid products={related} title="You may also like" /></div>}</div></ShopLayout>; }
