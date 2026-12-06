// Turn raw calldata into something a judge can read.
import { decodeFunctionData, hexToString } from "viem";
import { potAbi, erc20Abi } from "./abi";
import { SUFFIX } from "./tag";

const SUFFIX_HEX = (SUFFIX.startsWith("0x") ? SUFFIX.slice(2) : SUFFIX).toLowerCase();

export function untag(input: `0x${string}`): `0x${string}` {
  const body = input.startsWith("0x") ? input.slice(2) : input;
  if (SUFFIX_HEX && body.toLowerCase().endsWith(SUFFIX_HEX)) {
    return `0x${body.slice(0, body.length - SUFFIX_HEX.length)}` as `0x${string}`;
  }
  return input;
}

export function inputBytes(input: `0x${string}`) {
  return Math.max(0, (input.length - 2) / 2);
}

function memoText(value: unknown) {
  if (typeof value !== "string" || !/^0x[0-9a-fA-F]{64}$/.test(value)) return null;
  try {
    return hexToString(value as `0x${string}`).replace(/\0/g, "") || null;
  } catch {
    return null;
  }
}

const AMOUNT_FIELD: Record<string, number> = { spend: 2, pay: 1, requestSpend: 2, transfer: 1, approve: 1 };

export type ExplainedCall = {
  fn: string;
  args: string[];
  amountAtomic: string | null;
  memo: string | null;
};

function decodeWith(abi: typeof potAbi | typeof erc20Abi, input: `0x${string}`): ExplainedCall | null {
  try {
    const decoded = decodeFunctionData({ abi, data: untag(input) } as any);
    const raw = (decoded.args ?? []) as readonly unknown[];
    const args = raw.map((v) => (typeof v === "bigint" ? v.toString() : String(v)));
    const idx = AMOUNT_FIELD[decoded.functionName];
    const amountAtomic = idx !== undefined && raw[idx] !== undefined ? String(raw[idx]) : null;
    const memo = raw.map(memoText).find((m) => m !== null) ?? null;
    return { fn: decoded.functionName, args, amountAtomic, memo };
  } catch {
    return null;
  }
}

export function explainCall(input: `0x${string}`): ExplainedCall | null {
  const known = decodeKnown(input);
  if (known) return known;
  return decodeWith(potAbi, input) ?? decodeWith(erc20Abi, input);
}

// EIP-3009 gasless transfer, used by the x402 facilitator:
// transferWithAuthorization(address from, address to, uint256 value, ...)
// The facilitator broadcasts it, so there is no tag and `from` is the relayer.
function decodeKnown(input: `0x${string}`): ExplainedCall | null {
  if (input.slice(0, 10).toLowerCase() !== "0xcf092995") return null;
  try {
    const body = input.slice(10);
    const word = (i: number) => body.slice(i * 64, (i + 1) * 64);
    const addr = (w: string) => `0x${w.slice(24)}`;
    const from = addr(word(0));
    const to = addr(word(1));
    const amount = BigInt(`0x${word(2)}`).toString();
    return { fn: "transferWithAuthorization", args: [from, to, amount], amountAtomic: amount, memo: null };
  } catch {
    return null;
  }
}
