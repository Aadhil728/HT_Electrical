import type { Metadata } from "next";
import CartPage from "@/components/CartPage";
import ShopLayout from "@/components/ShopLayout";
export default function Page() { return <ShopLayout><div className="shop-container"><CartPage /></div></ShopLayout>; }

export const metadata: Metadata = { title: "Your cart", robots: { index: false, follow: false } };
