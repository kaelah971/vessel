import crypto from "node:crypto";
import type { NextRequest } from "next/server";

export const SESSION_COOKIE = "vessel_session";
export const NONCE_COOKIE = "vessel_nonce";
const MAX_AGE = 60 * 60 * 24 * 7;

function secret() {
  return process.env.SESSION_SECRET || "";
}

function sign(payload: string) {
  const key = secret();
  if (!key) return "";
  return crypto.createHmac("sha256", key).update(payload).digest("base64url");
}

export function createSessionToken(address: string) {
  const payload = Buffer.from(
    JSON.stringify({ address: address.toLowerCase(), exp: Date.now() + MAX_AGE * 1000 }),
  ).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

export function readSessionToken(token?: string): string | null {
  if (!token || !secret()) return null;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return null;
  const expected = sign(payload);
  if (!expected || expected.length !== signature.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature))) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (typeof data.address !== "string" || typeof data.exp !== "number" || data.exp < Date.now()) return null;
    return data.address;
  } catch {
    return null;
  }
}

export function sessionAddress(request: NextRequest): string | null {
  return readSessionToken(request.cookies.get(SESSION_COOKIE)?.value);
}

export const sessionCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: MAX_AGE,
};

export const nonceCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: 300,
};
