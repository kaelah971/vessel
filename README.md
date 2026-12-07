<p align="center">
  <img src="docs/media/brand/mark.svg" alt="Vessel" width="64">
</p>

<h1 align="center">Vessel</h1>

<p align="center">
  <b>An agent that runs a small company's money.</b><br>
  Vessel holds the team's cNGN, buys what the team needs inside a card the owner configures, asks permission when a spend falls outside it, and runs payday. Every write is on Celo, with a receipt.
</p>

<p align="center">
  <a href="https://heyvessel.vercel.app"><img src="https://img.shields.io/badge/live-heyvessel.vercel.app-C9F86A?labelColor=08170F" alt="Live app"></a>
  <a href="https://heyvessel.vercel.app/video/vessel-demo-3min.mp4"><img src="https://img.shields.io/badge/demo-watch%203%20min-FF3B30?labelColor=08170F" alt="Demo video"></a>
  <a href="https://heyvessel.vercel.app/judge"><img src="https://img.shields.io/badge/judge-walk%20the%20demo-C9F86A?labelColor=08170F" alt="Judge walkthrough"></a>
  <a href="https://heyvessel.vercel.app/proof"><img src="https://img.shields.io/badge/receipts-open%20the%20ledger-111111" alt="Proof page"></a>
  <a href="https://github.com/kaelah971/vessel"><img src="https://img.shields.io/badge/repo-kaelah971%2Fvessel-111111" alt="Public repo"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-111111" alt="MIT license"></a>
</p>

<p align="center">
  <img src="docs/media/hero.png" alt="The Vessel home screen" width="100%">
</p>

## Proof, no login

Judges do not need a wallet, an OKX account, a MetaMask account or a persona. The public proof page reads the chain and lists every receipt:

