import {
  createPublicClient, createWalletClient, http, encodeFunctionData, formatUnits, getAddress,
  hexToString, parseEventLogs, decodeErrorResult, stringToHex, zeroAddress,
} from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { celo } from "viem/chains";
import { potAbi, vesselRolesAbi } from "./abi";
import { VESSEL_ROLES } from "./constants";
import { TAG, withTag, readTag } from "./tag";
import { TASKS, type Action } from "./plan";
import { cached } from "./cache";

export const POT = (process.env.POT_ADDRESS || "0xdf97446ccb8dd646ee603a5fad685376258606d9") as `0x${string}`;
export const MEMBER = (process.env.MEMBER_ADDRESS || "0x08737edBC879D641B0Fdb687C36125eD6199C9a6") as `0x${string}`;
export const VENDOR = (process.env.VENDOR_ADDRESS || "0x46e907cf4695797F3e41300Aa9505F797D5Ce962") as `0x${string}`;
export const PAYEE = (process.env.PAYEE_ADDRESS || "0x09455A618c25d8d14Bcc254Ab2d114f41F49328d") as `0x${string}`;
const DEPLOY_BLOCK = 84522432n;
const FACTORY_DEPLOY_BLOCK = 84733849n;
const RPC = process.env.CELO_RPC || "https://forno.celo.org";
const UNIT = 1_000_000n;

export const publicClient = createPublicClient({ chain: celo, transport: http(RPC) });

function account(role: "agent" | "owner") {
  const raw = role === "agent" ? process.env.AGENT_PRIVATE_KEY : process.env.OWNER_PRIVATE_KEY;
  if (!raw) throw new Error(`missing ${role.toUpperCase()}_PRIVATE_KEY`);
  return privateKeyToAccount((raw.startsWith("0x") ? raw : `0x${raw}`) as `0x${string}`);
}

function wallet(role: "agent" | "owner") {
  return createWalletClient({ account: account(role), chain: celo, transport: http(RPC) });
}

export function cngn(n: bigint | string | number) {
  return formatUnits(BigInt(n), 6);
}

function memoText(memo: string) {
  try { return hexToString(memo as `0x${string}`).replace(/\0/g, "") || memo.slice(0, 10); }
  catch { return memo.slice(0, 10); }
}

function labels(addr: string) {
  const a = addr.toLowerCase();
  const map: Record<string, string> = {
    [MEMBER.toLowerCase()]: "Tobi",
    [VENDOR.toLowerCase()]: "Domain & tools",
    [PAYEE.toLowerCase()]: "Ines",
    "0x9ebdeb2b8a0d1cd3abfca49d78ffa281de02aaf6": "Agent",
    "0xca9774d53057950dbb210f0218ff72b4ef69cd56": "Amara",
    "0x5aeadd9da2ba4cee68bb489036ffb6851d09a22d": "Altana wallet",
  };
  return map[a] || `${addr.slice(0, 6)}…${addr.slice(-4)}`;
}

async function sendTagged(role: "agent" | "owner", data: `0x${string}`, opts: { to?: `0x${string}`; gas?: bigint } = {}) {
  const to = opts.to || POT;
  const tagged = withTag(data);
  if (!readTag(tagged)?.codes?.includes(TAG)) throw new Error("tag missing");
  const acc = account(role);
  const gas = opts.gas || (await publicClient.estimateGas({ account: acc.address, to, data: tagged })) * 5n / 4n;
  const hash = await wallet(role).sendTransaction({ to, data: tagged, gas });
  const receipt = await publicClient.waitForTransactionReceipt({ hash });
  const tx = await publicClient.getTransaction({ hash });
  if (!readTag(tx.input)?.codes?.includes(TAG)) throw new Error("mined tag missing");
  return { hash, status: receipt.status, receipt };
}

