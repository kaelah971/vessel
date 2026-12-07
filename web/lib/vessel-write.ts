"use client";

import { createPublicClient, http, encodeFunctionData, getAddress, isAddress, parseUnits } from "viem";
import { celo } from "viem/chains";
import { erc20Abi, potAbi, vesselRolesAbi } from "./abi";
import { VESSEL_ROLES } from "./constants";
import { withTag } from "./tag";

export const CNGN = "0xF6829D7393dAe24509eb1E52eE8e572e2E271a4f" as const;
const RPC = "https://forno.celo.org";

const publicClient = createPublicClient({ chain: celo, transport: http(RPC) });

type EthereumProvider = {
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
};

function provider(): EthereumProvider {
  const eth = (window as unknown as { ethereum?: EthereumProvider }).ethereum;
  if (!eth) throw new Error("No browser wallet found");
  return eth;
}

async function ensureCelo(eth: EthereumProvider) {
  const chainId = (await eth.request({ method: "eth_chainId" })) as string;
  if (chainId === "0xa4ec") return;
  try {
    await eth.request({ method: "wallet_switchEthereumChain", params: [{ chainId: "0xa4ec" }] });
  } catch (error: any) {
    if (error?.code === 4902 || error?.data?.originalError?.code === 4902) {
      await eth.request({
        method: "wallet_addEthereumChain",
        params: [
          {
            chainId: "0xa4ec",
            chainName: "Celo",
            nativeCurrency: { name: "CELO", symbol: "CELO", decimals: 18 },
            rpcUrls: [RPC],
            blockExplorerUrls: ["https://celoscan.io"],
          },
        ],
      });
      return;
    }
    throw error;
  }
}

async function send(eth: EthereumProvider, from: `0x${string}`, to: `0x${string}`, data: `0x${string}`) {
  const hash = (await eth.request({
    method: "eth_sendTransaction",
    params: [{ from, to, data: withTag(data) }],
  })) as `0x${string}`;
  const receipt = await publicClient.waitForTransactionReceipt({ hash });
  if (receipt.status !== "success") throw new Error("Transaction reverted");
  return hash;
}

export async function readConnectedAccount(): Promise<`0x${string}` | null> {
  const eth = (window as unknown as { ethereum?: EthereumProvider }).ethereum;
  if (!eth) return null;
  const accounts = (await eth.request({ method: "eth_accounts" })) as string[];
  return accounts?.[0] ? getAddress(accounts[0]) : null;
}

export async function connectAccount(): Promise<`0x${string}`> {
  const eth = provider();
  const accounts = (await eth.request({ method: "eth_requestAccounts" })) as string[];
  const account = accounts?.[0];
  if (!account) throw new Error("No wallet account returned");
  await ensureCelo(eth);
  return getAddress(account);
}

export async function readCngnBalance(address: string): Promise<bigint> {
  if (!isAddress(address)) return 0n;
  return publicClient.readContract({
    address: CNGN,
    abi: erc20Abi,
    functionName: "balanceOf",
    args: [getAddress(address)],
  });
}

export type PolicyInput = {
  vault: `0x${string}`;
  owner: `0x${string}`;
  member: string;
  vendor: string;
  payee: string;
  finance: string;
  cardCap: string;
  cardDays: number;
  paydayCap: string;
  paydayDays: number;
  onStep?: (step: string, index: number) => void;
};

export async function setWorkspacePolicy(input: PolicyInput) {
  if (!isAddress(input.member) || !isAddress(input.vendor) || !isAddress(input.payee) || !isAddress(input.finance)) {
    throw new Error("Every address must be valid");
  }
  const member = getAddress(input.member);
  const vendor = getAddress(input.vendor);
  const payee = getAddress(input.payee);
  const finance = getAddress(input.finance);
  const cardCap = parseUnits(input.cardCap, 6);
  const paydayCap = parseUnits(input.paydayCap, 6);
  if (cardCap === 0n) throw new Error("Card cap must be greater than 0");
  if (paydayCap === 0n) throw new Error("Payday cap must be greater than 0");

  const eth = provider();
  await ensureCelo(eth);
  const account = await connectAccount();
  if (account.toLowerCase() !== input.owner.toLowerCase()) {
    throw new Error("Connect the wallet that owns this workspace");
  }

  const steps = [
    {
      label: "finance",
      data: encodeFunctionData({
        abi: vesselRolesAbi,
        functionName: "setFinance",
        args: [input.vault, finance],
      }),
      to: VESSEL_ROLES,
    },
    {
      label: "card",
      data: encodeFunctionData({
        abi: potAbi,
        functionName: "setCard",
        args: [member, cardCap, input.cardDays],
      }),
      to: input.vault,
    },
    {
      label: "vendor",
      data: encodeFunctionData({
        abi: potAbi,
        functionName: "setVendor",
        args: [member, vendor, true],
      }),
      to: input.vault,
    },
    {
      label: "payday",
      data: encodeFunctionData({
        abi: potAbi,
        functionName: "setPaydayCap",
        args: [paydayCap, input.paydayDays],
      }),
      to: input.vault,
    },
    {
      label: "payee",
      data: encodeFunctionData({
        abi: potAbi,
        functionName: "setPayee",
        args: [payee, true],
      }),
      to: input.vault,
    },
  ];

  const hashes: Record<string, `0x${string}`> = {};
  for (let i = 0; i < steps.length; i++) {
    input.onStep?.(steps[i].label, i);
    hashes[steps[i].label] = await send(eth, account, steps[i].to, steps[i].data);
  }
  return hashes;
}

export async function fundWorkspace(input: {
  vault: `0x${string}`;
  amount: string;
  onStep?: (step: string) => void;
}) {
  const amount = parseUnits(input.amount, 6);
  if (amount === 0n) throw new Error("Funding amount must be greater than 0");
  const eth = provider();
  await ensureCelo(eth);
  const account = await connectAccount();

  input.onStep?.("approve");
  const approve = await send(
    eth,
    account,
    CNGN,
    encodeFunctionData({ abi: erc20Abi, functionName: "approve", args: [input.vault, amount] }),
  );
  input.onStep?.("deposit");
  const deposit = await send(
    eth,
    account,
    input.vault,
    encodeFunctionData({ abi: potAbi, functionName: "deposit", args: [amount] }),
  );
  return { approve, deposit };
}
