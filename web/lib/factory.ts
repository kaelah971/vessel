import { createPublicClient, http, encodeFunctionData, decodeEventLog, getAddress, isAddress, zeroAddress } from "viem";
import { celo } from "viem/chains";
import type { Abi } from "viem";
import factoryAbiJson from "./factoryAbi.json";
import { withTag } from "./tag";

export const VESSEL_FACTORY = "0x144cd4e9f232fef5b01bd80b88c2037474e5a179" as const;
const ABI = factoryAbiJson as unknown as Abi;
const RPC = "https://forno.celo.org";

const publicClient = createPublicClient({ chain: celo, transport: http(RPC) });

export type FactorySeat = { id: number; name: string; role: string };

export type OnchainWorkspaceRecord = {
  id: string;
  name: string;
  vault: string;
  owner: string;
  createdAt: number;
  seats: FactorySeat[];
};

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

function toRecord(
  id: `0x${string}`,
  workspace: readonly [string, string, string, bigint, readonly FactorySeat[]],
): OnchainWorkspaceRecord {
  return {
    id,
    owner: workspace[0],
    vault: workspace[1],
    name: workspace[2],
    createdAt: Number(workspace[3]) * 1000,
    seats: workspace[4].map((seat) => ({ id: Number(seat.id), name: seat.name, role: seat.role })),
  };
}

export async function readFactoryWorkspace(id: string): Promise<OnchainWorkspaceRecord | null> {
  if (!/^0x[0-9a-fA-F]{64}$/.test(id)) return null;
  const workspace = (await publicClient.readContract({
    address: VESSEL_FACTORY,
    abi: ABI,
    functionName: "getWorkspace",
    args: [id as `0x${string}`],
  })) as readonly [string, string, string, bigint, readonly FactorySeat[]];
  if (!workspace[1] || workspace[1].toLowerCase() === zeroAddress) return null;
  return toRecord(id as `0x${string}`, workspace);
}

export async function readFactoryWorkspaces(owner: string): Promise<OnchainWorkspaceRecord[]> {
  if (!isAddress(owner)) return [];
  const account = getAddress(owner);
  const ids = (await publicClient.readContract({
    address: VESSEL_FACTORY,
    abi: ABI,
    functionName: "workspacesOf",
    args: [account],
  })) as readonly `0x${string}`[];

  return Promise.all(
    ids.map(async (id) => {
      const workspace = (await publicClient.readContract({
        address: VESSEL_FACTORY,
        abi: ABI,
        functionName: "getWorkspace",
        args: [id],
      })) as readonly [string, string, string, bigint, readonly FactorySeat[]];
      return toRecord(id, workspace);
    }),
  );
}

export async function createOnchainWorkspace(input: {
  name: string;
  employer: { name: string; role: string };
  workers: Array<{ id: number; name: string; role: string }>;
}): Promise<{ hash: string; id: string; vault: string; owner: string }> {
  const eth = provider();
  const accounts = (await eth.request({ method: "eth_requestAccounts" })) as string[];
  const owner = accounts?.[0];
  if (!owner) throw new Error("No wallet account returned");
  await ensureCelo(eth);

  const seats: FactorySeat[] = [
    { id: 0, name: input.employer.name.trim(), role: input.employer.role.trim() || "Founder" },
    ...input.workers.map((worker) => ({
      id: worker.id,
      name: worker.name.trim(),
      role: worker.role.trim(),
    })),
  ];

  const data = withTag(encodeFunctionData({
    abi: ABI,
    functionName: "createWorkspace",
    args: [input.name.trim(), seats.map((seat) => seat.id), seats.map((seat) => seat.name), seats.map((seat) => seat.role)],
  }));

  const hash = (await eth.request({
    method: "eth_sendTransaction",
    params: [{ from: owner, to: VESSEL_FACTORY, data }],
  })) as `0x${string}`;

  const receipt = await publicClient.waitForTransactionReceipt({ hash });
  if (receipt.status !== "success") throw new Error("createWorkspace transaction reverted");

  let id: string | null = null;
  let vault: string | null = null;
  for (const log of receipt.logs) {
    try {
      const decoded: any = decodeEventLog({ abi: ABI, data: log.data, topics: log.topics });
      if (decoded.eventName === "WorkspaceCreated") {
        id = decoded.args.id as string;
        vault = decoded.args.vault as string;
      }
    } catch {
      /* Vessel constructor events are not factory events. */
    }
  }

  if (!id || !vault) throw new Error("WorkspaceCreated event was not found");
  return { hash, id, vault, owner };
}
