const fs = require("fs");
const path = require("path");
const { createWalletClient, createPublicClient, http, encodeFunctionData, decodeEventLog, formatEther } = require("viem");
const { privateKeyToAccount } = require("viem/accounts");
const { celo } = require("viem/chains");
const { TAG, withTag, readTag } = require("../shared/tag");

const ROOT = path.resolve(__dirname, "..");
const FACTORY = "0x144cd4e9f232fef5b01bd80b88c2037474e5a179";
const factoryAbi = JSON.parse(fs.readFileSync(path.join(ROOT, "contracts/VesselFactory.abi.json"), "utf8"));
const vesselAbi = JSON.parse(fs.readFileSync(path.join(ROOT, "contracts/Vessel.abi.json"), "utf8"));
const factoryJson = {
  factory: FACTORY,
  deployer: "0xcA9774D53057950dBb210F0218Ff72b4Ef69CD56",
  agent: "0x929Eb2079a5CA73D401C5906A294984Dd924Dc57",
  token: "0xF6829D7393dAe24509eb1E52eE8e572e2E271a4f",
  txHash: "0x46303e7b515c9be7e1da9936aabffed1afb91853a71711b1ba93fbe481a759ef",
  blockNumber: "84733849",
  gasUsed: "2721460",
  tag: TAG,
  abi: factoryAbi,
  deployedAt: new Date().toISOString(),
};
fs.writeFileSync(path.join(ROOT, "deployments/vessel-factory.json"), JSON.stringify(factoryJson, null, 2) + "\n");

function readEnv(file) {
  const env = {};
  for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m) env[m[1]] = m[2];
  }
  return env;
}

(async () => {
  const ownerPk = fs.readFileSync(path.join(ROOT, ".keys/owner.key"), "utf8").trim();
  const owner = privateKeyToAccount(ownerPk.startsWith("0x") ? ownerPk : "0x" + ownerPk);
  const agentPk = readEnv(path.join(ROOT, "web/.env.local")).AGENT_PRIVATE_KEY;
  const agent = privateKeyToAccount(agentPk.startsWith("0x") ? agentPk : "0x" + agentPk);

  const pub = createPublicClient({ chain: celo, transport: http("https://forno.celo.org") });
  const wallet = createWalletClient({ account: owner, chain: celo, transport: http("https://forno.celo.org") });

  const args = {
    name: "Vessel Test Studio",
    seatIds: [0, 1, 2, 3],
    seatNames: ["Test Owner", "Test Spender", "Test Finance", "Test Contractor"],
    seatRoles: ["Founder", "Product lead", "Treasury lead", "Copywriter"],
  };
  const call = encodeFunctionData({ abi: factoryAbi, functionName: "createWorkspace", args: [args.name, args.seatIds, args.seatNames, args.seatRoles] });
  const data = withTag(call);
  const tag = readTag(data);
  if (!tag?.codes?.includes(TAG)) throw new Error("tag missing from createWorkspace calldata");
  console.log("owner  :", owner.address);
  console.log("balance:", formatEther(await pub.getBalance({ address: owner.address })), "CELO");
  console.log("tag    :", tag.codes.join(","));

  const estimate = await pub.estimateGas({ account: owner.address, to: FACTORY, data });
  const gas = estimate + estimate / 5n;
  console.log("gas est:", estimate.toString(), "sending", gas.toString());
  const hash = await wallet.sendTransaction({ to: FACTORY, data, gas });
  console.log("tx     :", hash);
  const rc = await pub.waitForTransactionReceipt({ hash });
  console.log("status :", rc.status, "block", rc.blockNumber, "gas used", rc.gasUsed);
  if (rc.status !== "success") throw new Error("createWorkspace failed");

  const tx = await pub.getTransaction({ hash });
  if (!readTag(tx.input)?.codes?.includes(TAG)) throw new Error("mined tag missing");

  let id = null;
  let vault = null;
  for (const log of rc.logs) {
    try {
      const decoded = decodeEventLog({ abi: factoryAbi, data: log.data, topics: log.topics });
      if (decoded.eventName === "WorkspaceCreated") {
        id = decoded.args.id;
        vault = decoded.args.vault;
      }
    } catch {}
  }
  if (!id || !vault) throw new Error("WorkspaceCreated event not found");

  const count = await pub.readContract({ address: FACTORY, abi: factoryAbi, functionName: "workspaceCountOf", args: [owner.address] });
  const idAt = await pub.readContract({ address: FACTORY, abi: factoryAbi, functionName: "workspaceIdAt", args: [owner.address, 0n] });
  const ws = await pub.readContract({ address: FACTORY, abi: factoryAbi, functionName: "getWorkspace", args: [id] });
  const vesselOwner = await pub.readContract({ address: vault, abi: vesselAbi, functionName: "owner" });
  const vesselAgent = await pub.readContract({ address: vault, abi: vesselAbi, functionName: "agent" });
  const vesselToken = await pub.readContract({ address: vault, abi: vesselAbi, functionName: "token" });

  console.log("id     :", id);
  console.log("vault  :", vault);
  console.log("owner  :", vesselOwner);
  console.log("agent  :", vesselAgent);
  console.log("token  :", vesselToken);
  console.log("count  :", count.toString(), "idAt", idAt);
  console.log("ws name:", ws[2]);

  fs.writeFileSync(
    path.join(ROOT, "deployments/vessel-workspace-test.json"),
    JSON.stringify({
      factory: FACTORY,
      workspaceId: id,
      vault,
      owner: owner.address,
      agent: agent.address,
      token: "0xF6829D7393dAe24509eb1E52eE8e572e2E271a4f",
      name: args.name,
      seats: args.seatIds.map((id, i) => ({ id, name: args.seatNames[i], role: args.seatRoles[i] })),
      txHash: hash,
      blockNumber: rc.blockNumber.toString(),
      gasUsed: rc.gasUsed.toString(),
      tag: TAG,
      createdAt: new Date().toISOString(),
    }, null, 2) + "\n",
  );
  console.log("saved deployments/vessel-workspace-test.json");
})().catch((e) => { console.error("error:", e.shortMessage || e.message); process.exit(1); });
