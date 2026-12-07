// One ledger across every rail the Vessel touched.
// Pot events are read live from Celo; external settlements are immutable facts
// with a tx hash, so they are asserted here and verified on demand.
import { POT, getActivity, publicClient } from "./chain";
import { TAG, readTag } from "./tag";

export type LedgerRow = {
  id: string;
  rail: string;
  kind: "payment" | "approval" | "payout" | "funding" | "settlement" | "session" | "conversion" | "refusal";
  title: string;
  detail: string;
  amount: string | null;
  asset: string | null;
  from: string | null;
  to: string | null;
  txHash: string | null;
  blockNumber: number | null;
  tagged: boolean | null;
  tagCodes: string[] | null;
  proof: string | null;
  note?: string;
};

const ALTANA = "0x5AEADD9Da2Ba4cee68bB489036FFB6851D09A22d";
const PAY_TO = "0x5df8aE2B963165b735B18Ca86B1ea448d2AA032C";
const VENDOR = "0x46e907cf4695797F3e41300Aa9505F797D5Ce962";

// Facts already recorded in deployments/*.json. Block numbers pin them into
// the same ordering as Pot events.
const EXTERNAL: LedgerRow[] = [
  {
    id: "x402:202612051953gkbra8yvbukv",
    rail: "x402 · AbaPay",
    kind: "settlement",
    title: "Airtel 50 NGN bill settled",
    detail: "request 202612051953gkbra8yvbukv",
    amount: "0.03763",
    asset: "USDT",
    from: ALTANA,
    to: PAY_TO,
    txHash: "0xfecfee0debec359e3e84e189a0d898c3d732257490e39c0ecff510bdea99fd5f",
    blockNumber: 84596066,
    tagged: false,
    tagCodes: null,
    proof: "/api/proof/0xfecfee0debec359e3e84e189a0d898c3d732257490e39c0ecff510bdea99fd5f",
    note: "Broadcast by the x402 facilitator, so no ERC-8021 suffix rides on it.",
  },
  {
    id: "altana:execute:0xe928",
    rail: "Altana session",
    kind: "session",
    title: "Session B execute · 10 cNGN",
    detail: "spend_limit 250 cNGN; this one inside it",
    amount: "10",
    asset: "cNGN",
    from: "0x53187eab26dAD0e82598D4f7ac9c349665fB2FaA",
    to: VENDOR,
    txHash: "0xe92865784a2af177a01409ff4fccbd08e77ee633e15c5ae82e6f87f2c27200e9",
    blockNumber: 84595209,
    tagged: true,
    tagCodes: [TAG],
    proof: "/api/proof/0xe92865784a2af177a01409ff4fccbd08e77ee633e15c5ae82e6f87f2c27200e9",
    note: "Relay-submitted; the inner execute call carries the tag.",
  },
  {
    id: "altana:grant:0x7891",
    rail: "Altana session",
    kind: "session",
    title: "Session B key granted",
    detail: "cap 250 cNGN · expiry 2026-12-12",
    amount: null,
    asset: null,
    from: "0xde3136c489b3371de8180d4c94c0238150e2c5b4",
    to: "0xaf140d0416a994aebb3fa6212b16ce6700f09751",
    txHash: "0x789107eb742a0adc47aa6482b87ee4b1fd0f9f56ec9b29b51bc43f3eb2d35089",
    blockNumber: 84595186,
    tagged: false,
    tagCodes: null,
    proof: "/api/proof/0x789107eb742a0adc47aa6482b87ee4b1fd0f9f56ec9b29b51bc43f3eb2d35089",
    note: "Relay-submitted grant; the account rejects tagged calldata.",
  },
  {
    id: "textile:refusal:202612051841",
    rail: "Textile corridor",
    kind: "refusal",
    title: "cNGN → USDT below minimum",
    detail: "1,137.299671 liquid vs 1,452.7 required",
    amount: null,
    asset: "cNGN",
    from: null,
    to: null,
    txHash: null,
    blockNumber: 84595150,
    tagged: null,
    tagCodes: null,
    proof: null,
    note: "Quote refused; nothing moved and the Vessel's 60 cNGN was untouched.",
  },
  {
    id: "textile:swap:0xbde9",
    rail: "Textile corridor",
    kind: "conversion",
    title: "1 USDT → 1,452.555189 cNGN",
    detail: "the conversion that funded the vendor",
    amount: "1452.555189",
    asset: "cNGN",
    from: "0x9EBDEB2b8A0D1cD3aBFcA49D78FFA281DE02Aaf6",
    to: "0xa9aa0a64769cbed4d3b1ceb4df01cde915c235b3",
    txHash: "0xbde9d782676ce0a68005f85f9001c0d8bca599d873c0b98c3ab0d1a25216739c",
    blockNumber: 84521251,
    tagged: false,
    tagCodes: null,
    proof: "/api/proof/0xbde9d782676ce0a68005f85f9001c0d8bca599d873c0b98c3ab0d1a25216739c",
    note: "Signed before the tag existed; kept as the corridor's onchain proof.",
  },
];