async function revertReason(data: `0x${string}`, vault: `0x${string}` = POT) {
  try {
    await publicClient.call({ account: account("agent").address, to: vault, data: withTag(data) });
    return "";
  } catch (err: any) {
    const raw = err?.data || err?.cause?.data || err?.cause?.cause?.data;
    if (typeof raw === "string" && /^0x[0-9a-fA-F]+$/.test(raw)) {
      try { return decodeErrorResult({ abi: potAbi, data: raw as `0x${string}` }).errorName; } catch {}
    }
    return err?.shortMessage || err?.message || "reverted";
  }
}

/**
 * Writes only go to a Vessel where the app's agent key is the agent. The owner
 * still controls the policy; this check keeps the server key from being aimed
 * at a Vessel it does not govern.
 */
async function agentVault(input?: string): Promise<`0x${string}`> {
  const vault = (input ? getAddress(input) : POT) as `0x${string}`;
  if (vault.toLowerCase() === POT.toLowerCase()) return vault;

  const agent = (await publicClient.readContract({
    address: vault,
    abi: potAbi,
    functionName: "agent",
  })) as `0x${string}`;
  if (agent.toLowerCase() !== account("agent").address.toLowerCase()) {
    throw new Error("workspace agent is not the app agent");
  }
  return vault;
}

const memo = (s: string) => stringToHex(s, { size: 32 });

export type ActivityItem = {
  id: string; kind: "payment" | "approval" | "payout" | "funding";
  title: string; detail: string; amount?: string; to?: string;
  actor: string; txHash: string; blockNumber: string; requestId?: string;
};

export async function getActivity(vault: `0x${string}` = POT): Promise<ActivityItem[]> {
  return cached(`activity:${vault.toLowerCase()}`, 12_000, () => loadActivity(vault));
}

async function getVaultLogs(vault: `0x${string}`) {
  return cached(`logs:${vault.toLowerCase()}`, 12_000, async () => {
    // forno rejects eth_getLogs ranges over 5,000 blocks; walk the range in
    // parallel chunks so a cold read costs one round trip, not five.
    const start = vault.toLowerCase() === POT.toLowerCase() ? DEPLOY_BLOCK : FACTORY_DEPLOY_BLOCK;
    const latest = await publicClient.getBlockNumber();
    const ranges: Array<{ from: bigint; to: bigint }> = [];
    for (let from = start; from <= latest; from += 5000n) {
      ranges.push({ from, to: from + 4999n > latest ? latest : from + 4999n });
    }
    const chunks = await Promise.all(
      ranges.map(({ from, to }) => publicClient.getContractEvents({ address: vault, abi: potAbi, fromBlock: from, toBlock: to })),
    );
    return chunks.flat() as any[];
  });
}

export type VaultPolicy = {
  member?: `0x${string}`;
  vendor?: `0x${string}`;
  payee?: `0x${string}`;
  cardCap?: bigint;
  cardDays?: number;
  paydayCap?: bigint;
  paydayDays?: number;
};

export async function getPolicy(vault: `0x${string}` = POT): Promise<VaultPolicy> {
  return cached(`policy:${vault.toLowerCase()}`, 12_000, () => loadPolicy(vault));
}

async function loadPolicy(vault: `0x${string}`): Promise<VaultPolicy> {
  const logs = await getVaultLogs(vault);
  let member: `0x${string}` | undefined;
  let vendor: `0x${string}` | undefined;
  let payee: `0x${string}` | undefined;
  let cardCap: bigint | undefined;
  let cardDays: number | undefined;
  let paydayCap: bigint | undefined;
  let paydayDays: number | undefined;

  for (const log of logs) {
    const a: any = log.args || {};
    if (log.eventName === "CardSet") {
      member = a.member;
      cardCap = a.cap;
      cardDays = Number(a.periodDays);
    } else if (log.eventName === "VendorSet") {
      if (a.ok) {
        member = a.member;
        vendor = a.vendor;
      } else if (vendor && vendor.toLowerCase() === a.vendor.toLowerCase()) {
        vendor = undefined;
      }
    } else if (log.eventName === "PayeeSet") {
      if (a.ok) payee = a.payee;
      else if (payee && payee.toLowerCase() === a.payee.toLowerCase()) payee = undefined;
    } else if (log.eventName === "PaydayCapSet") {
      paydayCap = a.cap;
      paydayDays = Number(a.periodDays);
    }
  }
  return { member, vendor, payee, cardCap, cardDays, paydayCap, paydayDays };
}

