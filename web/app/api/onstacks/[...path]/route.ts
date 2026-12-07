import { NextRequest, NextResponse } from "next/server";
import { OnstacksError, onstacks, rampEnvironment } from "@/lib/onstacks";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const GET_PATHS = [
  /^v1\/ramp\/routes$/,
  /^v1\/ramp\/assets$/,
  /^v1\/ramp\/countries$/,
  /^v1\/ramp\/institutions$/,
  /^v1\/ramp\/payments\/[^/]+$/,
];

const POST_PATHS = [/^v1\/ramp\/quote$/, /^v1\/ramp\/quote\/[^/]+$/, /^v1\/ramp\/banks\/resolve$/];

function errorResponse(error: unknown) {
  if (error instanceof OnstacksError) {
    return NextResponse.json(
      { error: { code: error.code, message: error.message, details: error.details ?? null } },
      { status: error.status, headers: { "cache-control": "no-store" } },
    );
  }
  return NextResponse.json(
    { error: { code: "ramp_failed", message: error instanceof Error ? error.message : "Ramp request failed." } },
    { status: 502, headers: { "cache-control": "no-store" } },
  );
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const path = (await params).path.join("/");
  if (!GET_PATHS.some((pattern) => pattern.test(path))) {
    return NextResponse.json({ error: { code: "not_found", message: "Unknown ramp path." } }, { status: 404 });
  }
  try {
    const payload = await onstacks(path, { query: request.nextUrl.searchParams });
    return NextResponse.json(payload, {
      headers: { "cache-control": "no-store", "x-ramp-env": rampEnvironment() },
    });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const path = (await params).path.join("/");
  if (!POST_PATHS.some((pattern) => pattern.test(path))) {
    return NextResponse.json({ error: { code: "not_found", message: "Unknown ramp path." } }, { status: 404 });
  }
  try {
    const body = await request.json().catch(() => null);
    if (!body) {
      return NextResponse.json(
        { error: { code: "bad_request", message: "A JSON body is required." } },
        { status: 400 },
      );
    }
    const payload = await onstacks(path, {
      method: "POST",
      body,
      query: request.nextUrl.searchParams,
    });
    return NextResponse.json(payload, {
      headers: { "cache-control": "no-store", "x-ramp-env": rampEnvironment() },
    });
  } catch (error) {
    return errorResponse(error);
  }
}
