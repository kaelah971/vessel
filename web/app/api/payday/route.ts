import { NextResponse } from "next/server";
import { getAddress, isAddress } from "viem";
import { runPayday } from "@/lib/chain";
import { dropCache } from "@/lib/cache";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const vault = body?.vault;
    if (vault && !isAddress(vault)) return NextResponse.json({ error: "bad vault" }, { status: 400 });
    const result = await runPayday(vault ? getAddress(vault) : undefined);
    dropCache();
    return NextResponse.json(result);
  } catch (e: any) {
    return NextResponse.json({ error: e?.shortMessage || e?.message || "failed" }, { status: 500 });
  }
}
