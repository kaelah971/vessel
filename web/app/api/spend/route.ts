import { NextResponse } from "next/server";
import { spend } from "@/lib/chain";
import { dropCache } from "@/lib/cache";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const { action } = await req.json();
    if (action !== "domain" && action !== "design") return NextResponse.json({ error: "bad action" }, { status: 400 });
    const result = await spend(action);
    dropCache();
    return NextResponse.json(result);
  } catch (e: any) {
    return NextResponse.json({ error: e?.shortMessage || e?.message || "failed" }, { status: 500 });
  }
}
