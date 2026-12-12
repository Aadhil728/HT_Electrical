import { notFound } from "next/navigation";
import ShopLayout from "@/components/ShopLayout";
import ShopCatalogue from "@/components/ShopCatalogue";
import { categories } from "@/lib/products";
import { categorySlug } from "@/lib/store";
import { initialProducts } from "@/lib/products";
import Link from "next/link";

export function generateStaticParams() { return categories.slice(1).map((category) => ({ slug: categorySlug(category) })); }
export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const category = categories.find((item) => categorySlug(item) === slug);
  if (!category) notFound();
  return <ShopLayout><div className="shop-container category-page"><nav className="breadcrumbs"><Link href="/">Home</Link><span>/</span><Link href="/shop">Shop</Link><span>/</span><strong>{category}</strong></nav></div><ShopCatalogue key={slug} products={initialProducts} title={category} initialCategory={category} /></ShopLayout>;
}
