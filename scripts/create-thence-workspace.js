const fs = require("fs");
const path = require("path");
const {
  createPublicClient,
  createWalletClient,
  http,
  encodeFunctionData,
  decodeEventLog,
  parseAbi,
  parseUnits,
  formatEther,
  formatUnits,
} = require("viem");
const { privateKeyToAccount, generatePrivateKey } = require("viem/accounts");
const { celo } = require("viem/chains");
const { TAG, withTag, readTag } = require("../shared/tag");

const ROOT = path.resolve(__dirname, "..");
const RPC = "https://forno.celo.org";
const FACTORY = "0x144cd4e9f232fef5b01bd80b88c2037474e5a179";
const ROLES = "0x08f9f1cd6542d1a399f43952e447a3b449559f3f";
const CNGN = "0xF6829D7393dAe24509eb1E52eE8e572e2E271a4f";
const VENDOR = "0x46e907cf4695797F3e41300Aa9505F797D5Ce962";
const PAYEE = "0x09455A618c25d8d14Bcc254Ab2d114f41F49328d";
const NAME = "Thence studio";
const SEATS = [
  { id: 0, name: "Blossom", role: "Founder" },
  { id: 1, name: "Mike", role: "Product lead" },
  { id: 2, name: "Abundance", role: "Treasury lead" },
  { id: 3, name: "Bright", role: "Copywriter" },
];
const CARD_CAP = parseUnits("40", 6);
const PAYDAY_CAP = parseUnits("30", 6);
const FUND = parseUnits("60", 6);

const factoryAbi = JSON.parse(fs.readFileSync(path.join(ROOT, "contracts/VesselFactory.abi.json"), "utf8"));
const vesselAbi = JSON.parse(fs.readFileSync(path.join(ROOT, "contracts/Vessel.abi.json"), "utf8"));
const rolesAbi = JSON.parse(fs.readFileSync(path.join(ROOT, "contracts/VesselRoles.abi.json"), "utf8"));
const erc20Abi = parseAbi([
  "function approve(address,uint256) returns (bool)",
  "function balanceOf(address) view returns (uint256)",
]);

function keyFile(file) {
  const raw = fs.readFileSync(path.join(ROOT, `.keys/${file}`), "utf8").trim();
  return raw.startsWith("0x") ? raw : `0x${raw}`;
}

