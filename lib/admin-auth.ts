import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "ht_admin_session";
const MAX_AGE = 60 * 60 * 8;

function secret() {
  return process.env.ADMIN_SESSION_SECRET ?? "development-only-change-before-deployment";
}

function sign(payload: string) {
  return createHmac("sha256", secret()).update(payload).digest("hex");
}

export function credentialsConfigured() {
  return Boolean(process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD && process.env.ADMIN_SESSION_SECRET);
}

export function verifyCredentials(email: string, password: string) {
  if (process.env.NODE_ENV === "production" && !credentialsConfigured()) return false;
  const expectedEmail = process.env.ADMIN_EMAIL ?? "admin@htelectrical.lk";
  const expectedPassword = process.env.ADMIN_PASSWORD ?? "ChangeMe123!";
  const supplied = Buffer.from(`${email}\u0000${password}`);
  const expected = Buffer.from(`${expectedEmail}\u0000${expectedPassword}`);
  return supplied.length === expected.length && timingSafeEqual(supplied, expected);
}

export async function createAdminSession(email: string) {
  const expires = Date.now() + MAX_AGE * 1000;
  const payload = Buffer.from(JSON.stringify({ email, expires })).toString("base64url");
  (await cookies()).set(COOKIE_NAME, `${payload}.${sign(payload)}`, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/admin",
    maxAge: MAX_AGE,
    priority: "high",
  });
}

export async function isAdminAuthenticated() {
  const value = (await cookies()).get(COOKIE_NAME)?.value;
  if (!value) return false;
  const [payload, signature] = value.split(".");
  if (!payload || !signature) return false;
  const expected = sign(payload);
  if (signature.length !== expected.length || !timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) return false;
  try {
    const session = JSON.parse(Buffer.from(payload, "base64url").toString()) as { expires: number };
    return session.expires > Date.now();
  } catch {
    return false;
  }
}

export async function clearAdminSession() {
  (await cookies()).delete(COOKIE_NAME);
}