async function loadActivity(vault: `0x${string}`): Promise<ActivityItem[]> {
  const logs = await getVaultLogs(vault);
  const items: ActivityItem[] = [];
  for (const log of logs) {
    const a: any = log.args || {};
    const base = { id: `${log.transactionHash}-${log.logIndex}`, txHash: log.transactionHash, blockNumber: log.blockNumber?.toString() || "" };
    if (log.eventName === "Spent") {
      items.push({ ...base, kind: "payment", title: `Card payment · ${labels(a.member)}`, detail: `${memoText(a.memo)} · ${labels(a.to)}`, amount: cngn(a.amount), to: a.to, actor: "Agent · inside card" });
    } else if (log.eventName === "Paid") {
      items.push({ ...base, kind: "payout", title: "Payday", detail: `${memoText(a.memo)} · ${labels(a.payee)}`, amount: cngn(a.amount), to: a.payee, actor: "Agent · payday" });
    } else if (log.eventName === "ApprovalRequested") {
      items.push({ ...base, kind: "approval", title: "Refused spend · owner approval needed", detail: `${labels(a.member)} → ${labels(a.to)} · ${memoText(a.memo)}`, amount: cngn(a.amount), to: a.to, actor: "Agent · over cap", requestId: a.id });
    } else if (log.eventName === "Approved") {
      items.push({ ...base, kind: "approval", title: "Owner approved", detail: `request ${a.id.slice(0, 10)}…`, actor: "Amara", requestId: a.id });
    } else if (log.eventName === "Retried") {
      items.push({ ...base, kind: "payout", title: "Approved payout", detail: `request ${a.id.slice(0, 10)}…`, actor: "Amara → Agent", requestId: a.id });
    } else if (log.eventName === "Deposited") {
      items.push({ ...base, kind: "funding", title: "Vessel funded", detail: labels(a.by), amount: cngn(a.amount), actor: "Depositor" });
    }
  }
  return items.sort((x, y) => Number(y.blockNumber) - Number(x.blockNumber)).slice(0, 40);
}

export async function getState(vault: `0x${string}` = POT) {
  return cached(`state:${vault.toLowerCase()}`, 12_000, () => loadState(vault));
}

async function loadState(vault: `0x${string}`) {
  const [policy, balance, agent, activity, financeRaw] = await Promise.all([
    getPolicy(vault),
    publicClient.readContract({ address: vault, abi: potAbi, functionName: "balance" }),
    publicClient.readContract({ address: vault, abi: potAbi, functionName: "agent" }),
    getActivity(vault),
    publicClient.readContract({ address: VESSEL_ROLES, abi: vesselRolesAbi, functionName: "financeOf", args: [vault] }),
  ]);
  const member = policy.member ?? MEMBER;
  const vendor = policy.vendor ?? VENDOR;
  const payee = policy.payee ?? PAYEE;

  const [cardRaw, spent, remaining, allowed, paydayCap, paydaySpent, payeeOk] = await Promise.all([
    publicClient.readContract({ address: vault, abi: potAbi, functionName: "cards", args: [member] }),
    publicClient.readContract({ address: vault, abi: potAbi, functionName: "spent", args: [member] }),
    publicClient.readContract({ address: vault, abi: potAbi, functionName: "remaining", args: [member] }),
    publicClient.readContract({ address: vault, abi: potAbi, functionName: "allowed", args: [member, vendor] }),
    publicClient.readContract({ address: vault, abi: potAbi, functionName: "paydayCap" }),
    publicClient.readContract({ address: vault, abi: potAbi, functionName: "paydaySpent" }),
    publicClient.readContract({ address: vault, abi: potAbi, functionName: "payees", args: [payee] }),
  ]);
  const c: any = cardRaw;
  const cap = Array.isArray(c) ? c[0] : c.cap;
  const periodStart = Array.isArray(c) ? c[1] : c.periodStart;
  const periodDays = Array.isArray(c) ? c[2] : c.periodDays;
  const active = Array.isArray(c) ? c[3] : c.active;
  const finance = financeRaw && (financeRaw as string).toLowerCase() !== zeroAddress ? (financeRaw as `0x${string}`) : null;
  return {
    pot: vault, member, vendor, payee, agent, finance,
    policy: { member: policy.member ?? null, vendor: policy.vendor ?? null, payee: policy.payee ?? null },
    balance: cngn(balance),
    card: { cap: cngn(cap), spent: cngn(spent), remaining: cngn(remaining), periodStart: Number(periodStart), periodDays: Number(periodDays), active, allowed },
    payday: { cap: cngn(paydayCap), spent: cngn(paydaySpent), payeeAllowed: payeeOk, payee },
    activity,
  };
}