(async () => {
  const pub = createPublicClient({ chain: celo, transport: http(RPC) });
  const wallet = (account) => createWalletClient({ account, chain: celo, transport: http(RPC) });
  const gasFunder = privateKeyToAccount(keyFile("agent.key"));
  const vendor = privateKeyToAccount(keyFile("vendor.key"));

  const ownerPath = path.join(ROOT, ".keys/thence-owner.key");
  let owner;
  if (fs.existsSync(ownerPath)) {
    const raw = fs.readFileSync(ownerPath, "utf8").trim();
    owner = privateKeyToAccount(raw.startsWith("0x") ? raw : `0x${raw}`);
  } else {
    const privateKey = generatePrivateKey();
    owner = privateKeyToAccount(privateKey);
    fs.writeFileSync(ownerPath, privateKey + "\n");
  }
  console.log("owner address:", owner.address);
  console.log("owner balance:", formatEther(await pub.getBalance({ address: owner.address })), "CELO");

  async function send(account, to, data, label) {
    const tagged = withTag(data);
    if (!readTag(tagged)?.codes?.includes(TAG)) throw new Error(`${label}: tag missing`);
    const gas = (await pub.estimateGas({ account: account.address, to, data: tagged })) * 5n / 4n;
    const hash = await wallet(account).sendTransaction({ to, data: tagged, gas });
    const rc = await pub.waitForTransactionReceipt({ hash });
    if (rc.status !== "success") throw new Error(`${label}: reverted ${hash}`);
    const tx = await pub.getTransaction({ hash });
    if (!readTag(tx.input)?.codes?.includes(TAG)) throw new Error(`${label}: mined tag missing`);
    console.log(label.padEnd(18), hash, "block", rc.blockNumber.toString(), "gas", rc.gasUsed.toString());
    return { hash, blockNumber: rc.blockNumber.toString(), gasUsed: rc.gasUsed.toString() };
  }

  if ((await pub.getBalance({ address: owner.address })) < parseUnits("1.2", 18)) {
    const hash = await wallet(gasFunder).sendTransaction({ to: owner.address, value: parseUnits("1.2", 18) });
    const rc = await pub.waitForTransactionReceipt({ hash });
    if (rc.status !== "success") throw new Error("gas funding failed");
    console.log("funded gas        ", hash);
    await new Promise((r) => setTimeout(r, 5000));
  }

  const create = await send(
    owner,
    FACTORY,
    encodeFunctionData({
      abi: factoryAbi,
      functionName: "createWorkspace",
      args: [NAME, SEATS.map((s) => s.id), SEATS.map((s) => s.name), SEATS.map((s) => s.role)],
    }),
    "createWorkspace",
  );
  const createRc = await pub.getTransactionReceipt({ hash: create.hash });
  let id = null;
  let vault = null;
  for (const log of createRc.logs) {
    try {
      const decoded = decodeEventLog({ abi: factoryAbi, data: log.data, topics: log.topics });
      if (decoded.eventName === "WorkspaceCreated") {
        id = decoded.args.id;
        vault = decoded.args.vault;
      }
    } catch {}
  }
  if (!id || !vault) throw new Error("WorkspaceCreated not found");
  console.log("workspace id:", id);
  console.log("vault:", vault);

  const steps = {};
  steps.setFinance = await send(
    owner,
    ROLES,
    encodeFunctionData({ abi: rolesAbi, functionName: "setFinance", args: [vault, owner.address] }),
    "setFinance",
  );
  steps.setCard = await send(
    owner,
    vault,
    encodeFunctionData({ abi: vesselAbi, functionName: "setCard", args: [owner.address, CARD_CAP, 30] }),
    "setCard",
  );
  steps.setVendor = await send(
    owner,
    vault,
    encodeFunctionData({ abi: vesselAbi, functionName: "setVendor", args: [owner.address, VENDOR, true] }),
    "setVendor",
  );
  steps.setPaydayCap = await send(
    owner,
    vault,
    encodeFunctionData({ abi: vesselAbi, functionName: "setPaydayCap", args: [PAYDAY_CAP, 30] }),
    "setPaydayCap",
  );
  steps.setPayee = await send(
    owner,
    vault,
    encodeFunctionData({ abi: vesselAbi, functionName: "setPayee", args: [PAYEE, true] }),
    "setPayee",
  );

  const vendorBalance = await pub.readContract({
    address: CNGN,
    abi: erc20Abi,
    functionName: "balanceOf",
    args: [vendor.address],
  });
  if (vendorBalance < FUND) throw new Error(`vendor needs ${formatUnits(FUND, 6)} cNGN`);
  steps.approve = await send(
    vendor,
    CNGN,
    encodeFunctionData({ abi: erc20Abi, functionName: "approve", args: [vault, FUND] }),
    "approve cNGN",
  );
  steps.deposit = await send(
    vendor,
    vault,
    encodeFunctionData({ abi: vesselAbi, functionName: "deposit", args: [FUND] }),
    "deposit cNGN",
  );

  const out = {
    name: NAME,
    workspaceId: id,
    vault,
    owner: owner.address,
    ownerKeyFile: ".keys/thence-owner.key",
    seats: SEATS,
    card: { cap: "40", periodDays: 30 },
    payday: { cap: "30", periodDays: 30 },
    funded: "60",
    vendor: VENDOR,
    payee: PAYEE,
    tag: TAG,
    steps,
    createdAt: new Date().toISOString(),
  };
  fs.writeFileSync(
    path.join(ROOT, "deployments/vessel-workspace-thence.json"),
    JSON.stringify(out, null, 2) + "\n",
  );
  console.log("saved deployments/vessel-workspace-thence.json");
  console.log("owner CELO:", formatEther(await pub.getBalance({ address: owner.address })));
})().catch((e) => {
  console.error("error:", e.shortMessage || e.message);
  process.exit(1);
});
