import ShopLayout from "@/components/ShopLayout";
import ShopCatalogue from "@/components/ShopCatalogue";
import { initialProducts } from "@/lib/products";

export default async function ShopPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  return <ShopLayout><ShopCatalogue key={q} products={initialProducts} title={q ? `Search results for “${q}”` : "Shop all products"} query={q} /></ShopLayout>;
}
