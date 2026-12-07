import { NextRequest, NextResponse } from "next/server";
import { getAddress, isAddress, verifyMessage } from "viem";
import {
  NONCE_COOKIE,
  SESSION_COOKIE,
  createSessionToken,
  nonceCookieOptions,
  sessionCookieOptions,
} from "@/lib/auth";
import { signInMessage } from "@/lib/auth-message";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const { address, signature } = await request.json();
    if (!isAddress(address) || typeof signature !== "string") {
      return NextResponse.json({ error: "bad wallet or signature" }, { status: 400 });
    }
    const nonce = request.cookies.get(NONCE_COOKIE)?.value;
    if (!nonce) return NextResponse.json({ error: "sign-in nonce expired" }, { status: 400 });

    const wallet = getAddress(address);
    const valid = await verifyMessage({
      address: wallet,
      message: signInMessage(wallet, nonce),
      signature: signature as `0x${string}`,
    });
    if (!valid) return NextResponse.json({ error: "signature does not match" }, { status: 401 });

    const res = NextResponse.json({ address: wallet });
    res.cookies.set(SESSION_COOKIE, createSessionToken(wallet), sessionCookieOptions);
    res.cookies.set(NONCE_COOKIE, "", { ...nonceCookieOptions, maxAge: 0 });
    res.headers.set("cache-control", "no-store");
    return res;
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "sign-in failed" }, { status: 500 });
  }
}
