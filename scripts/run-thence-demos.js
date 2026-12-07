const fs = require("fs");
const path = require("path");
const {
  createPublicClient,
  createWalletClient,
  http,
  encodeFunctionData,
  parseEventLogs,
  parseUnits,
  formatUnits,
  formatEther,
  stringToHex,
} = require("viem");
const { privateKeyToAccount, generatePrivateKey } = require("viem/accounts");
const { celo } = require("viem/chains");
const { TAG, withTag, readTag } = require("../shared/tag");

const ROOT = path.resolve(__dirname, "..");
const RPC = "https://forno.celo.org";
const VAULT = "0xeAEC607917A5412F6f71C9ea5e0D6c84A8246836";
const OWNER = "0xdbfA535e6E0f77ff68e941eB52a9A3D9224D8838";
const VENDOR = "0x46e907cf4695797F3e41300Aa9505F797D5Ce962";
const DEMO_PAYEE = "0x09455A618c25d8d14Bcc254Ab2d114f41F49328d";
const CNGN = "0xF6829D7393dAe24509eb1E52eE8e572e2E271a4f";
const vesselAbi = JSON.parse(fs.readFileSync(path.join(ROOT, "contracts/Vessel.abi.json"), "utf8"));
const UNIT = 1_000_000n;
const memo = (s) => stringToHex(s, { size: 32 });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function keyFile(file) {
  const raw = fs.readFileSync(path.join(ROOT, `.keys/${file}`), "utf8").trim();
  return raw.startsWith("0x") ? raw : `0x${raw}`;
}

function envKey() {
  const env = fs.readFileSync(path.join(ROOT, "web/.env.local"), "utf8");
  const raw = env.match(/^AGENT_PRIVATE_KEY=(.+)$/m)?.[1]?.trim();
  if (!raw) throw new Error("AGENT_PRIVATE_KEY missing");
  return raw.startsWith("0x") ? raw : `0x${raw}`;
}

