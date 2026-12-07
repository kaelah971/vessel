const fs = require("fs");
const path = require("path");
const { createWalletClient, createPublicClient, http, encodeFunctionData, formatUnits, parseAbi } = require("viem");
const { privateKeyToAccount } = require("viem/accounts");
const { celo } = require("viem/chains");
const { TAG, withTag, readTag } = require("../shared/tag");

const ROOT = path.resolve(__dirname, "..");
const RPC = "https://forno.celo.org";
const MERIDIAN = "0xbBD311CEBf426D80fd96eae0832FeD3d5c5c7825";
const CNGN = "0xF6829D7393dAe24509eb1E52eE8e572e2E271a4f";
const vesselAbi = JSON.parse(fs.readFileSync(path.join(ROOT, "contracts/Vessel.abi.json"), "utf8"));
const erc20Abi = parseAbi([
  "function balanceOf(address) view returns (uint256)",
  "function approve(address,uint256) returns (bool)",
]);

const UNIT = 1_000_000n;
const FUND = 80n * UNIT;
const CARD_CAP = 40n * UNIT;
const CARD_DAYS = 30;
const PAYDAY_CAP = 30n * UNIT;
const PAYDAY_DAYS = 30;

function readEnv(file) {
  const env = {};
  for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m) env[m[1]] = m[2];
  }
  return env;
}

function key(account) {
  const raw = fs.readFileSync(path.join(ROOT, `.keys/${account}.key`), "utf8").trim();
  return raw.startsWith("0x") ? raw : `0x${raw}`;
}

(async () => {
  const env = readEnv(path.join(ROOT, "web/.env.local"));
  const owner = privateKeyToAccount(key("owner"));
  const vendor = privateKeyToAccount(key("vendor"));
  const agent = privateKeyToAccount(env.AGENT_PRIVATE_KEY.startsWith("0x") ? env.AGENT_PRIVATE_KEY : `0x${env.AGENT_PRIVATE_KEY}`);
  const member = env.MEMBER_ADDRESS;
  const payee = env.PAYEE_ADDRESS;

  if (vendor.address.toLowerCase() !== env.VENDOR_ADDRESS.toLowerCase()) {
    throw new Error(`vendor key ${vendor.address} does not match VENDOR_ADDRESS ${env.VENDOR_ADDRESS}`);
  }

  const pub = createPublicClient({ chain: celo, transport: http(RPC) });
  const wallet = (account) => createWalletClient({ account, chain: celo, transport: http(RPC) });

  async function send(label, account, to, data) {
    const tagged = withTag(data);
    if (!readTag(tagged)?.codes?.includes(TAG)) throw new Error(`${label}: tag missing`);
    const gas = (await pub.estimateGas({ account: account.address, to, data: tagged })) * 5n / 4n;
    const hash = await wallet(account).sendTransaction({ to, data: tagged, gas });
    const rc = await pub.waitForTransactionReceipt({ hash });
    if (rc.status !== "success") throw new Error(`${label}: reverted ${hash}`);
    const tx = await pub.getTransaction({ hash });
    if (!readTag(tx.input)?.codes?.includes(TAG)) throw new Error(`${label}: mined tag missing`);
    console.log(label.padEnd(16), hash, "block", rc.blockNumber.toString(), "gas", rc.gasUsed.toString());
    return { hash, blockNumber: rc.blockNumber.toString(), gasUsed: rc.gasUsed.toString() };
  }

  const [vendorBalance, vaultBalance, ownerCelo, vendorCelo] = await Promise.all([
    pub.readContract({ address: CNGN, abi: erc20Abi, functionName: "balanceOf", args: [vendor.address] }),
    pub.readContract({ address: CNGN, abi: erc20Abi, functionName: "balanceOf", args: [MERIDIAN] }),
    pub.getBalance({ address: owner.address }),
    pub.getBalance({ address: vendor.address }),
  ]);
  console.log("owner           ", owner.address, "CELO", formatUnits(ownerCelo, 18));
  console.log("vendor          ", vendor.address, "CELO", formatUnits(vendorCelo, 18), "cNGN", formatUnits(vendorBalance, 6));
  console.log("vault balance   ", formatUnits(vaultBalance, 6), "cNGN");

  const steps = {};
  if (vaultBalance < FUND) {
    const need = FUND - vaultBalance;
    if (vendorBalance < need) throw new Error(`vendor needs ${formatUnits(need, 6)} more cNGN`);
    steps.approve = await send(
      "approve cNGN",
      vendor,
      CNGN,
      encodeFunctionData({ abi: erc20Abi, functionName: "approve", args: [MERIDIAN, need] }),
    );
    steps.deposit = await send(
      "deposit cNGN",
      vendor,
      MERIDIAN,
      encodeFunctionData({ abi: vesselAbi, functionName: "deposit", args: [need] }),
    );
  }

  steps.setCard = await send(
    "setCard",
    owner,
    MERIDIAN,
    encodeFunctionData({ abi: vesselAbi, functionName: "setCard", args: [member, CARD_CAP, CARD_DAYS] }),
  );
  steps.setVendor = await send(
    "setVendor",
    owner,
    MERIDIAN,
    encodeFunctionData({ abi: vesselAbi, functionName: "setVendor", args: [member, env.VENDOR_ADDRESS, true] }),
  );
  steps.setPaydayCap = await send(
    "setPaydayCap",
    owner,
    MERIDIAN,
    encodeFunctionData({ abi: vesselAbi, functionName: "setPaydayCap", args: [PAYDAY_CAP, PAYDAY_DAYS] }),
  );
  steps.setPayee = await send(
    "setPayee",
    owner,
    MERIDIAN,
    encodeFunctionData({ abi: vesselAbi, functionName: "setPayee", args: [payee, true] }),
  );

  const out = {
    vault: MERIDIAN,
    owner: owner.address,
    agent: agent.address,
    member,
    vendor: env.VENDOR_ADDRESS,
    payee,
    token: CNGN,
    funded: formatUnits(FUND, 6),
    card: { cap: formatUnits(CARD_CAP, 6), periodDays: CARD_DAYS },
    payday: { cap: formatUnits(PAYDAY_CAP, 6), periodDays: PAYDAY_DAYS },
    tag: TAG,
    steps,
    activatedAt: new Date().toISOString(),
  };
  fs.writeFileSync(
    path.join(ROOT, "deployments/vessel-workspace-meridian-activation.json"),
    JSON.stringify(out, null, 2) + "\n",
  );
  console.log("saved deployments/vessel-workspace-meridian-activation.json");
})().catch((e) => {
  console.error("error:", e.shortMessage || e.message);
  process.exit(1);
});
