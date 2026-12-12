import { notFound } from "next/navigation";
import ShopLayout from "@/components/ShopLayout";
import ProductDetails from "@/components/ProductDetails";
import ProductGrid from "@/components/ProductGrid";
import { initialProducts } from "@/lib/products";
import { getProduct } from "@/lib/store";
import Link from "next/link";
export function generateStaticParams() { return initialProducts.map((product) => ({ id: product.id })); }
export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) { const { id } = await params; const product = getProduct(id); if (!product) notFound(); const related = initialProducts.filter((item) => item.category === product.category && item.id !== product.id).slice(0, 4); return <ShopLayout><div className="shop-container"><nav className="breadcrumbs"><Link href="/">Home</Link><span>/</span><Link href="/shop">Shop</Link><span>/</span><strong>{product.name}</strong></nav><section className="product-detail"><ProductDetails product={product} /></section>{related.length > 0 && <div className="related-products"><ProductGrid products={related} title="You may also like" /></div>}</div></ShopLayout>; }
