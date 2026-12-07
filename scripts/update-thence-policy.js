const fs = require("fs");
const path = require("path");
const { createPublicClient, createWalletClient, http, encodeFunctionData, parseUnits, formatUnits } = require("viem");
const { privateKeyToAccount } = require("viem/accounts");
const { celo } = require("viem/chains");
const { TAG, withTag, readTag } = require("../shared/tag");

const ROOT = path.resolve(__dirname, "..");
const VAULT = "0xeAEC607917A5412F6f71C9ea5e0D6c84A8246836";
const OWNER = "0xdbfA535e6E0f77ff68e941eB52a9A3D9224D8838";
const vesselAbi = JSON.parse(fs.readFileSync(path.join(ROOT, "contracts/Vessel.abi.json"), "utf8"));
const CARD_CAP = parseUnits("4000", 6);
const PAYDAY_CAP = parseUnits("1000", 6);

function keyFile(file) {
  const raw = fs.readFileSync(path.join(ROOT, `.keys/${file}`), "utf8").trim();
  return raw.startsWith("0x") ? raw : `0x${raw}`;
}

(async () => {
  const owner = privateKeyToAccount(keyFile("thence-owner.key"));
  const pub = createPublicClient({ chain: celo, transport: http("https://forno.celo.org") });
  const wallet = createWalletClient({ account: owner, chain: celo, transport: http("https://forno.celo.org") });

  async function send(label, data) {
    const tagged = withTag(data);
    if (!readTag(tagged)?.codes?.includes(TAG)) throw new Error("tag missing");
    const gas = (await pub.estimateGas({ account: owner.address, to: VAULT, data: tagged })) * 5n / 4n;
    const hash = await wallet.sendTransaction({ to: VAULT, data: tagged, gas });
    const rc = await pub.waitForTransactionReceipt({ hash });
    if (rc.status !== "success") throw new Error(`${label} reverted`);
    console.log(label, hash, "block", rc.blockNumber.toString(), "gas", rc.gasUsed.toString());
    return hash;
  }

  const setCard = await send(
    "setCard",
    encodeFunctionData({ abi: vesselAbi, functionName: "setCard", args: [OWNER, CARD_CAP, 30] }),
  );
  const setPaydayCap = await send(
    "setPaydayCap",
    encodeFunctionData({ abi: vesselAbi, functionName: "setPaydayCap", args: [PAYDAY_CAP, 30] }),
  );

  const out = JSON.parse(fs.readFileSync(path.join(ROOT, "deployments/vessel-workspace-thence.json"), "utf8"));
  out.card = { cap: "4000", periodDays: 30 };
  out.payday = { cap: "1000", periodDays: 30 };
  out.policyUpdate = { setCard, setPaydayCap, at: new Date().toISOString() };
  fs.writeFileSync(
    path.join(ROOT, "deployments/vessel-workspace-thence.json"),
    JSON.stringify(out, null, 2) + "\n",
  );
  console.log("vault cNGN", formatUnits(await pub.readContract({ address: "0xF6829D7393dAe24509eb1E52eE8e572e2E271a4f", abi: [{ type: "function", name: "balanceOf", inputs: [{ type: "address" }], outputs: [{ type: "uint256" }], stateMutability: "view" }], functionName: "balanceOf", args: [VAULT] }), 6));
})().catch((e) => {
  console.error("error:", e.shortMessage || e.message);
  process.exit(1);
});
