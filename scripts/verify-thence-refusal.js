const fs = require("fs");
const path = require("path");
const { createPublicClient, createWalletClient, http, encodeFunctionData, parseUnits, stringToHex } = require("viem");
const { privateKeyToAccount } = require("viem/accounts");
const { celo } = require("viem/chains");
const { TAG, withTag, readTag } = require("../shared/tag");

const ROOT = path.resolve(__dirname, "..");
const VAULT = "0xeAEC607917A5412F6f71C9ea5e0D6c84A8246836";
const OWNER = "0xdbfA535e6E0f77ff68e941eB52a9A3D9224D8838";
const VENDOR = "0x46e907cf4695797F3e41300Aa9505F797D5Ce962";
const vesselAbi = JSON.parse(fs.readFileSync(path.join(ROOT, "contracts/Vessel.abi.json"), "utf8"));
const memo = (s) => stringToHex(s, { size: 32 });
const UNIT = 1_000_000n;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function keyFile(file) {
  const raw = fs.readFileSync(path.join(ROOT, `.keys/${file}`), "utf8").trim();
  return raw.startsWith("0x") ? raw : `0x${raw}`;
}
function envKey() {
  const raw = fs.readFileSync(path.join(ROOT, "web/.env.local"), "utf8").match(/^AGENT_PRIVATE_KEY=(.+)$/m)?.[1]?.trim();
  if (!raw) throw new Error("agent key missing");
  return raw.startsWith("0x") ? raw : `0x${raw}`;
}

(async () => {
  const pub = createPublicClient({ chain: celo, transport: http("https://forno.celo.org") });
  const owner = privateKeyToAccount(keyFile("thence-owner.key"));
  const agent = privateKeyToAccount(envKey());
  const wallet = createWalletClient({ account: owner, chain: celo, transport: http("https://forno.celo.org") });

  async function send(label, data) {
    const tagged = withTag(data);
    if (!readTag(tagged)?.codes?.includes(TAG)) throw new Error("tag missing");
    const gas = (await pub.estimateGas({ account: owner.address, to: VAULT, data: tagged })) * 5n / 4n;
    const hash = await wallet.sendTransaction({ to: VAULT, data: tagged, gas });
    const rc = await pub.waitForTransactionReceipt({ hash });
    if (rc.status !== "success") throw new Error(`${label} reverted`);
    console.log(label, hash);
    return hash;
  }

  async function waitCap(expected, label) {
    for (let i = 0; i < 30; i++) {
      const card = await pub.readContract({ address: VAULT, abi: vesselAbi, functionName: "cards", args: [OWNER] });
      if (card[0] === expected) {
        console.log(label, "cap", card[0].toString());
        return;
      }
      await sleep(1000);
    }
    throw new Error(`${label}: cap did not reach ${expected}`);
  }

  const setLow = await send(
    "setCard 20",
    encodeFunctionData({ abi: vesselAbi, functionName: "setCard", args: [OWNER, 20n * UNIT, 30] }),
  );
  await waitCap(20n * UNIT, "low");

  let refusal = "unexpected success";
  try {
    await pub.call({
      account: agent.address,
      to: VAULT,
      data: withTag(
        encodeFunctionData({
          abi: vesselAbi,
          functionName: "spend",
          args: [OWNER, VENDOR, 90n * UNIT, memo("design-tool")],
        }),
      ),
    });
  } catch (e) {
    refusal = e?.shortMessage || e?.message || "reverted";
  }
  console.log("refusal:", refusal);

  const reset = await send(
    "setCard 4000",
    encodeFunctionData({ abi: vesselAbi, functionName: "setCard", args: [OWNER, 4000n * UNIT, 30] }),
  );
  await waitCap(4000n * UNIT, "reset");

  const p = path.join(ROOT, "deployments/thence-transactions.json");
  const out = JSON.parse(fs.readFileSync(p, "utf8"));
  out.refusalCheck = { amount: "90", reason: refusal, capLowTx: setLow, resetTx: reset, at: new Date().toISOString() };
  fs.writeFileSync(p, JSON.stringify(out, null, 2) + "\n");
  console.log("saved refusal check");
})().catch((e) => {
  console.error("error:", e.shortMessage || e.message);
  process.exit(1);
});
