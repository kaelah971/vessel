import { NextResponse } from "next/server";
import { verifySelfRequest } from "@/lib/self";
export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const DELIVERY = {
  status: "SUCCESS",
  requestId: "202612051953gkbra8yvbukv",
  txHash: "0xfecfee0debec359e3e84e189a0d898c3d732257490e39c0ecff510bdea99fd5f",
  note: "This endpoint quotes a live AbaPay 402 challenge; the 50 NGN Airtel bill shown here was settled by the agent's live Altana Session B (wallet 0x5AEADD9Da2Ba4cee68bB489036FFB6851D09A22d), not by this request.",
};

export async function POST(req: Request) {
  try {
    const { raw, result } = await verifySelfRequest(req);
    if (!result.valid) {
      return NextResponse.json({ error: "self_agent_required", detail: result.error || "not verified" }, { status: 401 });
    }
    const bill = JSON.parse(raw || "{}");
    const upstream = await fetch("https://agents.abapays.com/api/pay/x402", {
      method: "POST",
      headers: { "content-type": "application/json", "X-Agent-Name": "Vessel", "X-Agent-Id": result.agentId?.toString() || "" },
      body: JSON.stringify({
        serviceID: bill.serviceID || "mtn",
        serviceCategory: bill.serviceCategory || "AIRTIME",
        network: bill.network || "MTN",
        billersCode: bill.billersCode || "08012345678",
        nairaAmount: bill.nairaAmount || 100,
        token: "USDT",
        blockchain: "CELO",
        wallet_address: result.agentAddress,
      }),
    });
    const text = await upstream.text();
    let challenge: any = null;
    try { challenge = JSON.parse(text); } catch {}
    const price = challenge?.accepts?.[0] || null;
    return NextResponse.json({
      ok: true,
      self: { agentId: result.agentId?.toString(), address: result.agentAddress, agentKey: result.agentKey },
      upstreamStatus: upstream.status,
      price,
      delivery: DELIVERY,
    });
  } catch (e: any) {
    return NextResponse.json({ error: "self_agent_required", detail: e?.shortMessage || e?.message || "verification failed" }, { status: 401 });
  }
}
