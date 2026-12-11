import "server-only";
import { cookies, headers } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { timingSafeEqual } from "crypto";
import * as db from "./db";
import type { Dealer } from "./types";

type Kind = "admin" | "dealer";
const COOKIE: Record<Kind, string> = { admin: "mf_admin", dealer: "mf_dealer" };
const MAX_AGE = 60 * 60 * 24 * 7; // 7 gün

function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) {
    if (process.env.NODE_ENV === "production") throw new Error("SESSION_SECRET en az 32 karakter olmalı.");
    return new TextEncoder().encode("dev-only-secret-dev-only-secret-dev-only!");
  }
  return new TextEncoder().encode(s);
}

async function createSession(kind: Kind, sub: string) {
  const token = await new SignJWT({ kind })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(sub)
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(secret());
  (await cookies()).set(COOKIE[kind], token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

async function readSession(kind: Kind): Promise<string | null> {
  const token = (await cookies()).get(COOKIE[kind])?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret(), { algorithms: ["HS256"] });
    return payload.kind === kind && payload.sub ? payload.sub : null;
  } catch {
    return null;
  }
}

export async function endSession(kind: Kind) {
  (await cookies()).delete(COOKIE[kind]);
}

/* ---------- Basit giriş denemesi sınırı (sunucu örneği başına) ---------- */
const attempts = new Map<string, { n: number; until: number }>();
async function throttleKey(scope: string) {
  const h = await headers();
  return `${scope}:${h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "local"}`;
}
async function tooMany(scope: string) {
  const a = attempts.get(await throttleKey(scope));
  return !!a && a.n >= 8 && a.until > Date.now();
}
async function fail(scope: string) {
  const k = await throttleKey(scope);
  const a = attempts.get(k);
  const fresh = !a || a.until < Date.now();
  attempts.set(k, { n: fresh ? 1 : a!.n + 1, until: Date.now() + 15 * 60 * 1000 });
}

function safeEqual(a: string, b: string) {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}

/* ---------- Yönetici ---------- */
export async function adminLogin(email: string, password: string): Promise<"ok" | "invalid" | "locked" | "unset"> {
  const E = process.env.ADMIN_EMAIL;
  const P = process.env.ADMIN_PASSWORD;
  if (!E || !P) return "unset";
  if (await tooMany("admin")) return "locked";
  if (safeEqual(email.trim().toLowerCase(), E.trim().toLowerCase()) && safeEqual(password, P)) {
    await createSession("admin", "admin");
    return "ok";
  }
  await fail("admin");
  return "invalid";
}

export async function isAdmin() {
  return (await readSession("admin")) === "admin";
}

/* ---------- Bayi ---------- */
export async function dealerLogin(email: string, password: string): Promise<"ok" | "invalid" | "locked"> {
  if (await tooMany("dealer")) return "locked";
  const dealers = await db.list("dealers");
  const d = dealers.find((x) => x.eposta.toLowerCase() === email.trim().toLowerCase());
  const ok = d && d.durum === "aktif" && (await bcrypt.compare(password, d.sifreHash));
  if (!ok) {
    await fail("dealer");
    return "invalid";
  }
  await createSession("dealer", d!.id);
  return "ok";
}

export async function currentDealer(): Promise<Dealer | null> {
  const id = await readSession("dealer");
  if (!id) return null;
  const d = await db.get("dealers", id);
  return d && d.durum === "aktif" ? d : null;
}

export const hashPassword = (p: string) => bcrypt.hash(p, 10);
export const checkPassword = (p: string, h: string) => bcrypt.compare(p, h);
