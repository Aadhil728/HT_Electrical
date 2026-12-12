import type { Metadata, Viewport } from "next";
import { Manrope, Barlow_Condensed } from "next/font/google";
import "./globals.css";
import "./commerce.css";

const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap" });
const display = Barlow_Condensed({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-display", display: "swap" });

export const viewport: Viewport = { themeColor: "#c91f2d", width: "device-width", initialScale: 1, viewportFit: "cover" };

export const metadata: Metadata = {
  title: "HT Electrical & Multi Center",
  icons: { icon: "/icon.svg" },
  appleWebApp: { capable: true, title: "HT Electrical", statusBarStyle: "default" },
  description: "Lighting and domestic electrical products from Malwana with islandwide delivery.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${manrope.variable} ${display.variable}`}>{children}</body>
    </html>
  );
}
