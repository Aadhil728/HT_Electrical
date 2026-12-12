"use server";
import { redirect } from "next/navigation";
import { clearAdminSession, createAdminSession, verifyCredentials } from "@/lib/admin-auth";
export type LoginState = { error?: string };
export async function login(_: LoginState, formData: FormData): Promise<LoginState> { const email = String(formData.get("email") ?? "").trim(); const password = String(formData.get("password") ?? ""); if (!verifyCredentials(email, password)) return { error: "The email or password is incorrect." }; await createAdminSession(email); redirect("/admin"); }
export async function logout() { await clearAdminSession(); redirect("/admin/login"); }
