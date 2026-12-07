import { NextResponse } from "next/server";
import { approveRequest } from "@/lib/chain";
import { dropCache } from "@/lib/cache";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const { id } = await req.json();
    if (typeof id !== "string" || !/^0x[0-9a-fA-F]{64}$/.test(id)) return NextResponse.json({ error: "bad id" }, { status: 400 });
    const result = await approveRequest(id as `0x${string}`);
    dropCache();
    return NextResponse.json(result);
  } catch (e: any) {
    return NextResponse.json({ error: e?.shortMessage || e?.message || "failed" }, { status: 500 });
  }
}
