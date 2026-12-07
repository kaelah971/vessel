import { getAddress, isAddress, verifyMessage } from "viem";

export type SeatAuth = {
  address: string;
  signature: string;
  nonce: number;
};

const MAX_AGE_MS = 5 * 60_000;

export function spendChallenge(vault: string, action: string, nonce: number) {
  return `Vessel spend\nchain: 42220\nvault: ${vault.toLowerCase()}\naction: ${action}\nnonce: ${nonce}`;
}

export function paydayChallenge(vault: string, nonce: number) {
  return `Vessel payday\nchain: 42220\nvault: ${vault.toLowerCase()}\nnonce: ${nonce}`;
}

export async function verifySeatAuth(auth: SeatAuth | undefined, expected: string, message: string) {
  if (!auth || !auth.address || !auth.signature || !Number.isFinite(auth.nonce)) return false;
  if (Math.abs(Date.now() - auth.nonce) > MAX_AGE_MS) return false;
  if (!isAddress(auth.address) || !isAddress(expected)) return false;
  if (getAddress(auth.address).toLowerCase() !== getAddress(expected).toLowerCase()) return false;
  try {
    return await verifyMessage({
      address: getAddress(auth.address),
      message,
      signature: auth.signature as `0x${string}`,
    });
  } catch {
    return false;
  }
}
