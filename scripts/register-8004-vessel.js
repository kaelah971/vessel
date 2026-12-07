// Register the live Vessel agent (0x929E...dc57) on the ERC-8004 registry.
// The old ID 10254 belongs to the retired agent wallet 0x9EBD...Aaf6, so the
// hackathon form cannot find an ERC-8004 identity for the current agent.
const fs = require("fs");
const path = require("path");
const { createWalletClient, createPublicClient, http, encodeFunctionData, parseEventLogs } = require("viem");
const { privateKeyToAccount } = require("viem/accounts");
const { celo } = require("viem/chains");
const { withTag } = require("../shared/tag");

const ROOT = path.resolve(__dirname, "..");
const REGISTRY = "0x8004A169FB4a3325136EB29fA0ceB6D2e539a432";

const registerAbi = [{
  type: "function",
  name: "register",
  stateMutability: "nonpayable",
  inputs: [{ name: "agentURI", type: "string" }],
  outputs: [{ name: "agentId", type: "uint256" }],
}];

const eventAbi = [{
  type: "event",
  name: "Registered",
  inputs: [
    { name: "agentId", type: "uint256", indexed: true },
    { name: "agentURI", type: "string" },
    { name: "owner", type: "address", indexed: true },
  ],
}];

function readEnv(file) {
  const raw = fs.readFileSync(file, "utf8");
  const env = {};
  for (const line of raw.split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (match) env[match[1]] = match[2];
  }
  return env;
}

(async () => {
  const env = readEnv(path.join(ROOT, "web", ".env.local"));
  const raw = env.AGENT_PRIVATE_KEY;
  if (!raw) throw new Error("AGENT_PRIVATE_KEY missing from web/.env.local");
  const account = privateKeyToAccount(raw.startsWith("0x") ? raw : `0x${raw}`);

  const pub = createPublicClient({ chain: celo, transport: http(env.CELO_RPC || "https://forno.celo.org") });
  const wallet = createWalletClient({ account, chain: celo, transport: http(env.CELO_RPC || "https://forno.celo.org") });

  const json = JSON.parse(fs.readFileSync(path.join(ROOT, ".well-known", "agent.json"), "utf8"));
  const agentURI = "data:application/json;base64," + Buffer.from(JSON.stringify(json)).toString("base64");

  const data = withTag(encodeFunctionData({ abi: registerAbi, functionName: "register", args: [agentURI] }));
  console.log("agent    :", account.address);
  console.log("uri bytes:", agentURI.length);
  console.log("calldata :", data.length, "chars (tag included)");

  const hash = await wallet.sendTransaction({ to: REGISTRY, data, gas: 900000n });
  console.log("tx       :", hash);
  const receipt = await pub.waitForTransactionReceipt({ hash });
  console.log("status   :", receipt.status, "| block", receipt.blockNumber, "| gas used", receipt.gasUsed);
  if (receipt.status !== "success") throw new Error("registration reverted");

  for (const log of parseEventLogs({ abi: eventAbi, logs: receipt.logs })) {
    if (log.eventName === "Registered") {
      const agentId = log.args.agentId.toString();
      console.log("\nagentId  :", agentId);
      console.log("owner    :", log.args.owner);
      console.log("8004scan :", `https://8004scan.io/agents/celo/${agentId}`);
      fs.writeFileSync(
        path.join(ROOT, "deployments", "erc8004-vessel.json"),
        JSON.stringify(
          {
            agentId,
            owner: log.args.owner,
            agentWallet: account.address,
            registry: REGISTRY,
            txHash: hash,
            blockNumber: receipt.blockNumber.toString(),
            gasUsed: receipt.gasUsed.toString(),
            agentURI,
            registeredAt: new Date().toISOString(),
          },
          null,
          2,
        ) + "\n",
      );
    }
  }
})().catch((error) => {
  console.error("error:", error.shortMessage || error.message);
  process.exit(1);
});
