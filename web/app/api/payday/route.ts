import { NextResponse } from "next/server";
import { getAddress, isAddress, zeroAddress } from "viem";
import { potAbi, vesselRolesAbi } from "@/lib/abi";
import { publicClient, runPayday } from "@/lib/chain";
import { dropCache } from "@/lib/cache";
import { MERIDIAN_VAULT, VESSEL_ROLES } from "@/lib/constants";
import { paydayChallenge, verifySeatAuth } from "@/lib/seat-auth";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const vault = body?.vault;
    if (vault && !isAddress(vault)) return NextResponse.json({ error: "bad vault" }, { status: 400 });
    const address = vault ? getAddress(vault) : undefined;

    // Demo + Meridian are open; an owner's own workspace needs the owner wallet
    // to sign the payday intent before the agent broadcasts it.
    if (address && address.toLowerCase() !== MERIDIAN_VAULT.toLowerCase()) {
      const [owner, finance] = (await Promise.all([
        publicClient.readContract({ address, abi: potAbi, functionName: "owner" }),
        publicClient.readContract({
          address: VESSEL_ROLES,
          abi: vesselRolesAbi,
          functionName: "financeOf",
          args: [address],
        }),
      ])) as [`0x${string}`, `0x${string}`];
      const expected = finance && finance.toLowerCase() !== zeroAddress ? finance : owner;
      const nonce = Number(body?.auth?.nonce);
      if (!(await verifySeatAuth(body?.auth, expected, paydayChallenge(address, nonce)))) {
        return NextResponse.json({ error: "connect the finance or owner wallet to run payday" }, { status: 401 });
      }
    }

    const result = await runPayday(address);
    dropCache();
    return NextResponse.json(result);
  } catch (e: any) {
    return NextResponse.json({ error: e?.shortMessage || e?.message || "failed" }, { status: 500 });
  }
}