**→ [heyvessel.vercel.app/proof](https://heyvessel.vercel.app/proof)**

The Thence studio is public too: **[/w/0x5d1f…df4](https://heyvessel.vercel.app/w/0x5d1f8726660ce24d67ba990f6f7e08eba3803538fe500b4f584c5d89cdbd9df4)**.

![Proof page](web/public/screens/proof.png)

## The problem

A small studio in Lagos does not have a finance department. It has a founder's debit card, a team group chat, and a Friday payday split across three apps. The card gets screenshotted. The renewal gets missed. The contractor waits for proof.

That is not a niche. Nigeria has **39.7 million MSMEs** — about **97% of businesses**, **half of GDP** and **84% of the workforce** — yet only **4% have access to credit**, and they receive **1% of bank loans** ([World Bank, 2025](https://documents1.worldbank.org/curated/en/099090225133097112/pdf/P511062-f30d8151-eff3-43d9-a8ef-53ba017504d1.pdf), citing SMEDAN/NBS).

The money is already digital. Nigeria received **$92.1 billion** in onchain value in the year to June 2025, nearly triple South Africa; stablecoins are about **43% of Sub-Saharan Africa's crypto volume**, and more than **8% of transferred value** was in transfers under $10,000 — retail, everyday payments, not trading ([Chainalysis](https://www.chainalysis.com/blog/subsaharan-africa-crypto-adoption-2025/); [Milken Institute](https://milkeninstitute.org/content-hub/insights/global-digital-asset-adoption-sub-saharan-africa)).

And the agent is arriving faster than the controls. Gartner expects **40% of enterprise apps to carry task-specific AI agents by the end of 2026**, up from under 5%. Yet in a Bain survey of 150 CFOs at large companies, **77% had unexpected agent costs**, only **30% had agent spending limits**, and only **17% could automatically stop an agent at its limit** ([Gartner](https://www.gartner.com/en/newsroom/press-releases/2025-08-26-gartner-predicts-40-percent-of-enterprise-apps-will-feature-task-specific-ai-agents-by-2026-up-from-less-than-5-percent-in-2025), [Bain](https://www.bain.com/insights/ai-agents-are-spending-are-cfos-in-control/)). Consumers feel it too: **81% of likely AI-agent adopters** would not let an agent spend over $100 without authorization ([YouGov/Visa](https://yougov.com/en-us/articles/53060-reality-checks-talkshow-agentic-ai-shopping-agents-michael-nevski)).

So the small team gets the worst of both worlds: a card that is either too dangerous to hand to an agent, or too dumb to let the agent work.

## How Vessel solves it

Vessel is the missing middle: an onchain treasury the agent can use, with the owner's rules enforced by the contract — not by trust.

1. **The owner sets the rules.** Card cap, one allowlisted vendor, payday cap, one payee. They are written onchain.
2. **The agent spends inside them.** A renewal under the card cap goes through without a prompt. The contract checks the vendor, the cap and the period.
3. **Outside them, nothing moves.** The contract refuses the spend. The agent opens one request, the owner approves, and the agent retries exactly once. A second retry reverts.
4. **Every move leaves a receipt.** The payment, the refusal, the approval and the retry are Celo transactions anyone can open.

That is the answer to the research: not a smarter agent, and not a human approving every click — a spending account where the limits hold even when the agent is wrong. Every Vessel claim below is backed by a live transaction, not a mock.

## The live demo

| Item | Value |
|---|---|
| Vessel contract | `0xdf97…06d9` · 60 cNGN |
| Owner | `0xcA97…CD56` |
| Agent | `0x929E…dc57` · Self Agent ID 267 |
| Card | 100 cNGN / 30 days · 60 remaining, 40 spent |
| Vendor | Domain & tools (the only allowlisted vendor) |
| Payday | 30 cNGN to Ines · cap 200 |
| Altana session | 200 cNGN/day · expires 12 Dec 2026 |
| Attribution | `celo_ea3016c702c6` |
| ERC-8004 | agent 10328 |
| Tests | 19/19 Foundry |

> **The name.** The product is **Vessel**. The Solidity file is still `contracts/Pot.sol` for historical reasons; every product surface calls it the Vessel contract. The earlier contracts at `0x49a4…95f1` (40 cNGN) and `0x584D…c013` (empty) are retired and no screen reads them. Creating a workspace with a connected wallet deploys a `Vessel` from the factory; without a wallet, `/create` still makes a local preview.

### Make your own Vessel

1. Open [`/create`](https://heyvessel.vercel.app/create) and connect a Celo wallet with about 0.5 CELO for gas.
2. Name the workspace and add at least one teammate. The factory deploys a `Vessel` owned by your wallet and records it against your address. Open `/setup` to set the spender, vendor, finance, contractor, card and payday caps. Fund it from the owner wallet’s cNGN, buy cNGN with Naira through the Textile FX link, or claim 20 cNGN of demo credit.
3. Open [`/who`](https://heyvessel.vercel.app/who) and press **Find my workspaces**. The app reads `workspacesOf(owner)` from the factory and shows the new Vessel. The public read-only view is `/w/<factory workspace id>`.

**Meridian Studio is active:** 80 cNGN funded, a 40 cNGN card cap, a 30 cNGN payday cap, and the Vessel's own agent. A 20 cNGN card payment and a 30 cNGN payday are already on its receipt trail, leaving 30 cNGN. Its public read-only view is [`/w/0x06f8970f87e01f3e562afda9e9f950f6621ce9e4b3d660316cafd8e395448e5e`](https://heyvessel.vercel.app/w/0x06f8970f87e01f3e562afda9e9f950f6621ce9e4b3d660316cafd8e395448e5e).

### Thence studio — the current real workspace

| Item | Value |
|---|---|
| Owner | `0xdbfA…8838` |
| Vault | `0xeAEC…6836` |
| Balance | **4,206.652494 cNGN** |
| Card | **4,000 cNGN / 30 days** · 40 spent |
| Payday | **1,000 cNGN / 30 days** · 30 paid to Bright |
| Finance | `0xdbfA…8838` |
| Contractor | Bright · `0x1a39…7A0A` · 30 cNGN paid |
| Public view | [`/w/0x5d1f…df4`](https://heyvessel.vercel.app/w/0x5d1f8726660ce24d67ba990f6f7e08eba3803538fe500b4f584c5d89cdbd9df4) |
| Evidence | [`deployments/vessel-workspace-thence.json`](deployments/vessel-workspace-thence.json) · [`deployments/thence-transactions.json`](deployments/thence-transactions.json) |

Thence studio was created by a fresh owner wallet, funded by a real **CELO → USDT → cNGN** Textile swap, and paid real card spends (20 + 20 cNGN), a 30 cNGN payday to Bright, and a 90 cNGN refusal → owner approval → agent retry. The second 20 cNGN spend ran from a signed wallet session with no second signature prompt.

### Fiat onramp and off-ramp

`/fund` is now an embedded Onstacks ramp. It quotes NGN → cNGN on Celo across providers, locks the selected quote, creates the bank-transfer order, and shows the provider's bank details with live status polling. `/cashout` runs the reverse for a contractor: quote cNGN → NGN, choose the bank, look up the account name, create the payout, then send cNGN to the returned Celo deposit address and poll until the Naira lands.

The Onstacks key stays server-side behind a whitelisted proxy. Both flows run in **Onstacks sandbox** today, so they quote testnet cNGN and no real Naira moves. Sandbox quotes verified: 10,000 NGN → 9,900 cNGN (Stablerails) or 9,871.72 cNGN (Paycrest); 10,000 cNGN → 9,872 NGN (Paycrest) or 9,600 NGN (Stablerails). Creating an order needs Onstacks business verification — tax ID and company documents — so the embedded order step stays sandbox-only until Vessel has a registered entity. Live then switches on with `ONSTACKS_ENV=live`.

Textile's hosted Buy remains the real mainnet path: **[app.textilecredit.com/s/buy?chainId=42220](https://app.textilecredit.com/s/buy?chainId=42220)**. Textile's hosted Withdraw remains the real path for small contractor balances: the Onstacks payout minimum is 1,000 cNGN, and Bright's live balance is 30 cNGN.

A newly created Vessel needs the policy and funding setup; `/setup` now walks through it. Without a connected wallet, `/create` still produces a local preview. One create used 1.84M gas, about 0.37 CELO at current Celo prices.

**Watch it:** [the 3-minute walkthrough](https://heyvessel.vercel.app/video/vessel-demo-3min.mp4) · [download the MP4](https://heyvessel.vercel.app/download)

## The two halves

| | Card | Payday |
|---|---|---|
| Who receives | a vendor | a person |
| What limits it | monthly cap + vendor allowlist | run cap + recipient allowlist |
| When a human appears | over the cap, or an unlisted vendor | over the run cap |
| What it produces | a receipt and who authorised it | a receipt and who authorised it |

An approval is one-shot: a refused spend becomes a request, the owner approves it, the agent retries once, and a second retry reverts `RequestExecuted`. Every write carries `celo_ea3016c702c6`; the balance, card, approval and payday live in the same contract, so the trail is one chain, not four dashboards.

## Walk the demo like a judge

No pass, no wallet, no transaction. Every write screen is opened in **judge mode**, which disables the action.

1. **Start at [`/judge`](https://heyvessel.vercel.app/judge).** It walks the owner, the spender, the treasury and the refusal in about three minutes.
2. **Owner.** Amara sees a 60 cNGN balance, a 100 cNGN card cap and one allowlisted vendor. The 90 cNGN design tool in “Your last call” was refused onchain because only 60 remained.
3. **Spender.** Tobi never sees the balance controls. He opens a 20 cNGN domain renewal, inside the card, and the spend sheet runs in judge mode.
4. **Treasury.** Kofi opens payday: 30 cNGN to Ines, outside the team, with its own cap and its own receipt.
5. **Break it.** The 90 against 60 refusal, the owner approval and the single retry are all on the receipt. The second retry is the revert.
6. **Open the record.** [`/proof`](https://heyvessel.vercel.app/proof) lists every transaction, key grant, revoke, swap, Self gate and x402 bill.
7. **Prefer JSON?** `curl https://heyvessel.vercel.app/api/ledger` returns the ledger; `curl https://heyvessel.vercel.app/api/state` returns the live balance the app reads.

<p align="center">
  <img src="docs/media/judge.png" alt="The Vessel judge walkthrough: owner, spender, treasury and the refusal" width="100%">
  <br><sub>A judge can walk both sides of the same balance without moving money.</sub>
</p>

## The rails

### Altana — the leash

The agent does not hold the owner's key. It holds an Altana session with a **200 cNGN/day** cap, a contract allowlist, an expiry and a one-transaction revoke. The owner can cut it off at any time. The session is what makes an autonomous spender tolerable.

- Grant: [script](scripts/17-altana-live-session.mjs), [live state](deployments/altana-live.json), [tx](https://celoscan.io/tx/0x789107eb742a0adc47aa6482b87ee4b1fd0f9f56ec9b29b51bc43f3eb2d35089)
- Revoke: [script](scripts/11-altana-cap-and-revoke.mjs), [tx](https://celoscan.io/tx/0x523f26c22ba3a1807e0c6064232cf8b100878c7d8236e26166615de0eaeef1c3); the next call was refused before broadcast (`Key hash … is unknown`)
- **Next:** the live grant used the private-key Altana path, not the passkey wallet in the TRD. A passkey + session is a future step; the current Thence studio runs on the Vessel's own agent, not an Altana session.

### Textile — the currency

Thence studio was funded by a **fresh, tagged Textile conversion**:

- **62 CELO → 2.968031 USDT** — [swap tx](https://celoscan.io/tx/0xea855d1c9f7d9988c46aec7f8cdf414596b8bbaff51ac12ca50a451bbadc570c)
- **2.968031 USDT → 4,356.652494 cNGN** — [swap tx](https://celoscan.io/tx/0xc56cd1eaf167b909a5e438673dda3ec516e5281cd48184166e0ae4c17c656d67)
- **Deposit into the Vessel** — [deposit tx](https://celoscan.io/tx/0x395b8344c83baec038ffb449cc77f535ebca0974f417389ee54e1db5a6d137e4)
- Evidence: [`deployments/thence-celo-swap.json`](deployments/thence-celo-swap.json)

The older **1 USD₮ → 1,452.555189 cNGN** swap remains in [`deployments/corridor-fresh.json`](deployments/corridor-fresh.json) as history. The fresh two-hop swap is the current proof; there is no outstanding Textile liquidity gap.

### Self — the human

Unsigned callers get **401 `self_agent_required`**. Signed as Self Agent ID **267**, the agent is served. The same gate protects `/api/agent/spend` and `/api/agent/bill`.

- Gate: [`web/app/api/agent/spend/route.ts`](web/app/api/agent/spend/route.ts) · [`web/lib/self.ts`](web/lib/self.ts)
- Evidence: [`deployments/self-evidence.json`](deployments/self-evidence.json) (`isVerified: true`, `hasHumanProof: true`, passport strength 100)
- **Next:** an approval is not tied to a Self **nullifier**, and the limit is not derived from the agent's identity. The SDK exposes signed agent requests, not a nullifier-bound owner approval.

### x402 — the bill

The same agent pays a real Airtel 50 NGN bill through AbaPay over x402. The facilitator settles in USDT; the receipt sits with every other payment.

- Route: [`web/app/api/agent/bill/route.ts`](web/app/api/agent/bill/route.ts)
- Evidence: [`deployments/x402-gate-402-v2.json`](deployments/x402-gate-402-v2.json) · [settlement](https://celoscan.io/tx/0xfecfee0debec359e3e84e189a0d898c3d732257490e39c0ecff510bdea99fd5f) · **0.03763 USD₮**

### Celo — the receipt

- **ERC-8021:** every Vessel write carries `celo_ea3016c702c6` ([`web/lib/tag.ts`](web/lib/tag.ts)); `/api/proof/:tx` reports `tag.valid`.
- **ERC-8004:** agent `#10328` is registered from the live agent wallet `0x929E…dc57` ([8004scan](https://8004scan.io/agents/celo/10328)).
- **One Vessel per team:** the live demo uses the contract in [`contracts/Pot.sol`](contracts/Pot.sol). The onchain workspace factory is deployed at `0x144cd4e9f232fef5b01bd80b88c2037474e5a179`: `createWorkspace` deploys a `Vessel` owned by the caller, with Self 267 as the agent and cNGN as the token, and records it against the owner's wallet. The app creates from the factory when a wallet is connected and finds workspaces with `workspacesOf(owner)` on `/who`. The **Meridian Studio** workspace is live at `0xbBD311CEBf426D80fd96eae0832FeD3d5c5c7825` with Amara Eze, Tobi Adeyemi, Kofi Mensah and Ines Duarte, funded with 80 cNGN and governed by a 40 cNGN card cap and 30 cNGN payday cap; 30 cNGN remains after its first card payment and payday. **Thence studio** is the current real workspace at `0xeAEC607917A5412F6f71C9ea5e0D6c84A8246836`, owned by `0xdbfA…8838`, with 4,226.652494 cNGN, a 4,000 cNGN card cap, a 1,000 cNGN payday cap, and Bright as the contractor. The three earlier factory records are retired from the app; their chain history stays onchain. Any new Vessel can use the same `/setup` flow: the owner wallet sets the policy, assigns a finance wallet, and funds it from its own cNGN, the in-app Naira ramp, or the one-time demo credit. A companion [`VesselRoles`](contracts/VesselRoles.sol) registry at `0x08f9f1cd6542d1a399f43952e447a3b449559f3f` stores the finance wallet; payday on a non-demo workspace can be signed by finance or the owner.

### `buy` — the next data purchase

A spend should not start with a blind guess. The [roadmap](ROADMAP.md) adds a pre-spend data check through [buy](https://usebuy.ai): a live domain price, a merchant screen, a bill catalogue or a browser confirmation, paid per request over x402. The card still enforces the cap. **Next, not integrated.**

## The receipt trail

| What happened | Open the proof | Where it lives |
|---|---|---|
| A card is a cap plus a vendor allowlist, enforced onchain | Vessel `cards` / `allowed`; the 90 cNGN spend reverts `OverCap` | [`contracts/Pot.sol`](contracts/Pot.sol), [`web/lib/chain.ts`](web/lib/chain.ts) |
| A refusal is not a payment | [refusal](https://celoscan.io/tx/0x023fc10aad576a1d4d2a43f5bace065cba59e3d6d9827bb883ed0d545f7c4d92) → [request](https://celoscan.io/tx/0x44129133c5782d639bfbcaad6070c1dffbae03124f0f7e3fbfb59af1fc59363d) | [`web/lib/chain.ts`](web/lib/chain.ts) |
| The owner approves; the agent retries exactly once | [approve](https://celoscan.io/tx/0xd6ec847306671d8439f14897b7df9854edb2f9695c63dbb9f81872102ec6ade3) → [retry](https://celoscan.io/tx/0xa6a52eaba08499fd51b645c59dba05352afd5385a574395b26db7248680080a1) | [`contracts/Pot.sol`](contracts/Pot.sol) |
| Payday reaches outside the team | [30 cNGN to Ines](https://celoscan.io/tx/0xeaf961871b860835e1f1d44136944c454310f57f7842cf58849453a4a3895435) | [`web/app/payday/page.tsx`](web/app/payday/page.tsx) |
| The agent has a capped session, not the owner key | [grant](https://celoscan.io/tx/0x789107eb742a0adc47aa6482b87ee4b1fd0f9f56ec9b29b51bc43f3eb2d35089), [revoke](https://celoscan.io/tx/0x523f26c22ba3a1807e0c6064232cf8b100878c7d8236e26166615de0eaeef1c3) | [`deployments/altana-live.json`](deployments/altana-live.json) |
| Textile turns USD₮ into cNGN | [1 USD₮ → 1,452.555189 cNGN](https://celoscan.io/tx/0xbde9d782676ce0a68005f85f9001c0d8bca599d873c0b98c3ab0d1a25216739c) | [`deployments/corridor-fresh.json`](deployments/corridor-fresh.json) |
| Fresh Textile two-hop swap funds Thence | [62 CELO → 2.968031 USDT](https://celoscan.io/tx/0xea855d1c9f7d9988c46aec7f8cdf414596b8bbaff51ac12ca50a451bbadc570c) → [4,356.652494 cNGN](https://celoscan.io/tx/0xc56cd1eaf167b909a5e438673dda3ec516e5281cd48184166e0ae4c17c656d67) → [deposit](https://celoscan.io/tx/0x395b8344c83baec038ffb449cc77f535ebca0974f417389ee54e1db5a6d137e4) | [`deployments/thence-celo-swap.json`](deployments/thence-celo-swap.json) |
| Thence card payment | [20 cNGN to Domain & tools](https://celoscan.io/tx/0x4efebfe1d4fe729b5dfe0535f5022e6b4309b847d3d6f1e9eb047f8728748599) | [`deployments/thence-transactions.json`](deployments/thence-transactions.json) |
| Thence payday to Bright | [30 cNGN](https://celoscan.io/tx/0xd048bafabf1f8bea5b134ce55b42067f3f6f23ebbdf526b0e16026fc4b3cbd02) | [`deployments/thence-transactions.json`](deployments/thence-transactions.json) |
| Thence refusal → approval → retry | [request](https://celoscan.io/tx/0x990c2638910e3d1f8838a426515099f70069298a2484377f3af74bf843aae94f) → [approve](https://celoscan.io/tx/0xfd3892e9c4e2e140571c0376c168f822e91e42b54af865be9e542f382eff7df6) → [retry](https://celoscan.io/tx/0x32c6c7e4bcd494b60ebc7d72ec25327cdf4a048204b5171f7037b7a0c0c42f1e) | [`deployments/thence-transactions.json`](deployments/thence-transactions.json) |
| Self refuses unsigned agents and serves 267 | 401 `self_agent_required` → 200 signed | [`deployments/self-evidence.json`](deployments/self-evidence.json) |
| x402 pays a real bill | [Airtel 50 NGN · 0.03763 USD₮](https://celoscan.io/tx/0xfecfee0debec359e3e84e189a0d898c3d732257490e39c0ecff510bdea99fd5f) | [`web/app/api/agent/bill/route.ts`](web/app/api/agent/bill/route.ts) |

## How the money moves

```mermaid
flowchart LR
  O[Owner] --> V[Vessel · cNGN]
  A[Agent · Self 267] --> V
  V --> M[Allowlisted vendor]
  V --> C[Contractor outside the team]
  A --> AL[Altana session]
  A --> FX[Textile FX]
  A --> X4[x402 · AbaPay]
  A -. roadmap .-> B[buy data]
  V --> R[Onchain receipts]
```

One `spend` or `pay` call is the only way out. [`web/lib/policy.ts`](web/lib/policy.ts) runs before every adapter; [`contracts/Pot.sol`](contracts/Pot.sol) enforces the same caps a second time. The UI reads the live Vessel through [`web/lib/chain.ts`](web/lib/chain.ts). Workspace data lives in [`web/lib/workspaces.ts`](web/lib/workspaces.ts); a workspace created with a wallet points at its factory vault and its state is read from that address.

The full walkthrough is in [ARCHITECTURE.md](ARCHITECTURE.md).

## What the chain refuses

- **Spending past the cap.** `OverCap` reverts the card.
- **Paying an unlisted vendor.** `VendorNotAllowed` reverts the card.
- **Paying an unlisted contractor.** `PayeeNotAllowed` reverts payday.
- **Spending a dead key.** A revoked Altana session fails before broadcast.
- **Approving twice.** `RequestExecuted` reverts the second retry.
- **Breaking the payday cap.** `PaydayOverCap` reverts the run.
- **Moving money from a preview workspace.** The preview never calls the chain; judge mode disables the write screens.
- **The demo caveat.** `/api/approve` signs with the demo owner key on the server. A production build should require the owner's wallet signature; the agent key is separate.

The full security note is in [SECURITY.md](SECURITY.md).

## Run the demo

```bash
cd web
npm install
npm run dev
```

The app runs at `http://localhost:3000`; `npm run build` in `web` is the production build.

The root scripts use `viem` and `solc` for the mainnet proofs:

```bash
npm install
node scripts/deploy.js
node scripts/17-altana-live-session.mjs
node scripts/11-altana-cap-and-revoke.mjs
```

Contracts: `forge test` runs the 19 Foundry tests if Foundry is installed; the recorded result is **19/19 pass**.

Environment names (values are yours):

| Group | Names |
|---|---|
| Vessel contract | `POT_ADDRESS`, `MEMBER_ADDRESS`, `VENDOR_ADDRESS`, `PAYEE_ADDRESS` |
| Keys | `AGENT_PRIVATE_KEY`, `OWNER_PRIVATE_KEY`, `VENDOR_PRIVATE_KEY` (demo faucet only), `SESSION_SECRET` |
| Ramp | `ONSTACKS_API_KEY`, `ONSTACKS_ENV` (`sandbox` or `live`) |
| Celo | `CELO_RPC`, `ATTRIBUTION_TAG` |
| Altana | `ALTANA_WALLET_ADDRESS` |
| Hosted only | `VERCEL_OIDC_TOKEN` |

Without the keys the app still reads the live Vessel; write routes return an error.

## Repo map

- `contracts/`: the Vessel contract (`Pot.sol`), `VesselFactory.sol`, `VesselRoles.sol` and the ABIs.
- `scripts/`: deployment, Altana, Textile swaps, Thence studio, x402 and proof capture.
- `deployments/`: machine-readable evidence, including [`vessel-workspace-thence.json`](deployments/vessel-workspace-thence.json).
- `web/`: Next.js app, API routes, UI, `/setup`, `/fund`, `/cashout`, `/w/[id]`, screenshots and the demo video.
- `brand/`: the mark, wordmark, lockups, app icons and the brand kit.
- `docs/media/`: README images.
- `EVIDENCE.md`: the full historical archive, including earlier contract builds.
- `SECURITY.md`: what is protected and what is not.

## What is next

Nothing on the current studio is blocked. These are the next improvements, not missing pieces of the demo:

- **Onstacks live:** the embedded `/fund` and `/cashout` flows are wired and running in sandbox: quotes, quote lock, bank lookup, order creation and status polling. Live needs a registered business and Onstacks verification (tax ID and company documents). Until then the embedded ramp stays a sandbox quote demo, and Textile handles real money.
- **Small-balance payouts:** the embedded payout starts at 1,000 cNGN, so Bright's 30 cNGN still uses Textile's hosted Withdraw. Batching or operator-assisted payouts for smaller balances is next.
- **Per-seat accounts:** `/who` now has wallet sign-in with a signed HttpOnly session. Seats are locked to their wallets: owner, spender, finance and contractor. Spend and payday accept the session, with a per-action signature as the fallback. Live proof: [a session-authorised 20 cNGN card payment](https://celoscan.io/tx/0x4e446b7537f7352fbdc7c2e4feab45411224357ac428fd6fbdc6d01075f2f905) after one sign-in. Account recovery and a full per-person profile are next.
- **Passkey Altana grant:** the live grant used the private-key path.
- **Self-nullifier approval and identity-derived limit:** the SDK exposes signed agent requests, not a nullifier-bound owner approval.
- **Agent Vault:** attempted and recorded; **not claimed**.
- **`buy`:** on the roadmap; not integrated.

## Built for

Agents Open for Business · Celo · 2026. The full historical record is in [EVIDENCE.md](EVIDENCE.md).

## License

[MIT](LICENSE)
