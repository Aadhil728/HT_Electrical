import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "Admin | HT Electrical & Multi Center", template: "%s | HT Admin" },
  robots: { index: false, follow: false },
  icons: { icon: "/admin-icon.svg" },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children;
}
