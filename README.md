<p align="center">
  <img src="docs/media/brand/mark.svg" alt="Vessel" width="64">
</p>

<h1 align="center">Vessel</h1>

<p align="center">
  <b>One pot. One agent. Two rules.</b><br>
  A small team's money on Celo: a card for buying, a payday for paying people, and an agent that works inside rules the chain enforces.
</p>

<p align="center">
  <a href="https://heyvessel.vercel.app"><img src="https://img.shields.io/badge/live-heyvessel.vercel.app-C9F86A?labelColor=08170F" alt="Live app"></a>
  <a href="https://heyvessel.vercel.app/video/vessel-demo-3min.mp4"><img src="https://img.shields.io/badge/demo-watch%203%20min-FF3B30?labelColor=08170F" alt="Demo video"></a>
  <a href="https://heyvessel.vercel.app/judge"><img src="https://img.shields.io/badge/try%20it-as%20a%20judge-C9F86A?labelColor=08170F" alt="Try it as a judge"></a>
  <a href="https://heyvessel.vercel.app/proof"><img src="https://img.shields.io/badge/proof-every%20payment%20on%20chain-111111" alt="Proof page"></a>
  <a href="https://loops.house"><img src="https://img.shields.io/badge/built%20for-Celo%20Agents%20Open%20for%20Business-FCFF52?labelColor=08170F" alt="Built for Celo Agents Open for Business"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-111111" alt="MIT license"></a>
</p>

<p align="center">
  <img src="docs/media/hero.png" alt="The Vessel home page" width="100%">
</p>

A small studio in Lagos runs on the founder's card. It gets screenshotted into the team group. No limit, no record, no idea who said yes. A subscription lapses on a Friday, the site goes down, and payday is split across three apps while the contractor waits for proof.

Vessel gives that team one pot, one agent, and two rules: **a card for buying** and **a payday for paying people**. The owner sets the rules onchain. The agent spends inside them without asking; outside them the chain refuses, nothing moves, the owner approves, and the agent retries exactly once. Every write carries the Celo attribution tag and leaves a receipt.

