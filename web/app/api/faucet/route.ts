import { NextResponse } from "next/server";
import { createPublicClient, createWalletClient, http, encodeFunctionData, getAddress, isAddress, parseUnits } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { celo } from "viem/chains";
import { erc20Abi, potAbi } from "@/lib/abi";
import { getActivity, getPolicy } from "@/lib/chain";
import { dropCache } from "@/lib/cache";
import { TAG, readTag, withTag } from "@/lib/tag";
import { CNGN } from "@/lib/constants";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const RPC = process.env.CELO_RPC || "https://forno.celo.org";
const AMOUNT = parseUnits("20", 6);

export async function POST(req: Request) {
  try {
    const vendorKey = process.env.VENDOR_PRIVATE_KEY;
    const agentKey = process.env.AGENT_PRIVATE_KEY;
    if (!vendorKey || !agentKey) {
      return NextResponse.json({ error: "demo credit is not configured" }, { status: 503 });
    }

    const { vault: raw } = await req.json();
    if (!raw || !isAddress(raw)) return NextResponse.json({ error: "bad vault" }, { status: 400 });
    const vault = getAddress(raw);

    const vendor = privateKeyToAccount((vendorKey.startsWith("0x") ? vendorKey : `0x${vendorKey}`) as `0x${string}`);
    const agent = privateKeyToAccount((agentKey.startsWith("0x") ? agentKey : `0x${agentKey}`) as `0x${string}`);
    const publicClient = createPublicClient({ chain: celo, transport: http(RPC) });
    const wallet = createWalletClient({ account: vendor, chain: celo, transport: http(RPC) });

    const [code, balance, vaultAgent, policy, activity] = await Promise.all([
      publicClient.getCode({ address: vault }),
      publicClient.readContract({ address: vault, abi: potAbi, functionName: "balance" }),
      publicClient.readContract({ address: vault, abi: potAbi, functionName: "agent" }),
      getPolicy(vault),
      getActivity(vault),
    ]);

    if (!code || code === "0x") return NextResponse.json({ error: "not a Vessel" }, { status: 404 });
    if ((vaultAgent as string).toLowerCase() !== agent.address.toLowerCase()) {
      return NextResponse.json({ error: "this Vessel is not governed by the app" }, { status: 400 });
    }
    if (balance > 0n) {
      return NextResponse.json({ error: "this workspace already has a balance" }, { status: 409 });
    }
    if (activity.some((item) => item.kind === "funding")) {
      return NextResponse.json({ error: "demo credit was already used for this workspace" }, { status: 409 });
    }
    if (!policy.member) {
      return NextResponse.json({ error: "set the card policy first" }, { status: 400 });
    }

    const vendorBalance = await publicClient.readContract({
      address: CNGN,
      abi: erc20Abi,
      functionName: "balanceOf",
      args: [vendor.address],
    });
    if (vendorBalance < AMOUNT) {
      return NextResponse.json({ error: "demo treasury is empty" }, { status: 503 });
    }

    async function send(to: `0x${string}`, data: `0x${string}`) {
      const tagged = withTag(data);
      if (!readTag(tagged)?.codes?.includes(TAG)) throw new Error("tag missing");
      const gas = (await publicClient.estimateGas({ account: vendor.address, to, data: tagged })) * 5n / 4n;
      const hash = await wallet.sendTransaction({ to, data: tagged, gas });
      const receipt = await publicClient.waitForTransactionReceipt({ hash });
      if (receipt.status !== "success") throw new Error(`transaction reverted: ${hash}`);
      const tx = await publicClient.getTransaction({ hash });
      if (!readTag(tx.input)?.codes?.includes(TAG)) throw new Error("mined tag missing");
      return hash;
    }

    const approve = await send(
      CNGN,
      encodeFunctionData({ abi: erc20Abi, functionName: "approve", args: [vault, AMOUNT] }),
    );
    const deposit = await send(
      vault,
      encodeFunctionData({ abi: potAbi, functionName: "deposit", args: [AMOUNT] }),
    );
    dropCache();

    return NextResponse.json({ ok: true, amount: "20", approve, deposit });
  } catch (e: any) {
    return NextResponse.json({ error: e?.shortMessage || e?.message || "failed" }, { status: 500 });
  }
}
