"use client";

import { stringToHex } from "viem";
import { signInMessage } from "./auth-message";

type EthereumProvider = {
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
};

function provider(): EthereumProvider {
  const eth = (window as unknown as { ethereum?: EthereumProvider }).ethereum;
  if (!eth) throw new Error("No browser wallet found. Open this in a wallet browser.");
  return eth;
}

export async function readSession(): Promise<string | null> {
  try {
    const res = await fetch("/api/auth/session", { cache: "no-store" });
    const body = await res.json();
    return body.address ?? null;
  } catch {
    return null;
  }
}

export async function signIn(): Promise<`0x${string}`> {
  const eth = provider();
  const accounts = (await eth.request({ method: "eth_requestAccounts" })) as string[];
  const address = accounts?.[0];
  if (!address) throw new Error("No wallet account returned.");

  const nonceRes = await fetch("/api/auth/nonce", { cache: "no-store" });
  const { nonce } = await nonceRes.json();
  if (!nonce) throw new Error("Could not get a sign-in nonce.");

  const message = signInMessage(address, nonce);
  const signature = (await eth.request({
    method: "personal_sign",
    params: [stringToHex(message), address],
  })) as string;

  const verify = await fetch("/api/auth/verify", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ address, signature }),
  });
  const body = await verify.json();
  if (!verify.ok) throw new Error(body.error || "Sign-in failed.");
  return body.address as `0x${string}`;
}

export async function signOut() {
  await fetch("/api/auth/logout", { method: "POST" });
}
