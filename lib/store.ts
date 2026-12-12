import { initialProducts } from "./products";

export function getProduct(id: string) {
  return initialProducts.find((product) => product.id === id);
}

export function categorySlug(category: string) {
  return category.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

export function getCategoryProducts(slug: string) {
  return initialProducts.filter((product) => categorySlug(product.category) === slug);
}
