const fs = require("fs");
const path = require("path");
const { createWalletClient, createPublicClient, http, encodeAbiParameters, formatEther } = require("viem");
const { privateKeyToAccount } = require("viem/accounts");
const { celo } = require("viem/chains");
const { TAG, withTag, readTag } = require("../shared/tag");

const ROOT = path.resolve(__dirname, "..");
const CNGN = "0xF6829D7393dAe24509eb1E52eE8e572e2E271a4f";
const abi = JSON.parse(fs.readFileSync(path.join(ROOT, "contracts/VesselFactory.abi.json"), "utf8"));
const bytecode = "0x" + fs.readFileSync(path.join(ROOT, "contracts/VesselFactory.bin"), "utf8").trim();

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

  const args = encodeAbiParameters([{ type: "address" }, { type: "address" }], [CNGN, agent.address]);
  const data = withTag(bytecode + args.slice(2));
  const tag = readTag(data);
  if (!tag?.codes?.includes(TAG)) throw new Error("tag missing from factory deploy calldata");

  console.log("deployer:", owner.address);
  console.log("agent   :", agent.address);
  console.log("balance :", formatEther(await pub.getBalance({ address: owner.address })), "CELO");
  console.log("tag     :", tag.codes.join(","));

  const estimate = await pub.estimateGas({ account: owner.address, data });
  const gas = estimate + estimate / 5n;
  console.log("gas est :", estimate.toString(), "sending", gas.toString());

  const hash = await wallet.sendTransaction({ data, gas });
  console.log("deploy  :", hash);
  const rc = await pub.waitForTransactionReceipt({ hash });
  console.log("status  :", rc.status, "block", rc.blockNumber, "gas used", rc.gasUsed);
  if (rc.status !== "success" || !rc.contractAddress) throw new Error("factory deployment failed");

  const tx = await pub.getTransaction({ hash });
  const minedTag = readTag(tx.input);
  if (!minedTag?.codes?.includes(TAG)) throw new Error("mined tag missing");

  const [token, agentRead, count] = await Promise.all([
    pub.readContract({ address: rc.contractAddress, abi, functionName: "token" }),
    pub.readContract({ address: rc.contractAddress, abi, functionName: "agent" }),
    pub.readContract({ address: rc.contractAddress, abi, functionName: "workspaceCount" }),
  ]);
  console.log("factory :", rc.contractAddress);
  console.log("token   :", token);
  console.log("agent   :", agentRead);
  console.log("count   :", count.toString());

  fs.writeFileSync(
    path.join(ROOT, "deployments/vessel-factory.json"),
    JSON.stringify({
      factory: rc.contractAddress,
      deployer: owner.address,
      agent: agent.address,
      token: CNGN,
      txHash: hash,
      blockNumber: rc.blockNumber.toString(),
      gasUsed: rc.gasUsed.toString(),
      tag: TAG,
      abi,
      deployedAt: new Date().toISOString(),
    }, null, 2) + "\n",
  );
  console.log("saved deployments/vessel-factory.json");
})().catch((e) => { console.error("error:", e.shortMessage || e.message); process.exit(1); });
