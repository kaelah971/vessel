import { NextResponse } from "next/server";
import { publicClient } from "@/lib/chain";
import { potAbi } from "@/lib/abi";
import { POT } from "@/lib/chain";
import { TAG, readTag } from "@/lib/tag";
import { inputBytes } from "@/lib/explain";
export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const HASH = /^0x[0-9a-fA-F]{64}$/;

// Proof endpoint: paste any Vessel tx and see whether it carries the
// ERC-8021 attribution tag, who signed it, and whether it is a Pot call.
export async function GET(_req: Request, ctx: { params: Promise<{ tx: string }> }) {
  const { tx } = await ctx.params;
  if (!HASH.test(tx)) return NextResponse.json({ error: "bad_tx_hash" }, { status: 400 });
  try {
    const [transaction, receipt, agent] = await Promise.all([
      publicClient.getTransaction({ hash: tx as `0x${string}` }),
      publicClient.getTransactionReceipt({ hash: tx as `0x${string}` }).catch(() => null),
      publicClient.readContract({ address: POT, abi: potAbi, functionName: "agent" }).catch(() => null),
    ]);
    const tag = readTag(transaction.input);
    const codes = tag?.codes ?? [];
    const valid = codes.includes(TAG);
    return NextResponse.json({
      ok: true,
      hash: transaction.hash,
      from: transaction.from,
      to: transaction.to,
      value: transaction.value.toString(),
      blockNumber: receipt ? Number(receipt.blockNumber) : null,
      status: receipt?.status ?? "pending",
      inputBytes: inputBytes(transaction.input),
      tag: {
        expected: TAG,
        present: Boolean(tag),
        codes,
        valid,
      },
      signer: {
        from: transaction.from,
        isVesselAgent: agent ? transaction.from.toLowerCase() === agent.toLowerCase() : null,
        potAgent: agent,
      },
      note: valid
        ? "Attribution tag present and matching."
        : "No ERC-8021 suffix in this calldata. Expected for facilitator- or relay-broadcast transactions; every tx signed directly by the Vessel agent carries the tag.",
      explorer: `https://celoscan.io/tx/${transaction.hash}`,
    });
  } catch (e: any) {
    if (/not be found|could not be found|unknown transaction/i.test(e?.message || "")) {
      return NextResponse.json({ error: "tx_not_found", hash: tx }, { status: 404 });
    }
    return NextResponse.json({ error: e?.shortMessage || e?.message || "failed" }, { status: 500 });
  }
}
