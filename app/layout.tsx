import type { Metadata, Viewport } from "next";
import { Manrope, Barlow_Condensed } from "next/font/google";
import "./globals.css";
import "./commerce.css";
import { business, siteUrl } from "@/lib/site";

const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap" });
const display = Barlow_Condensed({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-display", display: "swap" });

export const viewport: Viewport = { themeColor: "#c91f2d", width: "device-width", initialScale: 1, viewportFit: "cover" };

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "HT Electrical & Multi Center | Lighting, Fans & Electrical Items in Malwana", template: "%s | HT Electrical & Multi Center" },
  description: business.description,
  applicationName: business.name,
  keywords: business.keywords,
  authors: [{ name: business.name }],
  creator: business.name,
  category: "shopping",
  alternates: { canonical: "/" },
  icons: { icon: "/icon.svg" },
  appleWebApp: { capable: true, title: "HT Electrical", statusBarStyle: "default" },
  formatDetection: { telephone: true, email: false, address: false },
  openGraph: { type: "website", locale: "en_LK", siteName: business.name, title: "HT Electrical & Multi Center", description: business.description, url: "/" },
  twitter: { card: "summary_large_image", title: "HT Electrical & Multi Center", description: business.description },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${manrope.variable} ${display.variable}`}>{children}</body>
    </html>
  );
}
