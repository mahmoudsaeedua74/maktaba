import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { connection } from "next/server";

export const ADMIN_COOKIE = "maktaba_admin";

function getSecret() {
  return process.env.ADMIN_SECRET || "maktaba-dev-secret";
}

export function getAdminEmail() {
  return (process.env.ADMIN_EMAIL || "admin@maktaba.com").trim().toLowerCase();
}

export function getAdminPassword() {
  return process.env.ADMIN_PASSWORD || "admin123";
}

function sign(payload: string) {
  return createHmac("sha256", getSecret()).update(payload).digest("hex");
}

export function createAdminToken() {
  const exp = Date.now() + 7 * 24 * 60 * 60 * 1000;
  const payload = `admin.${exp}`;
  return `${payload}.${sign(payload)}`;
}

export function isValidAdminToken(token?: string | null) {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;

  const [role, exp, signature] = parts;
  if (role !== "admin") return false;
  if (!exp || Number(exp) < Date.now()) return false;

  const expected = sign(`${role}.${exp}`);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export async function isAdminRequest() {
  await connection();
  const store = await cookies();
  return isValidAdminToken(store.get(ADMIN_COOKIE)?.value);
}

export function credentialsMatch(email: string, password: string) {
  return (
    email.trim().toLowerCase() === getAdminEmail() &&
    password === getAdminPassword()
  );
}