**Watch the 3-minute demo:** [vessel-demo-3min.mp4](https://heyvessel.vercel.app/video/vessel-demo-3min.mp4), a read-only walkthrough of the live onchain demo. A [silent 90-second cut](https://heyvessel.vercel.app/video/vessel-demo.mp4) is also available.

> **What is real, in one box**
>
> Pot #3 and every money movement are on Celo mainnet. The card, the refusal, the approval, the retry, the payday, the Altana key, the Textile swap, the Self gate and the x402 bill all have a transaction or a live endpoint.
>
> **One live Pot.** The app reads Pot #3 (`0xdf97…06d9`, 60 cNGN). Pot #2 (`0x49a4…95f1`, 40 cNGN) is retired and no UI reads it; Pot #1 is empty. Workspace creation does not deploy a Pot.
>
> The **demo workspace** is the onchain product. **Workspace creation** is a browser-local preview: it adds seats and names, never moves funds, and is clearly labelled. An onchain workspace factory is on the [roadmap](ROADMAP.md).
>
> Three tracks are claimed: **Altana**, **Corridors (Textile FX)** and **Self Agent ID**. Agent Vault was attempted and is **not claimed**. The exact remaining gaps are in [Hackathon status](#hackathon-status) and the full historical record is in [EVIDENCE.md](EVIDENCE.md).

## Judges: start here

No pass is needed. Every write is disabled in judge mode, so you can click through without moving money.

| Path | What you see | Minutes |
|---|---|---|
| [/judge](https://heyvessel.vercel.app/judge), step 1 | You are the owner. Amara's home: 60 cNGN pot, 100 cNGN card cap, one allowlisted vendor. Open the 90 cNGN refusal receipt. | 1 |
| [/judge](https://heyvessel.vercel.app/judge), step 2 | You are the spender. Tobi opens the spend sheet for a 20 cNGN domain renewal; it is inside the card and needs no approval. The sheet is in judge mode. | 1 |
| [/judge](https://heyvessel.vercel.app/judge), step 3 | You are the treasury. Kofi opens payday: 30 cNGN to Ines, outside the team, with its own cap and receipt. | 0.5 |
| [/judge](https://heyvessel.vercel.app/judge), step 4 | Try to break it. 90 cNGN against 60. Refused, approved, retried once; a second retry reverts `RequestExecuted`. | 0.5 |
| [/proof](https://heyvessel.vercel.app/proof) | Every payment, key grant, key revoke, Textile swap, Self proof and x402 bill, each with a link. | 1 |
| `curl https://heyvessel.vercel.app/api/ledger` | The same ledger as JSON. | 0.5 |
| `curl https://heyvessel.vercel.app/api/state` | The live Pot state the app reads. | 0.5 |

<p align="center">
  <img src="docs/media/judge.png" alt="The Vessel judge page: owner, spender, treasury and the refusal, one step at a time" width="100%">
  <br><sub>The judge page walks the owner, the spender, the treasury and the refusal, one step at a time.</sub>
</p>

## How it uses each partner

### Altana: the agent can spend, but only a little, and only where allowed

The pot's agent is the Self-verified key `0x929E…dc57`. It does not get the owner's key. It gets an Altana session key with a **200 cNGN/day** cap, a contract allowlist (cNGN, USDT and the Altana/x402 contracts), an expiry, and a one-transaction revoke. The owner can switch it off at any time.

- Session B grant: [script](scripts/17-altana-live-session.mjs), [live state](deployments/altana-live.json), [grant tx](https://celoscan.io/tx/0x789107eb742a0adc47aa6482b87ee4b1fd0f9f56ec9b29b51bc43f3eb2d35089)
- Cap refusal and revoke: [script](scripts/11-altana-cap-and-revoke.mjs); Session A's [revoke tx](https://celoscan.io/tx/0x523f26c22ba3a1807e0c6064232cf8b100878c7d8236e26166615de0eaeef1c3); the next call was refused before any transaction went out (`Key hash … is unknown`).
- Honest limit: the live grant used the **private-key Altana path**, not the passkey wallet named in the TRD. A passkey + session costs roughly 12–18 CELO; the remaining demo wallets hold ~5.3 CELO total, so it cannot be re-run without new funds.

### Textile FX: the contractor gets local money

A tagged Textile conversion funded the Vessel: **1 USD₮ → 1,452.555189 cNGN**, then the cNGN was deposited into the Pot. Payday sends cNGN to a recipient who is outside the team, so the money leaves the team in the currency it actually uses.

- Swap: [tx](https://celoscan.io/tx/0xbde9d782676ce0a68005f85f9001c0d8bca599d873c0b98c3ab0d1a25216739c) · [deposit](https://celoscan.io/tx/0x16081e8088aa2afc449283e424bd5de1518f68035bb46fe33c97f296ad5d0db0) · [external payday](https://celoscan.io/tx/0x1bf3faa312b48c663b036fd21b098f340d24f7df33ce56928ea65c9c4da0456d)
- Evidence: [`deployments/corridor-fresh.json`](deployments/corridor-fresh.json)
- Honest limit: the tagged swap happened on the old Pot. A fresh swap in the current funding flow is blocked by liquidity: Textile requires **1 USD₮**, the wallets hold **0.078739 USD₮**, and cNGN outside the Pot is below the 1,452.7 cNGN minimum. The current Pot was funded from recovered cNGN.

### Self Agent ID: the agent is a verified human-backed agent

Unsigned callers never see a price or a service. They get **401 `self_agent_required`**. Signed as Self Agent ID **267**, the agent is served. The same gate protects `/api/agent/spend` and `/api/agent/bill`.

- Gate: [`web/app/api/agent/spend/route.ts`](web/app/api/agent/spend/route.ts) · [`web/lib/self.ts`](web/lib/self.ts)
- Evidence: [`deployments/self-evidence.json`](deployments/self-evidence.json) (`isVerified: true`, `hasHumanProof: true`, passport strength 100)
- Honest limit: the demo does not tie an approval to a Self **nullifier**, and it does not derive a limit from the agent's identity. The SDK exposes signed agent requests, not a nullifier-bound approval; doing that properly needs a contract/flow change.

### x402 · AbaPay: a real bill, paid by the agent

The same ledger pays a real Airtel 50 NGN bill through AbaPay over x402. The agent signs the payment; the facilitator settles in USDT; the receipt is filed with every other payment.

- Route: [`web/app/api/agent/bill/route.ts`](web/app/api/agent/bill/route.ts)
- Evidence: [`deployments/x402-gate-402-v2.json`](deployments/x402-gate-402-v2.json) · [settlement tx](https://celoscan.io/tx/0xfecfee0debec359e3e84e189a0d898c3d732257490e39c0ecff510bdea99fd5f) · **0.03763 USD₮**

### `buy` (roadmap): the agent buys the data it needs to decide

A Vessel spend should not start with a blind guess. The [roadmap](ROADMAP.md) adds a pre-spend data check via [buy](https://usebuy.ai): a live domain price, a sanctions or merchant screen, a bill catalogue, or a browser confirmation, paid per request over x402 in USDC/USD₮. The card still enforces the cap. This is **not integrated yet**; it is a post-hackathon step.

### Also on Celo

- **ERC-8021:** every Vessel write carries `celo_ea3016c702c6` ([`web/lib/tag.ts`](web/lib/tag.ts)). `/api/proof/:tx` reports `tag.valid`.
- **ERC-8004:** agent `#10254` is registered on the Celo identity registry ([8004scan](https://8004scan.io/agents/celo/10254)).
- **One Pot per team:** the contract is [`contracts/Pot.sol`](contracts/Pot.sol). The app reads exactly one live Pot; a workspace factory is future work.

## Claims you can check

| Claim | Evidence | File |
|---|---|---|
| A card is a cap plus a vendor allowlist, enforced onchain | Pot `cards` and `allowed`; the 90 cNGN spend reverts `OverCap` | [`contracts/Pot.sol`](contracts/Pot.sol), [`web/lib/chain.ts`](web/lib/chain.ts) |
| A refusal is not a payment | [refusal tx](https://celoscan.io/tx/0x023fc10aad576a1d4d2a43f5bace065cba59e3d6d9827bb883ed0d545f7c4d92), then [request](https://celoscan.io/tx/0x44129133c5782d639bfbcaad6070c1dffbae03124f0f7e3fbfb59af1fc59363d) | [`web/lib/chain.ts`](web/lib/chain.ts) |
| The owner approves; the agent retries exactly once | [approve](https://celoscan.io/tx/0xd6ec847306671d8439f14897b7df9854edb2f9695c63dbb9f81872102ec6ade3), [retry](https://celoscan.io/tx/0xa6a52eaba08499fd51b645c59dba05352afd5385a574395b26db7248680080a1) | [`contracts/Pot.sol`](contracts/Pot.sol) |
| Payday reaches outside the team | [30 cNGN to Ines](https://celoscan.io/tx/0xeaf961871b860835e1f1d44136944c454310f57f7842cf58849453a4a3895435) | [`web/app/payday/page.tsx`](web/app/payday/page.tsx) |
| The agent has a capped session, not the owner key | [grant](https://celoscan.io/tx/0x789107eb742a0adc47aa6482b87ee4b1fd0f9f56ec9b29b51bc43f3eb2d35089), [revoke](https://celoscan.io/tx/0x523f26c22ba3a1807e0c6064232cf8b100878c7d8236e26166615de0eaeef1c3) | [`deployments/altana-live.json`](deployments/altana-live.json) |
| Textile turns USD₮ into cNGN | [1 USD₮ → 1,452.555189 cNGN](https://celoscan.io/tx/0xbde9d782676ce0a68005f85f9001c0d8bca599d873c0b98c3ab0d1a25216739c) | [`deployments/corridor-fresh.json`](deployments/corridor-fresh.json) |
| Self refuses unsigned agents and serves 267 | 401 `self_agent_required` → 200 signed | [`deployments/self-evidence.json`](deployments/self-evidence.json) |
| x402 pays a real bill | [Airtel 50 NGN · 0.03763 USD₮](https://celoscan.io/tx/0xfecfee0debec359e3e84e189a0d898c3d732257490e39c0ecff510bdea99fd5f) | [`web/app/api/agent/bill/route.ts`](web/app/api/agent/bill/route.ts) |
| Workspaces are a preview, not a Pot | They never call the chain and write actions are disabled | [`web/lib/workspaces.ts`](web/lib/workspaces.ts), [`web/app/create/page.tsx`](web/app/create/page.tsx) |

## Architecture

```mermaid
flowchart LR
  O[Owner · Amara] --> P[Pot #3 · cNGN]
  A[Agent · Self 267] --> P
  P --> V[Allowlisted vendor]
  P --> C[Contractor outside the team]
  A --> AL[Altana session · cap + allowlist + expiry]
  A --> FX[Textile FX · USD₮ to cNGN]
  A --> X4[x402 · AbaPay bill]
  A -. roadmap .-> BUY[buy · paid data before a spend]
  P --> L[Onchain events and receipts]
```

One `spend` or `pay` call is the only path to move money. The policy layer in [`web/lib/policy.ts`](web/lib/policy.ts) runs before every adapter call; the chain enforces the same caps again in [`contracts/Pot.sol`](contracts/Pot.sol). The UI reads Pot #3 through [`web/lib/chain.ts`](web/lib/chain.ts) and shows the result in [`web/app/app/page.tsx`](web/app/app/page.tsx). Workspace data lives in [`web/lib/workspaces.ts`](web/lib/workspaces.ts) and never touches a contract.

The full walkthrough is in [ARCHITECTURE.md](ARCHITECTURE.md).

## Safe by design

- **No custody of team money.** It sits in the Pot; the agent has a capped session key, not the owner key.
- **Two fences.** The card cap and vendor allowlist are enforced by the Pot; the Altana session adds a daily cap, a contract allowlist and an expiry.
- **Approval is one-shot.** `retry` marks the request executed before transferring; a second retry reverts.
- **Payday has its own cap and allowlist.** A card spend cannot drain the payday budget.
- **Revocation is one transaction.** The next call fails before any transaction is broadcast.
- **The record is onchain.** Every write carries `celo_ea3016c702c6`; `/api/proof/:tx` checks it.
- **Judge mode is read-only.** The judge walkthrough opens write screens with actions disabled; it never sends a transaction.
- **Workspaces are previews.** A created workspace is local, labelled preview, and cannot move funds.
- **No private keys committed.** The demo keys are generated and disclosed in [SECURITY.md](SECURITY.md).
- **The demo has one server-side caveat.** `/api/approve` signs with the demo owner key on the server; a production build should require the owner's wallet signature. The agent key is separate from the owner key.

## Run it locally

Node 20+ for the web app.

```bash
cd web
npm install
npm run dev
```

The app runs on `http://localhost:3000`. `npm run build` in `web` is the production build.

The root scripts use `viem` and `solc` for deployment, configuration and proof capture:

```bash
npm install
node scripts/deploy.js          # deploy a Pot
node scripts/17-altana-live-session.mjs
node scripts/11-altana-cap-and-revoke.mjs
```

Contracts: `forge test` runs the 19 Foundry tests if Foundry is installed; the recorded result is **19/19 pass**.

Environment variables (names only; fill your own values):

| Group | Names |
|---|---|
| Pot | `POT_ADDRESS`, `MEMBER_ADDRESS`, `VENDOR_ADDRESS`, `PAYEE_ADDRESS` |
| Keys | `AGENT_PRIVATE_KEY`, `OWNER_PRIVATE_KEY` |
| Celo | `CELO_RPC`, `ATTRIBUTION_TAG` |
| Altana | `ALTANA_WALLET_ADDRESS` |
| Textile | Textile RFQ endpoints in the scripts |
| Hosted only | `VERCEL_OIDC_TOKEN` |

Without the keys the app still reads the live Pot; write routes return an error.

## Layout

- `contracts/`: the Pot contract and its ABI.
- `scripts/`: deployment, Altana, Textile, x402 and proof capture.
- `deployments/`: machine-readable evidence for every claim.
- `web/`: Next.js app, API routes, UI, screenshots and the demo video.
- `brand/`: Vessel mark, wordmark, lockups, app icons and the brand kit.
- `docs/media/`: README images.
- `EVIDENCE.md`: the full historical evidence archive, including the early Pot builds and the Agent Vault attempt.
- `SECURITY.md`: what is protected, what is not, and how to report a problem.

## Hackathon status

Three tracks are claimed: **Altana**, **Corridors (Textile FX)** and **Self Agent ID**. Agent Vault is attempted, not claimed.

| Track | Proven on mainnet | Still missing |
|---|---|---|
| **Altana** | Session B with a 200 cNGN/day cap, allowlist and expiry; a 250 cNGN spend refused; Session A revoked in one transaction; the next call failed | The live grant used the private-key path, not the passkey wallet in the TRD. A passkey + session costs roughly 12–18 CELO; the remaining wallets hold ~5.3 CELO. |
| **Corridors** | Tagged Textile swap 1 USD₮ → 1,452.555189 cNGN; cNGN to a recipient outside the team; ERC-8004 | The tagged swap was on the old Pot. A fresh swap is blocked by liquidity: 1 USD₮ minimum, 0.078739 USD₮ held, and cNGN below the 1,452.7 minimum. |
| **Self Agent ID** | 401 unsigned; 200 signed as agent 267; x402 bill paid | Approval is not tied to a Self nullifier; the limit is not identity-derived. The SDK does not expose a nullifier-bound approval. |
| **Agent Vault** | Two attempted runs, screenshots and logs | Not claimed. Hacker News returned an anti-bot “Validation required” page after the vault filled the login. |

The full detail is in [EVIDENCE.md](EVIDENCE.md). Every claim above is real; the missing pieces are named rather than hidden.

## License

[MIT](LICENSE)
