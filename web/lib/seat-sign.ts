"use client";

import { stringToHex } from "viem";
import { paydayChallenge, spendChallenge, type SeatAuth } from "./seat-auth";

type EthereumProvider = {
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
};

function provider(): EthereumProvider {
  const eth = (window as unknown as { ethereum?: EthereumProvider }).ethereum;
  if (!eth) throw new Error("No browser wallet found. Open this in a wallet browser.");
  return eth;
}

function short(address: string) {
  return address.length > 12 ? `${address.slice(0, 6)}…${address.slice(-4)}` : address;
}

async function sign(message: string, expected: string, nonce: number): Promise<SeatAuth> {
  if (!expected) throw new Error("This seat has no wallet assigned yet.");
  const eth = provider();
  const accounts = (await eth.request({ method: "eth_requestAccounts" })) as string[];
  const address = accounts?.[0];
  if (!address) throw new Error("No wallet account returned.");
  if (address.toLowerCase() !== expected.toLowerCase()) {
    throw new Error(`Connect ${short(expected)} to act as this seat.`);
  }
  const signature = (await eth.request({
    method: "personal_sign",
    params: [stringToHex(message), address],
  })) as string;
  return { address, signature, nonce };
}

export async function signSpend(vault: string, action: string, expected: string) {
  const nonce = Date.now();
  return sign(spendChallenge(vault, action, nonce), expected, nonce);
}

export async function signPayday(vault: string, expected: string) {
  const nonce = Date.now();
  return sign(paydayChallenge(vault, nonce), expected, nonce);
}
