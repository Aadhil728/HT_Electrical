import type { Metadata } from "next";
import CheckoutPage from "@/components/CheckoutPage";
import ShopLayout from "@/components/ShopLayout";
export default function Page() { return <ShopLayout><div className="shop-container"><CheckoutPage /></div></ShopLayout>; }

export const metadata: Metadata = { title: "Checkout", robots: { index: false, follow: false } };
