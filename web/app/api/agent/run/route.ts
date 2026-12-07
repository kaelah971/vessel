import { NextResponse } from "next/server";
import { verifySelfRequest } from "@/lib/self";
import { evaluatePlan } from "@/lib/policy";
import { parseTask, SUPPORTED } from "@/lib/plan";
import { executePlan, requestPlan } from "@/lib/chain";
import { dropCache } from "@/lib/cache";
export const dynamic = "force-dynamic";
export const runtime = "nodejs";

// The agent loop, in one call: parse the task, quote it against the chain,
// then either pay or file an approval request. Execution is opt-in so a judge
// can poke the runtime without moving the demo's balance.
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

    const execute = body.execute === true;
    const verdict = await evaluatePlan(task.action, { signer: result.agentAddress ?? null });
    const self = { agentId: result.agentId?.toString(), address: result.agentAddress, agentKey: result.agentKey };
    const decision = { allow: verdict.allow, reason: verdict.reason };

    if (!execute) {
      return NextResponse.json({
        ok: true,
        executed: false,
        refused: !verdict.allow,
        decision,
        quote: verdict.quote,
        checks: verdict.quote.checks,
        self,
        supported: SUPPORTED,
        receipt: null,
        request: null,
        next: verdict.allow
          ? "Send { task, execute: true } to pay."
          : "Send { task, execute: true } to create the owner approval request.",
      });
    }

    if (!verdict.allow) {
      const request = await requestPlan(task.action);
      dropCache();
      return NextResponse.json({
        ok: false,
        executed: false,
        refused: true,
        decision,
        quote: verdict.quote,
        checks: verdict.quote.checks,
        self,
        receipt: null,
        request,
        next: "The chain refused the spend. The owner approves the request, then the agent retries.",
      });
    }

    const receipt = await executePlan(task.action);
    dropCache();
    return NextResponse.json({
      ok: receipt.ok,
      executed: true,
      refused: false,
      decision,
      quote: verdict.quote,
      checks: verdict.quote.checks,
      self,
      receipt,
      request: null,
      next: receipt.ok ? "Paid inside the card. Receipt is onchain and tagged." : "Execution reverted after the quote; nothing else moved.",
    });
  } catch (e: any) {
    return NextResponse.json({ error: "run_failed", detail: e?.shortMessage || e?.message || "failed" }, { status: 500 });
  }
}