export async function spend(action: "domain" | "design", vaultInput?: string) {
  const vault = await agentVault(vaultInput);
  const policy = await getPolicy(vault);
  const member = policy.member ?? MEMBER;
  const vendor = policy.vendor ?? VENDOR;
  const amount = action === "domain" ? 20n * UNIT : 90n * UNIT;
  const data = encodeFunctionData({ abi: potAbi, functionName: "spend", args: [member, vendor, amount, memo(action === "domain" ? "domain-renewal" : "design-tool")] });
  if (action === "design") {
    const reason = await revertReason(data, vault);
    const result = await sendTagged("agent", data, { to: vault, gas: 250_000n });
    if (result.status === "success") return { ok: true, hash: result.hash, amount: cngn(amount) };
    const reqData = encodeFunctionData({ abi: potAbi, functionName: "requestSpend", args: [member, vendor, amount, memo("design-tool")] });
    const req = await sendTagged("agent", reqData, { to: vault });
    const requested = parseEventLogs({ abi: potAbi, eventName: "ApprovalRequested", logs: req.receipt.logs });
    return { ok: false, error: reason || "OverCap", hash: result.hash, requestId: requested[0]?.args.id || null, amount: cngn(amount) };
  }
  const result = await sendTagged("agent", data, { to: vault });
  return { ok: result.status === "success", hash: result.hash, amount: cngn(amount), error: result.status === "success" ? null : await revertReason(data, vault) };
}

export async function approveRequest(id: `0x${string}`, vaultInput?: string) {
  const vault = await agentVault(vaultInput);
  const approveData = encodeFunctionData({ abi: potAbi, functionName: "approve", args: [id] });
  const approve = await sendTagged("owner", approveData, { to: vault });
  if (approve.status !== "success") return { ok: false, approveHash: approve.hash, error: "approve failed" };
  const retryData = encodeFunctionData({ abi: potAbi, functionName: "retry", args: [id] });
  const retry = await sendTagged("agent", retryData, { to: vault });
  return { ok: retry.status === "success", approveHash: approve.hash, retryHash: retry.hash, error: retry.status === "success" ? null : await revertReason(retryData, vault) };
}

