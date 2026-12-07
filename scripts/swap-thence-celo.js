const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const {
  createPublicClient,
  createWalletClient,
  http,
  encodeFunctionData,
  parseAbi,
  formatUnits,
  formatEther,
} = require("viem");
const { privateKeyToAccount } = require("viem/accounts");
const { celo } = require("viem/chains");
const { TAG, withTag, readTag } = require("../shared/tag");

const ROOT = path.resolve(__dirname, "..");
const RPC = "https://forno.celo.org";
const CNGN = "0xF6829D7393dAe24509eb1E52eE8e572e2E271a4f";
const USDT = "0x48065fbBE25f71C9282ddf5e1cD6D6A887483D5e";
const CELO = "0x471EcE3750Da237f93B8E339c536989b8978a438";
const VAULT = "0xeAEC607917A5412F6f71C9ea5e0D6c84A8246836";
const SELL_CELO = 62n * 10n ** 18n; // keep a gas buffer
const vesselAbi = JSON.parse(fs.readFileSync(path.join(ROOT, "contracts/Vessel.abi.json"), "utf8"));
const erc20Abi = parseAbi([
  "function approve(address,uint256) returns (bool)",
  "function balanceOf(address) view returns (uint256)",
]);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function keyFile(file) {
  const raw = fs.readFileSync(path.join(ROOT, `.keys/${file}`), "utf8").trim();
  return raw.startsWith("0x") ? raw : `0x${raw}`;
}

