import type { Metadata } from "next";
import ShopLayout from "@/components/ShopLayout";
import ShopCatalogue from "@/components/ShopCatalogue";
import { getProducts } from "@/lib/db";

export async function generateMetadata({ searchParams }: { searchParams: Promise<{ q?: string }> }): Promise<Metadata> {
  const { q = "" } = await searchParams;
  if (q) return { title: `Search results for “${q}”`, robots: { index: false, follow: true }, alternates: { canonical: "/shop" } };
  return { title: "Shop all electrical products", description: "Browse lighting, fans, switches, MCB breakers, wires and more from HT Electrical & Multi Center, Malwana. Islandwide delivery across Sri Lanka.", alternates: { canonical: "/shop" } };
}
export default async function ShopPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  const initialProducts = await getProducts();
  return <ShopLayout><ShopCatalogue key={q} products={initialProducts} title={q ? `Search results for “${q}”` : "Shop all products"} query={q} /></ShopLayout>;
}
