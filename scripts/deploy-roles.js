const fs = require("fs");
const path = require("path");
const solc = require("solc");
const { createWalletClient, createPublicClient, http, formatEther } = require("viem");
const { privateKeyToAccount } = require("viem/accounts");
const { celo } = require("viem/chains");
const { TAG, withTag, readTag } = require("../shared/tag");

const ROOT = path.resolve(__dirname, "..");
const source = fs.readFileSync(path.join(ROOT, "contracts/VesselRoles.sol"), "utf8");

const input = {
  language: "Solidity",
  sources: { "VesselRoles.sol": { content: source } },
  settings: {
    optimizer: { enabled: true, runs: 200 },
    outputSelection: { "*": { "*": ["abi", "evm.bytecode.object"] } },
  },
};
const output = JSON.parse(solc.compile(JSON.stringify(input)));
const errors = (output.errors || []).filter((e) => e.severity === "error");
if (errors.length) throw new Error(errors.map((e) => e.formattedMessage).join("\n"));
const artifact = output.contracts["VesselRoles.sol"].VesselRoles;
const abi = artifact.abi;
const bytecode = "0x" + artifact.evm.bytecode.object;

fs.writeFileSync(path.join(ROOT, "contracts/VesselRoles.abi.json"), JSON.stringify(abi, null, 2) + "\n");
fs.writeFileSync(path.join(ROOT, "contracts/VesselRoles.bin"), artifact.evm.bytecode.object + "\n");

(async () => {
  const pk = fs.readFileSync(path.join(ROOT, ".keys/owner.key"), "utf8").trim();
  const owner = privateKeyToAccount(pk.startsWith("0x") ? pk : `0x${pk}`);
  const pub = createPublicClient({ chain: celo, transport: http("https://forno.celo.org") });
  const wallet = createWalletClient({ account: owner, chain: celo, transport: http("https://forno.celo.org") });

  const data = withTag(bytecode);
  if (!readTag(data)?.codes?.includes(TAG)) throw new Error("tag missing from deploy calldata");
  console.log("owner  :", owner.address);
  console.log("balance:", formatEther(await pub.getBalance({ address: owner.address })), "CELO");
  console.log("tag    :", TAG);

  const estimate = await pub.estimateGas({ account: owner.address, data });
  const gas = estimate + estimate / 5n;
  console.log("gas est:", estimate.toString(), "sending", gas.toString());
  const hash = await wallet.sendTransaction({ data, gas });
  console.log("deploy :", hash);
  const rc = await pub.waitForTransactionReceipt({ hash });
  if (rc.status !== "success" || !rc.contractAddress) throw new Error("deployment failed");
  const tx = await pub.getTransaction({ hash });
  if (!readTag(tx.input)?.codes?.includes(TAG)) throw new Error("mined tag missing");

  const zero = await pub.readContract({
    address: rc.contractAddress,
    abi,
    functionName: "financeOf",
    args: ["0x0000000000000000000000000000000000000001"],
  });
  console.log("roles  :", rc.contractAddress, "block", rc.blockNumber.toString(), "gas", rc.gasUsed.toString(), "finance probe", zero);

  fs.writeFileSync(
    path.join(ROOT, "deployments/vessel-roles.json"),
    JSON.stringify(
      {
        roles: rc.contractAddress,
        deployer: owner.address,
        txHash: hash,
        blockNumber: rc.blockNumber.toString(),
        gasUsed: rc.gasUsed.toString(),
        tag: TAG,
        abi,
        deployedAt: new Date().toISOString(),
      },
      null,
      2,
    ) + "\n",
  );
  console.log("saved deployments/vessel-roles.json");
})().catch((e) => {
  console.error("error:", e.shortMessage || e.message);
  process.exit(1);
});