(async () => {
  const owner = privateKeyToAccount(keyFile("thence-owner.key"));
  const pub = createPublicClient({ chain: celo, transport: http(RPC) });
  const wallet = createWalletClient({ account: owner, chain: celo, transport: http(RPC) });

  async function quote(sellToken, buyToken, sellAmount, label) {
    for (let i = 0; i < 8; i++) {
      const nonce = "0x" + crypto.randomBytes(32).toString("hex");
      const issuedAt = Date.now();
      const signature = await owner.signTypedData({
        domain: { name: "Textile Taker Control", version: "1", chainId: 42220 },
        types: {
          TakerControl: [
            { name: "taker", type: "address" },
            { name: "chainId", type: "uint256" },
            { name: "nonce", type: "bytes32" },
            { name: "issuedAt", type: "uint256" },
          ],
        },
        primaryType: "TakerControl",
        message: { taker: owner.address, chainId: 42220n, nonce, issuedAt: BigInt(issuedAt) },
      });
      const res = await fetch("https://api.textilecredit.com/v2/rfq/request", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          chainId: 42220,
          sellToken,
          buyToken,
          sellAmount: sellAmount.toString(),
          taker: owner.address,
          takerProof: { nonce, issuedAt, signature },
        }),
      });
      const body = await res.json();
      const data = body.data || body;
      console.log(`${label} quote ${i + 1}: HTTP ${res.status}${data.quote ? " QUOTE" : ""}`);
      if (res.ok && data.quote) return data;
      console.log(JSON.stringify(body).slice(0, 700));
      const retry = body?.error?.details?.retryAfterMs;
      await sleep(retry ? Math.min(Number(retry) + 500, 60000) : 2500);
    }
    throw new Error(`${label}: no quote`);
  }

  async function send(label, to, data) {
    const tagged = withTag(data);
    if (!readTag(tagged)?.codes?.includes(TAG)) throw new Error(`${label}: tag missing`);
    const gas = (await pub.estimateGas({ account: owner.address, to, data: tagged })) * 5n / 4n;
    const hash = await wallet.sendTransaction({ to, data: tagged, gas });
    const rc = await pub.waitForTransactionReceipt({ hash });
    if (rc.status !== "success") throw new Error(`${label}: reverted ${hash}`);
    const tx = await pub.getTransaction({ hash });
    if (!readTag(tx.input)?.codes?.includes(TAG)) throw new Error(`${label}: mined tag missing`);
    console.log(label.padEnd(16), hash, "block", rc.blockNumber.toString(), "gas", rc.gasUsed.toString());
    return { hash, blockNumber: rc.blockNumber.toString(), gasUsed: rc.gasUsed.toString() };
  }

  async function balance(token, address) {
    return pub.readContract({ address: token, abi: erc20Abi, functionName: "balanceOf", args: [address] });
  }

  async function waitBalance(token, address, predicate, label, attempts = 30) {
    let last = 0n;
    for (let i = 0; i < attempts; i++) {
      last = await balance(token, address);
      if (predicate(last)) return last;
      await sleep(2000);
    }
    throw new Error(`${label}: balance not reached (${last})`);
  }

  const startCelo = await pub.getBalance({ address: owner.address });
  console.log("owner", owner.address, "CELO", formatEther(startCelo));
  if (startCelo <= SELL_CELO) throw new Error("not enough CELO");

  const first = await quote(CELO, USDT, SELL_CELO, "CELO->USDT");
  const q1 = first.quote;
  console.log("q1 sell", q1.sellAmount, "buy", q1.buyAmount, "spender", q1.spender);
  const approve1 = await send("approve CELO", first.transactions.approval.to, first.transactions.approval.data);
  const swap1 = await send("swap CELO", first.transactions.swap.to, first.transactions.swap.data);
  const usdtAfter = await waitBalance(USDT, owner.address, (b) => b > 0n, "USDT");
  console.log("USDT received", formatUnits(usdtAfter, 6));

  const second = await quote(USDT, CNGN, usdtAfter, "USDT->cNGN");
  const q2 = second.quote;
  console.log("q2 sell", q2.sellAmount, "buy", q2.buyAmount, "spender", q2.spender);
  const approve2 = await send("approve USDT", second.transactions.approval.to, second.transactions.approval.data);
  const swap2 = await send("swap USDT", second.transactions.swap.to, second.transactions.swap.data);
  const cngnAfter = await waitBalance(CNGN, owner.address, (b) => b > 0n, "cNGN");
  console.log("cNGN received", formatUnits(cngnAfter, 6));

  const depositAmount = cngnAfter;
  const approve3 = await send(
    "approve cNGN",
    CNGN,
    encodeFunctionData({ abi: erc20Abi, functionName: "approve", args: [VAULT, depositAmount] }),
  );
  const deposit = await send(
    "deposit",
    VAULT,
    encodeFunctionData({ abi: vesselAbi, functionName: "deposit", args: [depositAmount] }),
  );
  const vaultBalance = await waitBalance(CNGN, VAULT, (b) => b > 10_000_000n, "vault cNGN");

  const endCelo = await pub.getBalance({ address: owner.address });
  const out = {
    owner: owner.address,
    vault: VAULT,
    celoSold: formatEther(SELL_CELO),
    quote1: { buyAmount: q1.buyAmount, tx: swap1.hash, approve: approve1.hash },
    usdtReceived: formatUnits(usdtAfter, 6),
    quote2: { buyAmount: q2.buyAmount, tx: swap2.hash, approve: approve2.hash },
    cngnReceived: formatUnits(cngnAfter, 6),
    deposit: { amount: formatUnits(depositAmount, 6), tx: deposit.hash, approve: approve3 },
    celoRemaining: formatEther(endCelo),
    vaultBalance: formatUnits(vaultBalance, 6),
    tag: TAG,
    completedAt: new Date().toISOString(),
  };
  fs.writeFileSync(path.join(ROOT, "deployments/thence-celo-swap.json"), JSON.stringify(out, null, 2) + "\n");
  console.log("saved deployments/thence-celo-swap.json");
  console.log("final", JSON.stringify({ celoRemaining: out.celoRemaining, cngnReceived: out.cngnReceived, vaultBalance: out.vaultBalance }, null, 2));
})().catch((e) => {
  console.error("error:", e.shortMessage || e.message);
  process.exit(1);
});