export async function getRequest(id: string) {
  if (!/^0x[0-9a-fA-F]{64}$/.test(id)) return null;
  const raw: any = await publicClient.readContract({ address: POT, abi: potAbi, functionName: "requestOf", args: [id as `0x${string}`] });
  const member = Array.isArray(raw) ? raw[0] : raw.member;
  const to = Array.isArray(raw) ? raw[1] : raw.to;
  const amount = Array.isArray(raw) ? raw[2] : raw.amount;
  const reqMemo = Array.isArray(raw) ? raw[3] : raw.memo;
  const approved = Array.isArray(raw) ? raw[4] : raw.approved;
  const executed = Array.isArray(raw) ? raw[5] : raw.executed;
  const remaining = await publicClient.readContract({ address: POT, abi: potAbi, functionName: "remaining", args: [MEMBER] });
  const activity = (await getActivity()).filter((a) => a.requestId?.toLowerCase() === id.toLowerCase());
  const payoutHash = activity.find((a) => a.title === "Approved payout")?.txHash || null;
  return {
    id, member, to, amount: cngn(amount), memo: memoText(reqMemo), approved, executed: executed || Boolean(payoutHash),
    remaining: cngn(remaining), reason: BigInt(amount) > remaining ? "OverCap" : "policy refusal",
    activity,
    payoutHash,
  };
}

export async function runPayday(vaultInput?: string) {
  const vault = await agentVault(vaultInput);
  const policy = await getPolicy(vault);
  const payee = policy.payee ?? PAYEE;
  const amount = 30n * UNIT;
  const data = encodeFunctionData({ abi: potAbi, functionName: "pay", args: [payee, amount, memo("contractor-payday")] });
  const result = await sendTagged("agent", data, { to: vault });
  return { ok: result.status === "success", hash: result.hash, amount: cngn(amount), error: result.status === "success" ? null : await revertReason(data, vault) };
}

export async function getPayday(vaultInput?: string) {
  const vault = (vaultInput ? getAddress(vaultInput) : POT) as `0x${string}`;
  const policy = await getPolicy(vault);
  const payee = policy.payee ?? PAYEE;
  const [cap, spent, allowed, activity] = await Promise.all([
    publicClient.readContract({ address: vault, abi: potAbi, functionName: "paydayCap" }),
    publicClient.readContract({ address: vault, abi: potAbi, functionName: "paydaySpent" }),
    publicClient.readContract({ address: vault, abi: potAbi, functionName: "payees", args: [payee] }),
    getActivity(vault),
  ]);
  return { cap: cngn(cap), spent: cngn(spent), allowed, payee, amount: "30.000000", receipts: activity.filter((a) => a.title === "Payday" && a.to?.toLowerCase() === payee.toLowerCase()) };
}

// --- agent runtime -------------------------------------------------------
// The policy layer (lib/policy.ts) decides; these two functions sign.
// Both go through sendTagged, so every Vessel-signed tx carries the tag.

export type PlanReceipt = {
  ok: boolean;
  action: Action;
  amount: string;
  txHash: string;
  error: string | null;
};

export async function executePlan(action: Action): Promise<PlanReceipt> {
  const t = TASKS[action];
  if (t.kind === "pay") {
    const data = encodeFunctionData({ abi: potAbi, functionName: "pay", args: [PAYEE, t.amount, memo(t.memo)] });
    const result = await sendTagged("agent", data);
    return {
      ok: result.status === "success",
      action,
      amount: cngn(t.amount),
      txHash: result.hash,
      error: result.status === "success" ? null : await revertReason(data),
    };
  }
  const data = encodeFunctionData({ abi: potAbi, functionName: "spend", args: [MEMBER, VENDOR, t.amount, memo(t.memo)] });
  const result = await sendTagged("agent", data);
  return {
    ok: result.status === "success",
    action,
    amount: cngn(t.amount),
    txHash: result.hash,
    error: result.status === "success" ? null : await revertReason(data),
  };
}

export async function requestPlan(action: Action): Promise<{ requestId: string | null; txHash: string; amount: string }> {
  const t = TASKS[action];
  const to = t.toKey === "payee" ? PAYEE : VENDOR;
  const data = encodeFunctionData({ abi: potAbi, functionName: "requestSpend", args: [MEMBER, to, t.amount, memo(t.memo)] });
  const result = await sendTagged("agent", data);
  const requested = parseEventLogs({ abi: potAbi, eventName: "ApprovalRequested", logs: result.receipt.logs });
  return { requestId: requested[0]?.args.id || null, txHash: result.hash, amount: cngn(t.amount) };
}
