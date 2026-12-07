import { NextRequest, NextResponse } from "next/server";
import { getAddress, isAddress } from "viem";
import { getState } from "@/lib/chain";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const raw = request.nextUrl.searchParams.get("vault");
  if (raw && !isAddress(raw)) {
    return NextResponse.json({ error: "invalid vault address" }, { status: 400 });
  }
  const vault = raw ? getAddress(raw) : undefined;

  try {
    return NextResponse.json(await getState(vault), { headers: { "cache-control": "no-store" } });
  } catch (e: any) {
    return NextResponse.json({ error: e?.shortMessage || e?.message || "failed" }, { status: 500 });
  }
}