(async () => {
  const pub = createPublicClient({ chain: celo, transport: http(RPC) });
  const wallet = (account) => createWalletClient({ account, chain: celo, transport: http(RPC) });
  const owner = privateKeyToAccount(keyFile("thence-owner.key"));
  const agent = privateKeyToAccount(envKey());

  const brightPath = path.join(ROOT, ".keys/bright.key");
  let bright;
  if (fs.existsSync(brightPath)) {
    const raw = fs.readFileSync(brightPath, "utf8").trim();
    bright = privateKeyToAccount(raw.startsWith("0x") ? raw : `0x${raw}`);
  } else {
    const pk = generatePrivateKey();
    bright = privateKeyToAccount(pk);
    fs.writeFileSync(brightPath, pk + "\n");
  }
  console.log("bright wallet:", bright.address);

  async function send(account, to, data, label, gasOverride) {
    const tagged = withTag(data);
    if (!readTag(tagged)?.codes?.includes(TAG)) throw new Error(`${label}: tag missing`);
    const gas = gasOverride || (await pub.estimateGas({ account: account.address, to, data: tagged })) * 5n / 4n;
    const hash = await wallet(account).sendTransaction({ to, data: tagged, gas });
    const rc = await pub.waitForTransactionReceipt({ hash });
    if (rc.status !== "success") throw new Error(`${label}: reverted ${hash}`);
    const tx = await pub.getTransaction({ hash });
    if (!readTag(tx.input)?.codes?.includes(TAG)) throw new Error(`${label}: mined tag missing`);
    console.log(label.padEnd(18), hash, "block", rc.blockNumber.toString(), "gas", rc.gasUsed.toString());
    return { hash, receipt: rc };
  }

  // Bright gets a little gas so he can move the cNGN later.
  if ((await pub.getBalance({ address: bright.address })) < parseUnits("0.05", 18)) {
    const hash = await wallet(owner).sendTransaction({ to: bright.address, value: parseUnits("0.12", 18) });
    const rc = await pub.waitForTransactionReceipt({ hash });
    if (rc.status !== "success") throw new Error("bright gas funding failed");
    console.log("bright gas         ", hash);
  }

  // Contractor seat -> Bright. Remove the old demo payee.
  await send(owner, VAULT, encodeFunctionData({ abi: vesselAbi, functionName: "setPayee", args: [bright.address, true] }), "setPayee bright");
  await send(owner, VAULT, encodeFunctionData({ abi: vesselAbi, functionName: "setPayee", args: [DEMO_PAYEE, false] }), "unset demo payee");

  // 1. Card spend.
  const spend = await send(
    agent,
    VAULT,
    encodeFunctionData({
      abi: vesselAbi,
      functionName: "spend",
      args: [OWNER, VENDOR, 20n * UNIT, memo("domain-renewal")],
    }),
    "spend 20",
  );

  // 2. Payday to Bright.
  const payday = await send(
    agent,
    VAULT,
    encodeFunctionData({
      abi: vesselAbi,
      functionName: "pay",
      args: [bright.address, 30n * UNIT, memo("contractor-payday")],
    }),
    "payday 30",
  );
  for (let i = 0; i < 20; i++) {
    const bal = await pub.readContract({
      address: CNGN,
      abi: [{ type: "function", name: "balanceOf", inputs: [{ type: "address" }], outputs: [{ type: "uint256" }], stateMutability: "view" }],
      functionName: "balanceOf",
      args: [bright.address],
    });
    if (bal >= 30n * UNIT) {
      console.log("bright cNGN", formatUnits(bal, 6));
      break;
    }
    await sleep(1000);
  }

  // 3. Refusal + approval: lower the card cap, refuse 90, request, approve, retry.
  await send(owner, VAULT, encodeFunctionData({ abi: vesselAbi, functionName: "setCard", args: [OWNER, 20n * UNIT, 30] }), "setCard 20");
  const overData = encodeFunctionData({
    abi: vesselAbi,
    functionName: "spend",
    args: [OWNER, VENDOR, 90n * UNIT, memo("design-tool")],
  });
  let refusal = "unknown";
  try {
    await pub.call({ account: agent.address, to: VAULT, data: withTag(overData) });
    refusal = "unexpected success";
  } catch (e) {
    refusal = e?.shortMessage || e?.message || "reverted";
  }
  console.log("refusal reason:", refusal);

  const request = await send(
    agent,
    VAULT,
    encodeFunctionData({
      abi: vesselAbi,
      functionName: "requestSpend",
      args: [OWNER, VENDOR, 90n * UNIT, memo("design-tool")],
    }),
    "request 90",
  );
  const requested = parseEventLogs({ abi: vesselAbi, eventName: "ApprovalRequested", logs: request.receipt.logs });
  const requestId = requested[0]?.args.id;
  if (!requestId) throw new Error("request id not found");
  console.log("request id", requestId);

  const approve = await send(owner, VAULT, encodeFunctionData({ abi: vesselAbi, functionName: "approve", args: [requestId] }), "approve");
  const retry = await send(agent, VAULT, encodeFunctionData({ abi: vesselAbi, functionName: "retry", args: [requestId] }), "retry");

  // Put the card back to a normal cap for the funded balance.
  await send(owner, VAULT, encodeFunctionData({ abi: vesselAbi, functionName: "setCard", args: [OWNER, 4000n * UNIT, 30] }), "setCard 4000");

  const [balance, cardRaw, spent, remaining, paydayCap, paydaySpent, payeeOk, brightBalance] = await Promise.all([
    pub.readContract({ address: VAULT, abi: vesselAbi, functionName: "balance" }),
    pub.readContract({ address: VAULT, abi: vesselAbi, functionName: "cards", args: [OWNER] }),
    pub.readContract({ address: VAULT, abi: vesselAbi, functionName: "spent", args: [OWNER] }),
    pub.readContract({ address: VAULT, abi: vesselAbi, functionName: "remaining", args: [OWNER] }),
    pub.readContract({ address: VAULT, abi: vesselAbi, functionName: "paydayCap" }),
    pub.readContract({ address: VAULT, abi: vesselAbi, functionName: "paydaySpent" }),
    pub.readContract({ address: VAULT, abi: vesselAbi, functionName: "payees", args: [bright.address] }),
    pub.readContract({
      address: CNGN,
      abi: [{ type: "function", name: "balanceOf", inputs: [{ type: "address" }], outputs: [{ type: "uint256" }], stateMutability: "view" }],
      functionName: "balanceOf",
      args: [bright.address],
    }),
  ]);
  const card = { cap: formatUnits(cardRaw[0], 6), active: cardRaw[3] };
  const out = {
    owner: OWNER,
    vault: VAULT,
    bright: { address: bright.address, keyFile: ".keys/bright.key", cngn: formatUnits(brightBalance, 6) },
    spend: { amount: "20", tx: spend.hash },
    payday: { amount: "30", tx: payday.hash },
    refusal: {
      requestedAmount: "90",
      reason: refusal,
      requestId,
      requestTx: request.hash,
      approveTx: approve.hash,
      retryTx: retry.hash,
    },
    final: {
      balance: formatUnits(balance, 6),
      card,
      spent: formatUnits(spent, 6),
      remaining: formatUnits(remaining, 6),
      paydayCap: formatUnits(paydayCap, 6),
      paydaySpent: formatUnits(paydaySpent, 6),
      payeeOk,
      ownerCelo: formatEther(await pub.getBalance({ address: OWNER })),
    },
    completedAt: new Date().toISOString(),
  };
  fs.writeFileSync(path.join(ROOT, "deployments/thence-transactions.json"), JSON.stringify(out, null, 2) + "\n");

  const workspacePath = path.join(ROOT, "deployments/vessel-workspace-thence.json");
  const ws = JSON.parse(fs.readFileSync(workspacePath, "utf8"));
  ws.payee = bright.address;
  ws.bright = { address: bright.address, keyFile: ".keys/bright.key" };
  ws.transactions = {
    spend: spend.hash,
    payday: payday.hash,
    refusalRequest: request.hash,
    approve: approve.hash,
    retry: retry.hash,
  };
  fs.writeFileSync(workspacePath, JSON.stringify(ws, null, 2) + "\n");
  console.log("saved deployments/thence-transactions.json");
  console.log(JSON.stringify(out.final, null, 2));
})().catch((e) => {
  console.error("error:", e.shortMessage || e.message);
  process.exit(1);
});
