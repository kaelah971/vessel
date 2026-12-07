import { NextRequest, NextResponse } from "next/server";
import { getAddress, isAddress } from "viem";
import { sessionAddress } from "@/lib/auth";
import { getPolicy, spend } from "@/lib/chain";
import { dropCache } from "@/lib/cache";
import { MERIDIAN_VAULT } from "@/lib/constants";
import { spendChallenge, verifySeatAuth } from "@/lib/seat-auth";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const { action, vault, auth } = await req.json();
    if (action !== "domain" && action !== "design") return NextResponse.json({ error: "bad action" }, { status: 400 });
    if (vault && !isAddress(vault)) return NextResponse.json({ error: "bad vault" }, { status: 400 });
    const address = vault ? getAddress(vault) : undefined;

    // The demo Vessel and Meridian Studio stay open for the judge walkthrough.
    // Any other workspace requires the seat wallet assigned to the spender.
    if (address && address.toLowerCase() !== MERIDIAN_VAULT.toLowerCase()) {
      const policy = await getPolicy(address);
      if (!policy.member) {
        return NextResponse.json({ error: "this workspace has no card policy" }, { status: 400 });
      }
      const session = sessionAddress(req);
      const sessionOk = Boolean(session && session.toLowerCase() === policy.member.toLowerCase());
      if (!sessionOk) {
        const nonce = Number(auth?.nonce);
        const message = spendChallenge(address, action, nonce);
        if (!(await verifySeatAuth(auth, policy.member, message))) {
          return NextResponse.json({ error: "sign in as the spender wallet for this workspace" }, { status: 401 });
        }
      }
    }

    const result = await spend(action, address);
    dropCache();
    return NextResponse.json(result);
  } catch (e: any) {
    return NextResponse.json({ error: e?.shortMessage || e?.message || "failed" }, { status: 500 });
  }
}
