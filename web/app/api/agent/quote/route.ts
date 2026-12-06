import { NextResponse } from "next/server";
import { verifySelfRequest } from "@/lib/self";
import { evaluatePlan } from "@/lib/policy";
import { parseTask, SUPPORTED } from "@/lib/plan";
export const dynamic = "force-dynamic";
export const runtime = "nodejs";

// Read-only preflight. No key, no transaction: the agent asks the chain what it
// would be allowed to do and gets the exact reason if the answer is no.
export async function POST(req: Request) {
  try {
    const { raw, result } = await verifySelfRequest(req);
    if (!result.valid) {
      return NextResponse.json({ error: "self_agent_required", detail: result.error || "not verified" }, { status: 401 });
    }
    const body = raw ? JSON.parse(raw) : {};
    const task = parseTask(body.task ?? body.action);
    if (!task) {
      return NextResponse.json({ error: "unknown_task", supported: SUPPORTED, detail: "Send { task: \"renew the domain\" } or { action: \"design\" }." }, { status: 400 });
    }
    const verdict = await evaluatePlan(task.action, { signer: result.agentAddress ?? null });
    return NextResponse.json({
      ok: true,
      decision: { allow: verdict.allow, reason: verdict.reason },
      quote: verdict.quote,
      checks: verdict.quote.checks,
      self: { agentId: result.agentId?.toString(), address: result.agentAddress, agentKey: result.agentKey },
      supported: SUPPORTED,
      next: verdict.allow
        ? "POST /api/agent/run with { task, execute: true } to pay."
        : "POST /api/agent/run with { task, execute: true } to create the owner approval request.",
    });
  } catch (e: any) {
    return NextResponse.json({ error: "quote_failed", detail: e?.shortMessage || e?.message || "failed" }, { status: 500 });
  }
}
