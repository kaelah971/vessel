import { NextRequest, NextResponse } from "next/server";
import { sessionAddress } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  return NextResponse.json({ address: sessionAddress(request) }, { headers: { "cache-control": "no-store" } });
}
