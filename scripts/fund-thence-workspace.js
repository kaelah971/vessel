const fs = require("fs");
const path = require("path");
const { createPublicClient, createWalletClient, http, encodeFunctionData, parseAbi, parseUnits, formatEther, formatUnits } = require("viem");
const { privateKeyToAccount } = require("viem/accounts");
const { celo } = require("viem/chains");
const { TAG, withTag, readTag } = require("../shared/tag");

const ROOT = path.resolve(__dirname, "..");
const RPC = "https://forno.celo.org";
const VAULT = "0xeAEC607917A5412F6f71C9ea5e0D6c84A8246836";
const WORKSPACE_ID = "0x5d1f8726660ce24d67ba990f6f7e08eba3803538fe500b4f584c5d89cdbd9df4";
const OWNER = "0xdbfA535e6E0f77ff68e941eB52a9A3D9224D8838";
const CNGN = "0xF6829D7393dAe24509eb1E52eE8e572e2E271a4f";
const FUND = parseUnits("60", 6);

const vesselAbi = JSON.parse(fs.readFileSync(path.join(ROOT, "contracts/Vessel.abi.json"), "utf8"));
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
    return hash;
  }

  if ((await pub.getBalance({ address: vendor.address })) < parseUnits("0.3", 18)) {
    const hash = await wallet(gasFunder).sendTransaction({ to: vendor.address, value: parseUnits("0.3", 18) });
    const rc = await pub.waitForTransactionReceipt({ hash });
    if (rc.status !== "success") throw new Error("vendor gas funding failed");
    console.log("funded vendor gas ", hash);
    await new Promise((r) => setTimeout(r, 7000));
  }

  const approve = await send(
    vendor,
    CNGN,
    encodeFunctionData({ abi: erc20Abi, functionName: "approve", args: [VAULT, FUND] }),
    "approve cNGN",
  );
  const deposit = await send(
    vendor,
    VAULT,
    encodeFunctionData({ abi: vesselAbi, functionName: "deposit", args: [FUND] }),
    "deposit cNGN",
  );

  fs.writeFileSync(
    path.join(ROOT, "deployments/vessel-workspace-thence.json"),
    JSON.stringify(
      {
        name: "Thence studio",
        workspaceId: WORKSPACE_ID,
        vault: VAULT,
        owner: OWNER,
        ownerKeyFile: ".keys/thence-owner.key",
        seats: [
          { id: 0, name: "Blossom", role: "Founder" },
          { id: 1, name: "Mike", role: "Product lead" },
          { id: 2, name: "Abundance", role: "Treasury lead" },
          { id: 3, name: "Bright", role: "Copywriter" },
        ],
        card: { cap: "40", periodDays: 30 },
        payday: { cap: "30", periodDays: 30 },
        funded: "60",
        vendor: "0x46e907cf4695797F3e41300Aa9505F797D5Ce962",
        payee: "0x09455A618c25d8d14Bcc254Ab2d114f41F49328d",
        tag: TAG,
        steps: {
          createWorkspace: "0xdc1d32e29b8248ad29d3b34c4bcdddfdaaa01edc111bf2e33c7a630718d06ed0",
          setFinance: "0x2e07392d8e8686ba2e77502a3a0c67a8258de263f721a984c0ae9635fad68166",
          setCard: "0xebc6ac180e8a6fd5fbc3dd453cc9dd511b128c0e94b7deaf1630ffb2905c5808",
          setVendor: "0x7b03afb721e3a8db324058e2b6b305334a97715011640e73252d226167c8db52",
          setPaydayCap: "0x12e9d0d7062d1ce5212d8bbd6dd7f548381b53e451f34c27bb0293423f220e1b",
          setPayee: "0x4c5edc788d7de20c343f618254a3df5e70e4a3da9ebbcfde8fd5457556473c87",
          approve,
          deposit,
        },
        createdAt: new Date().toISOString(),
      },
      null,
      2,
    ) + "\n",
  );
  console.log("saved deployments/vessel-workspace-thence.json");
  console.log("vault cNGN", formatUnits(await pub.readContract({ address: CNGN, abi: erc20Abi, functionName: "balanceOf", args: [VAULT] }), 6));
  console.log("owner CELO", formatEther(await pub.getBalance({ address: OWNER })));
  console.log("vendor CELO", formatEther(await pub.getBalance({ address: vendor.address })));
})().catch((e) => {
  console.error("error:", e.shortMessage || e.message);
  process.exit(1);
});
