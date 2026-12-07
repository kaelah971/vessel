import { NextResponse } from "next/server";
import { rampConfigured, rampEnvironment } from "@/lib/onstacks";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  return NextResponse.json(
    { configured: rampConfigured(), environment: rampEnvironment() },
    { headers: { "cache-control": "no-store" } },
  );
}
