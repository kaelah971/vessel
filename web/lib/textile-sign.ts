"use client";

type EthereumProvider = {
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
};

export type TextileProof = {
  nonce: string;
  issuedAt: number;
  signature: string;
};

function provider(): EthereumProvider {
  const eth = (window as unknown as { ethereum?: EthereumProvider }).ethereum;
  if (!eth) throw new Error("No browser wallet found. Open this in a wallet browser.");
  return eth;
}

export async function connectWallet(): Promise<`0x${string}`> {
  const eth = provider();
  const accounts = (await eth.request({ method: "eth_requestAccounts" })) as string[];
  const account = accounts?.[0];
  if (!account) throw new Error("No wallet account returned");
  return account as `0x${string}`;
}

export async function readWallet(): Promise<`0x${string}` | null> {
  const eth = (window as unknown as { ethereum?: EthereumProvider }).ethereum;
  if (!eth) return null;
  const accounts = (await eth.request({ method: "eth_accounts" })) as string[];
  return (accounts?.[0] as `0x${string}`) ?? null;
}

export async function signTextileProof(wallet: string): Promise<TextileProof> {
  const eth = provider();
  const nonce = "0x" + Array.from(crypto.getRandomValues(new Uint8Array(32)), (b) => b.toString(16).padStart(2, "0")).join("");
  const issuedAt = Date.now();
  const typedData = {
    domain: { name: "Textile Taker Control", version: "1", chainId: 42220 },
    types: {
      TakerControl: [
        { name: "taker", type: "address" },
        { name: "chainId", type: "uint256" },
        { name: "nonce", type: "bytes32" },
        { name: "issuedAt", type: "uint256" },
      ],
    },
    primaryType: "TakerControl",
    message: {
      taker: wallet,
      chainId: "42220",
      nonce,
      issuedAt: String(issuedAt),
    },
  };
  const signature = (await eth.request({
    method: "eth_signTypedData_v4",
    params: [wallet, JSON.stringify(typedData)],
  })) as string;
  return { nonce, issuedAt, signature };
}
