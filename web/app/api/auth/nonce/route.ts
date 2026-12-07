import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { NONCE_COOKIE, nonceCookieOptions } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  const nonce = crypto.randomBytes(32).toString("hex");
  const res = NextResponse.json({ nonce });
  res.cookies.set(NONCE_COOKIE, nonce, nonceCookieOptions);
  res.headers.set("cache-control", "no-store");
  return res;
}
