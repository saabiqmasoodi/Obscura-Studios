import "server-only";

import { createHash, createHmac, timingSafeEqual } from "node:crypto";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import {
  ADMIN_COOKIE,
  ADMIN_COOKIE_MAX_AGE,
} from "@/lib/admin/constants";

function safeEqual(a: string, b: string): boolean {
  const left = createHash("sha256").update(a).digest();
  const right = createHash("sha256").update(b).digest();
  return timingSafeEqual(left, right);
}

export function isAdminConfigured(): boolean {
  return Boolean(
    process.env.ADMIN_ACCESS_TOKEN && process.env.ADMIN_SESSION_SECRET,
  );
}

export function verifyAccessToken(candidate: string | null): boolean {
  const expected = process.env.ADMIN_ACCESS_TOKEN;
  if (!expected || !candidate) return false;
  return safeEqual(candidate, expected);
}

function sign(payload: string): string | null {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret) return null;
  return createHmac("sha256", secret).update(payload).digest("hex");
}

export function createAdminSession(): string | null {
  const expires = Date.now() + ADMIN_COOKIE_MAX_AGE * 1000;
  const payload = `v1.${expires}`;
  const signature = sign(payload);
  return signature ? `${payload}.${signature}` : null;
}

export function verifyAdminSession(value: string | undefined): boolean {
  if (!value) return false;

  const parts = value.split(".");
  if (parts.length !== 3 || parts[0] !== "v1") return false;

  const expires = Number(parts[1]);
  if (!Number.isFinite(expires) || expires <= Date.now()) return false;

  const payload = `${parts[0]}.${parts[1]}`;
  const signature = sign(payload);
  if (!signature) return false;

  return safeEqual(signature, parts[2]);
}

export function adminCookieOptions(secure: boolean) {
  return {
    httpOnly: true,
    sameSite: "strict" as const,
    secure,
    path: "/",
    maxAge: ADMIN_COOKIE_MAX_AGE,
  };
}

export async function isAdmin(): Promise<boolean> {
  const store = await cookies();
  return verifyAdminSession(store.get(ADMIN_COOKIE)?.value);
}

/**
 * Server actions call this directly as well as the admin layout. A layout
 * check alone is not an authorization boundary for server actions.
 */
export async function requireAdmin(): Promise<void> {
  if (!(await isAdmin())) redirect("/");
}

export async function clearAdminSession(): Promise<void> {
  const store = await cookies();
  store.delete(ADMIN_COOKIE);
}
