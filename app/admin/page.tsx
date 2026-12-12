import AdminApp from "@/components/AdminApp";
import { redirect } from "next/navigation";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { logout } from "./actions";

export const metadata = { title: "Shop Manager | HT Electrical" };

export default async function AdminPage() {
  if (!await isAdminAuthenticated()) redirect("/admin/login");
  return <AdminApp logoutAction={logout} />;
}
