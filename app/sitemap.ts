import type { MetadataRoute } from "next";
import { categories } from "@/lib/products";
import { getProducts } from "@/lib/db";
import { categorySlug } from "@/lib/store";
import { siteUrl } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const initialProducts = await getProducts();
  const now = new Date();
  const page = (path: string, priority: number, changeFrequency: "daily" | "weekly" | "monthly" | "yearly"): MetadataRoute.Sitemap[number] => ({ url: `${siteUrl}${path}`, lastModified: now, changeFrequency, priority });
  return [
    page("/", 1, "daily"),
    page("/shop", 0.9, "daily"),
    ...categories.slice(1).map((c) => page(`/categories/${categorySlug(c)}`, 0.8, "weekly")),
    ...initialProducts.map((p) => page(`/shop/${p.id}`, 0.7, "weekly")),
    page("/about", 0.5, "yearly"),
    page("/privacy-policy", 0.3, "yearly"),
    page("/returns-and-refunds", 0.3, "yearly"),
  ];
}