const cache = new Map<string, { at: number; rows: LedgerRow[]; checked: number }>();
const TTL_MS = 30_000;

async function mapLimit<T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let cursor = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (cursor < items.length) {
      const i = cursor++;
      out[i] = await fn(items[i]);
    }
  });
  await Promise.all(workers);
  return out;
}

export async function getLedger(vault: `0x${string}` = POT) {
  const now = Date.now();
  const key = vault.toLowerCase();
  const hit = cache.get(key);
  if (hit && now - hit.at < TTL_MS) {
    return { cache: "hit", ttlMs: TTL_MS, ...summarize(hit.rows, hit.checked, vault) };
  }

  const custom = key !== POT.toLowerCase();
  const activity = await getActivity(vault);
  const pot: LedgerRow[] = activity.map((a) => ({
    id: a.id,
    rail: "Vessel",
    kind: a.kind,
    title: a.title,
    detail: a.detail,
    amount: a.amount ?? null,
    asset: "cNGN",
    from: null,
    to: a.to ?? null,
    txHash: a.txHash,
    blockNumber: Number(a.blockNumber) || null,
    tagged: null,
    tagCodes: null,
    proof: `/api/proof/${a.txHash}`,
  }));

  // External rails belong to the original demo Vessel. A workspace the user
  // just deployed has only its own onchain rows.
  const rows = (custom ? pot : [...pot, ...EXTERNAL])
    .sort((a, b) => (b.blockNumber ?? 0) - (a.blockNumber ?? 0))
    .slice(0, 28);

  // Verify tags for the rows we return, bounded so the endpoint stays quick.
  const withTx = rows.filter((r) => r.txHash).slice(0, 24);
  await mapLimit(withTx, 6, async (row) => {
    try {
      const tx = await publicClient.getTransaction({ hash: row.txHash as `0x${string}` });
      const tag = readTag(tx.input);
      row.tagCodes = tag?.codes ?? [];
      row.tagged = Boolean(tag?.codes?.includes(TAG));
    } catch {
      row.tagged = null;
      row.tagCodes = null;
    }
  });

  cache.set(key, { at: now, rows, checked: withTx.length });
  return { cache: "miss", ttlMs: TTL_MS, ...summarize(rows, withTx.length, vault) };
}

function summarize(rows: LedgerRow[], checked: number, vault: `0x${string}` = POT) {
  return {
    ok: true,
    pot: vault,
    tag: TAG,
    counts: {
      rows: rows.length,
      tagged: rows.filter((r) => r.tagged === true).length,
      untagged: rows.filter((r) => r.tagged === false).length,
      unverified: rows.filter((r) => r.tagged === null && r.txHash).length,
      refusals: rows.filter((r) => r.kind === "refusal").length,
      checked,
    },
    rows,
  };
}
