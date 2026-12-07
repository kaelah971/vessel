import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const BASE = "https://api.textilecredit.com/v2/ramp";
const POST_PATHS = new Set(["customers", "customers/kyc/link", "customers/kyc/status", "transfers"]);

export async function GET(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const path = (await params).path.join("/");
  try {
    if (path === "providers") {
      const qs = request.nextUrl.searchParams.toString();
      const res = await fetch(`${BASE}/providers${qs ? `?${qs}` : ""}`, { cache: "no-store" });
      return NextResponse.json(await res.json(), { status: res.status });
    }
    if (path.startsWith("transfers/")) {
      const id = path.slice("transfers/".length);
      const claim = request.headers.get("x-ramp-claim");
      if (!id || !claim) return NextResponse.json({ error: "id and claim token required" }, { status: 400 });
      const res = await fetch(`${BASE}/transfers/${id}`, {
        headers: { "x-ramp-claim": claim },
        cache: "no-store",
      });
      return NextResponse.json(await res.json(), { status: res.status });
    }
    return NextResponse.json({ error: "not found" }, { status: 404 });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "ramp read failed" }, { status: 502 });
  }
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const path = (await params).path.join("/");
  if (!POST_PATHS.has(path)) return NextResponse.json({ error: "not found" }, { status: 404 });
  try {
    const body = await request.json();
    const res = await fetch(`${BASE}/${path}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
    });
    return NextResponse.json(await res.json(), { status: res.status });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "ramp write failed" }, { status: 502 });
  }
}
