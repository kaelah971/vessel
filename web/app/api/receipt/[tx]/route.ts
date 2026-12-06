import { NextResponse } from "next/server";
import { publicClient } from "@/lib/chain";
import { TAG, readTag } from "@/lib/tag";
import { explainCall, inputBytes } from "@/lib/explain";
export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const HASH = /^0x[0-9a-fA-F]{64}$/;

export async function GET(_req: Request, ctx: { params: Promise<{ tx: string }> }) {
  const { tx } = await ctx.params;
  if (!HASH.test(tx)) return NextResponse.json({ error: "bad_tx_hash" }, { status: 400 });
  try {
    const [transaction, receipt] = await Promise.all([
      publicClient.getTransaction({ hash: tx as `0x${string}` }),
      publicClient.getTransactionReceipt({ hash: tx as `0x${string}` }).catch(() => null),
    ]);
    const tag = readTag(transaction.input);
    return NextResponse.json({
      ok: true,
      tx: {
        hash: transaction.hash,
        from: transaction.from,
        to: transaction.to,
        value: transaction.value.toString(),
        blockNumber: receipt ? Number(receipt.blockNumber) : null,
        status: receipt?.status ?? "pending",
        gasUsed: receipt ? receipt.gasUsed.toString() : null,
      },
      tag: {
        expected: TAG,
        present: Boolean(tag),
        codes: tag?.codes ?? [],
        valid: Boolean(tag?.codes?.includes(TAG)),
        inputBytes: inputBytes(transaction.input),
      },
      call: explainCall(transaction.input),
      explorer: `https://celoscan.io/tx/${transaction.hash}`,
    });
  } catch (e: any) {
    if (/not be found|could not be found|unknown transaction/i.test(e?.message || "")) {
      return NextResponse.json({ error: "tx_not_found", hash: tx }, { status: 404 });
    }
    return NextResponse.json({ error: e?.shortMessage || e?.message || "failed" }, { status: 500 });
  }
}
