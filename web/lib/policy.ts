// Read-only policy engine: decide whether the agent may spend, before it signs.
// No private keys, no transactions. This is the "quote before every spend" half
// of the runtime; lib/chain.ts does the signing half.
import { formatUnits } from "viem";
import { potAbi } from "./abi";
import { publicClient, POT, MEMBER, VENDOR, PAYEE } from "./chain";
import { TASKS, type Action, type TaskDef } from "./plan";

export type Check = {
  name: string;
  ok: boolean;
  detail: string;
  error: string;
  contractError: boolean;
};

export type Quote = {
  action: Action;
  label: string;
  amountAtomic: string;
  amount: string;
  asset: "cNGN";
  chainId: number;
  to: string;
  toLabel: string;
  memo: string;
  balance: string;
  remainingBefore: string;
  remainingAfter: string;
  paydayRemainingBefore: string;
  paydayRemainingAfter: string;
  checks: Check[];
};

export type Verdict = {
  allow: boolean;
  reason: string | null;
  signer: string | null;
  agentMatchesPot: boolean | null;
  quote: Quote;
  tag: string;
  quotedAt: string;
};

function label(addr: string) {
  const a = addr.toLowerCase();
  if (a === VENDOR.toLowerCase()) return "Domain & tools";
  if (a === PAYEE.toLowerCase()) return "Contractor";
  if (a === MEMBER.toLowerCase()) return "Sam";
  return `${addr.slice(0, 6)}…${addr.slice(-4)}`;
}

// Contract order: agent, card active, vendor allowlisted, cap, then the ERC20 move.
// The first failure is reported; nothing is signed.
export async function evaluatePlan(action: Action, opts: { signer?: string | null } = {}): Promise<Verdict> {
  const t: TaskDef = TASKS[action];
  const to = t.toKey === "payee" ? PAYEE : VENDOR;

  const [agent, balance, cardRaw, remaining, vendorOk, paydayCap, paydaySpent, payeeOk] = await Promise.all([
    publicClient.readContract({ address: POT, abi: potAbi, functionName: "agent" }),
    publicClient.readContract({ address: POT, abi: potAbi, functionName: "balance" }),
    publicClient.readContract({ address: POT, abi: potAbi, functionName: "cards", args: [MEMBER] }),
    publicClient.readContract({ address: POT, abi: potAbi, functionName: "remaining", args: [MEMBER] }),
    publicClient.readContract({ address: POT, abi: potAbi, functionName: "allowed", args: [MEMBER, VENDOR] }),
    publicClient.readContract({ address: POT, abi: potAbi, functionName: "paydayCap" }),
    publicClient.readContract({ address: POT, abi: potAbi, functionName: "paydaySpent" }),
    publicClient.readContract({ address: POT, abi: potAbi, functionName: "payees", args: [PAYEE] }),
  ]);

  const card = cardRaw as unknown as readonly [bigint, bigint, number, boolean];
  const active = Boolean(card[3]);
  const paydayLeft = BigInt(paydayCap) - BigInt(paydaySpent);
  const signer = opts.signer ? opts.signer.toLowerCase() : null;
  const agentMatchesPot = signer ? signer === agent.toLowerCase() : null;

  const checks: Check[] = [];
  const push = (name: string, ok: boolean, detail: string, error: string, contractError = true) =>
    checks.push({ name, ok, detail, error, contractError });

  push("agent", agentMatchesPot !== false, `signer ${signer ?? "(unauthenticated)"} vs pot agent ${agent}`, "NotAgent", true);
  push("card_active", active, `card ${active ? "active" : "inactive"}`, "CardInactive", false);
  push("vendor_allowed", Boolean(vendorOk), `vendor ${label(VENDOR)} ${vendorOk ? "allowlisted" : "not allowlisted"}`, "VendorNotAllowed", true);
  push("card_cap", BigInt(remaining) >= t.amount, `remaining ${formatUnits(BigInt(remaining), 6)} >= ${formatUnits(t.amount, 6)}`, "OverCap", true);
  push("pot_balance", BigInt(balance) >= t.amount, `balance ${formatUnits(BigInt(balance), 6)} >= ${formatUnits(t.amount, 6)}`, "InsufficientBalance", false);

  if (t.kind === "pay") {
    push("payee_allowed", Boolean(payeeOk), `payee ${label(PAYEE)} ${payeeOk ? "allowlisted" : "not allowlisted"}`, "PayeeNotAllowed", true);
    push("payday_cap", paydayLeft >= t.amount, `payday left ${formatUnits(paydayLeft, 6)} >= ${formatUnits(t.amount, 6)}`, "OverCap", true);
  }

  const failed = checks.find((c) => !c.ok);
  const allow = !failed;
  const four = (n: bigint) => formatUnits(n, 6);

  const quote: Quote = {
    action,
    label: t.label,
    amountAtomic: t.amount.toString(),
    amount: four(t.amount),
    asset: "cNGN",
    chainId: 42220,
    to,
    toLabel: label(to),
    memo: t.memo,
    balance: four(BigInt(balance)),
    remainingBefore: four(BigInt(remaining)),
    remainingAfter: four(BigInt(remaining) > t.amount ? BigInt(remaining) - t.amount : 0n),
    paydayRemainingBefore: four(paydayLeft),
    paydayRemainingAfter: four(paydayLeft > t.amount ? paydayLeft - t.amount : 0n),
    checks,
  };

  return {
    allow,
    reason: failed ? failed.error : null,
    signer,
    agentMatchesPot,
    quote,
    tag: process.env.ATTRIBUTION_TAG || "celo_ea3016c702c6",
    quotedAt: new Date().toISOString(),
  };
}
