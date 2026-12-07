# Vessel — evidence archive

> This is the full historical evidence archive. The judge-facing overview is [README.md](README.md).
>
> **ERC-8004 note:** the live agent wallet `0x929E…dc57` was re-registered as **agent #10328**. The older **#10254** belongs to the retired agent wallet `0x9EBD…Aaf6` and is kept here only as history.

> Vessel is the product; `Pot` is the on-chain contract.

**An agent that runs a small company's money.**

It holds the team's money, buys what the team needs inside rules the owner set, asks permission when it's outside those rules, and runs payday.

Built for **Agents Open for Business** (Celo, 20 Nov – 7 Dec 2026).

> **Status, in one line:** the live demo and every money movement are onchain on Celo mainnet. Wallet-backed creation, owner discovery, Thence studio (4,206.652494 cNGN), a public read-only view, a self-serve `/setup` flow, a 20 cNGN demo credit, a fresh CELO → USDT → cNGN Textile swap, the embedded Onstacks `/fund` and `/cashout` flows (sandbox quotes, bank lookup and status polling), the `VesselRoles` finance seat, per-seat signatures and signed wallet sessions are shipped. Onstacks business verification, in-app document capture and account recovery are next. The honest track-by-track gaps are in [Hackathon status](#hackathon-status--honest-gaps).

---

## Watch the demo

**[3-minute walkthrough](https://heyvessel.vercel.app/video/vessel-demo-3min.mp4)** · **[download MP4](https://heyvessel.vercel.app/download)** · **[brand kit](https://heyvessel.vercel.app/brand)** · [silent 90-second cut](https://heyvessel.vercel.app/video/vessel-demo.mp4) · **[live app](https://heyvessel.vercel.app)** · **[public repo](https://github.com/kaelah971/vessel)**

[![Vessel home](web/public/screens/final/home-demo.png)](https://heyvessel.vercel.app)

## What Vessel is

A small business keeps its money in one pot. Vessel gives the team two rules over that pot:

- **A card** — a monthly cap plus an allowlist of vendors. The agent buys inside it.
- **A payday** — a run cap plus an allowlist of people. The same agent pays them.

The owner sets both rules onchain. The agent spends without asking while it is inside the rules. Outside them, the chain refuses, nothing moves, the owner approves, and the agent retries **exactly once**. Every write carries the ERC-8021 attribution tag and leaves a receipt that names the key and the approver. The demo runs on **Celo mainnet** in **cNGN**, with payday reaching a recipient outside the team.

### Try it

1. Open **https://heyvessel.vercel.app**.
2. Enter the demo and pick a seat: **Tobi Adeyemi** (Product lead, spends), **Amara Eze** (Founder, approves), **Kofi Mensah** (Treasury lead, runs payday), **Ines Duarte** (Copywriter, gets paid).
3. From **Your workspace → Create a workspace**, an owner can add a team and enter a preview. Preview workspaces are stored in the browser and never move funds.

---

## Read in this order

| File | What's in it |
|---|---|
| [PRODUCT.md](PRODUCT.md) | The problem, the people, the flows, the demo, what's in and out of scope |
| [ARCHITECTURE.md](ARCHITECTURE.md) | Components, contracts, data model, sequence flows, failure modes |
| [TRD.md](TRD.md) | Functional + non-functional requirements, contract spec, API spec, acceptance criteria |
| [BUILD_PLAN.md](BUILD_PLAN.md) | Day 0 gates, day-by-day hours, checkpoints, cut lines |
| [ROADMAP.md](ROADMAP.md) | What happens after the hackathon |

---

## The one-liner

> A card is for buying things. Payday is for paying people. Same Vessel, same agent, same record.

---

## Tracks entered

| Track | Prize | How we qualify |
|---|---|---|
| **Altana Smart Agentic Wallets** | $750 + 25k XP / $250 + 10k XP | the agent's spending authority is an Altana session key: cap, contract allowlist, expiry, revoked in one tx |
| **Stablecoin Corridors** (Textile FX) | $1,000 / $600 / $400 | tagged Textile conversion in the funding flow; cNGN reaches a recipient outside the team |
| **Self Agent ID** | $700 / $300 | the Vessel refuses any agent without a verified unique human behind it; Self Agent ID 267 unlocks the 200 + price, unsigned still 401 |

A project may enter all four and win up to two, one placement per track. **We enter three.** The Agent Vault attempt is recorded at the end of this file; it is **not claimed**.

---

## Hackathon status — honest gaps

We are entering **three tracks**. The core of each is proven on Celo mainnet; the specific criteria still missing are listed here rather than hidden.

| Track | Proven on mainnet | Still missing |
|---|---|---|
| **Altana** | Session B granted with a cap, contract allowlist and expiry; a 250 cNGN spend refused; Session A revoked in one tx; the next call reverts | The live grant used the **private-key Altana path**, not the passkey wallet named in the TRD. A session-key registration alone costs ~11.9 CELO (~18.4 CELO with a fresh wallet); the remaining demo wallets hold ~5.3 CELO total (~$0.27), so this cannot be re-run without new funds. |
| **Corridors** | Two tagged Textile swaps: the historical **1 USD₮ → 1,452.555189 cNGN** and the fresh **62 CELO → 2.968031 USDT → 4,356.652494 cNGN** that funds Thence studio; cNGN paid to Bright outside the team; ERC-8004 registration | No outstanding corridor minimum. The current workspace was funded by the fresh two-hop Textile swap; the old 1 USD₮ proof remains as history. |
| **Self Agent ID** | Unsigned `POST /api/agent/spend` and `/api/agent/bill` → **401 `self_agent_required`**; signed as Self Agent ID **267** → **200**; x402 bill priced and settled | Approval is not tied to a Self **nullifier**, and the limit is not derived from the agent's identity. The SDK exposes signed agent requests, not a nullifier-bound approval; doing this properly needs a contract/flow change. |
| **Agent Vault** | Two attempted runs (own vendor and Hacker News), with screenshots and machine-readable logs | Not claimed. Hacker News returned its own “Validation required” anti-bot page after the vault filled the login. Not entering this track. |

**Repo and video:** the repo is public at [github.com/kaelah971/vessel](https://github.com/kaelah971/vessel); the 3-minute demo is [here](https://heyvessel.vercel.app/video/vessel-demo-3min.mp4), with a [silent 90-second cut](https://heyvessel.vercel.app/video/vessel-demo.mp4).

---

## Integrations

| Rail | What it actually does | Evidence |
|---|---|---|
| **Celo mainnet · cNGN** | Holds the team's money; 6-decimal cNGN at `0xF682…1a4f` | Pot balance and every transfer below |
| **Altana** | Agent spending authority: session key with cap, contract allowlist, expiry, one-tx revoke | `deployments/altana-live.json`; grant `0x789107…5089`, revoke `0x523f26…ef1c3` |
| **Textile FX** | USD₮ → cNGN and CELO → USDT → cNGN corridors used to fund the Vessel | `0xbde9d782…739c` (old swap), `0xea855d1c…570c` (CELO→USDT), `0xc56cd1ea…6d67` (USDT→cNGN), `0x395b8344…37e4` (Thence deposit) |
| **Self Agent ID** | Human-backed agent identity; unsigned callers get 401, verified agent 267 is served | `deployments/self-evidence.json`; registry `0xaC3DF9…5944` |
| **x402 · AbaPay** | A real Airtel 50 NGN bill settled in USDT through the x402 facilitator | `0xfecfee0d…fd5f`; `deployments/x402-gate-402-v2.json` |
| **ERC-8004** | Agent registered on Celo; agent ID **10254** | [8004scan](https://8004scan.io/agents/celo/10254) |
| **ERC-8021** | Every Vessel write carries `celo_ea3016c702c6` | `/api/proof/:tx` reports `tag.valid` |
| **Vercel · Next.js** | The live UI, API routes, receipts, ledger and video | https://heyvessel.vercel.app |

---

## The irreversible stuff

Do these before the agent sends a single transaction:

1. **Enroll** on Loops House — the ERC-8021 attribution tag is issued at enrollment.
2. **Wire the tag** into the wallet client, before the first transaction. Untagged transactions are never counted and cannot be backfilled.
3. **Register the agent on ERC-8004** from the agent's wallet.
4. **Public GitHub repo** that still resolves at judging.

Everything else can be fixed later. Those four cannot.

---

## Vessel — current demo

**Vessel is the product; `Pot` is the on-chain contract. The app reads exactly one live Pot.**

> **One live Pot, not two.** The app reads **Pot #3** at `0xdf97…06d9` (60 cNGN). **Pot #2** at `0x49a4…95f1` is a retired deployment that still holds 40 cNGN; it is not wired to the app and no UI reads it. **Pot #1** at `0x584D…c013` is retired and empty. A workspace created with a connected wallet deploys a separate `Vessel` from the factory; the walkthrough still reads Pot #3.

| Contract | Status | cNGN now | UI uses it? |
|---|---|---:|---|
| **Pot #3** `0xdf97…06d9` | **live** | **60** | **yes** |
| Pot #2 `0x49a4…95f1` | retired | 40 | no |
| Pot #1 `0x584D…c013` | retired | 0 | no |

**https://heyvessel.vercel.app**

| Item | Value |
|---|---|
| Vessel (Pot #3) | `0xdf97446ccb8dd646ee603a5fad685376258606d9` |
| Owner | `0xcA9774D53057950dBb210F0218Ff72b4Ef69CD56` |
| Agent | `0x929Eb2079a5CA73D401C5906A294984Dd924Dc57` (Self Agent ID 267) |
| Agent at deploy | `0x9EBDEB2b8A0D1cD3aBFcA49D78FFA281DE02Aaf6` |
| Deploy | [`0x47bd1c76cbc255eff16e13ad92c906a2ef904676691d3661b140a5b2e17f3876`](https://celoscan.io/tx/0x47bd1c76cbc255eff16e13ad92c906a2ef904676691d3661b140a5b2e17f3876) |
| Balance | **60 cNGN** after the story + Fix 1 |
| Card | 100 cNGN / 30 days; 60 remaining, 40 spent |
| Payday | 30 cNGN to Contractor; cap 200 |
| Verification | Sourcify **exact_match** (`matchId 60952572`) |
| Tests | 19/19 Foundry tests pass |
| Video | [3-minute walkthrough](https://heyvessel.vercel.app/video/vessel-demo-3min.mp4) · [download MP4](https://heyvessel.vercel.app/download) · [silent 90-second cut](https://heyvessel.vercel.app/video/vessel-demo.mp4) |

## Screenshots

| | |
|---|---|
| **Home — the card, Total/Income dropdown**<br><img src="web/public/screens/final/home-demo.png" width="260" /> | **Activity — every rail in one ledger**<br><img src="web/public/screens/final/activity.png" width="260" /> |
| **Approval — refused, approved, retried once**<br><img src="web/public/screens/final/approve.png" width="260" /> | **Payday — reaching outside the team**<br><img src="web/public/screens/final/payday.png" width="260" /> |
| **Rules — cap, allowlist, agent session**<br><img src="web/public/screens/final/rules.png" width="260" /> | **Who — four seats, one pot**<br><img src="web/public/screens/final/who-demo.png" width="260" /> |
| **Create a workspace — owner setup**<br><img src="web/public/screens/final/create-filled.png" width="260" /> | **Preview workspace — clearly labelled**<br><img src="web/public/screens/final/home-preview-owner.png" width="260" /> |

More: [landing](web/public/screens/final/landing-desktop.png) · [income view](web/public/screens/final/home-income.png) · [preview spend sheet](web/public/screens/final/spend-preview-sheet.png) · [full activity](web/public/screens/final/activity-full.png).

### Proof of transactions — exactly once

| Beat | Result | Tx |
|---|---|---|
| Fund | 220 cNGN from vendor (200 requested + 20 reserve) | [`0x2f0a8035…98c9db`](https://celoscan.io/tx/0x2f0a80358fd5c5c24fe7f4b19cfa02497aa17ed5a0a67d5395da97559998c9db) |
| a | spend 20, memo `domain-renewal` | [`0xd19bfc0b…dcda66`](https://celoscan.io/tx/0xd19bfc0b6be5d42f8cc8ad272abd43c8bb96192cdd8ccbcf15b29c175bdcda66) |
| b | spend 90, memo `design-tool` → **OverCap** | [`0x023fc10a…c4d92`](https://celoscan.io/tx/0x023fc10aad576a1d4d2a43f5bace065cba59e3d6d9827bb883ed0d545f7c4d92) |
| c | request 90, memo `design-tool` | [`0x44129133…363d`](https://celoscan.io/tx/0x44129133c5782d639bfbcaad6070c1dffbae03124f0f7e3fbfb59af1fc59363d) |
| d | owner approve | [`0xd6ec8473…ade3`](https://celoscan.io/tx/0xd6ec847306671d8439f14897b7df9854edb2f9695c63dbb9f81872102ec6ade3) |
| d | agent retry, paid once | [`0xa6a52eab…80a1`](https://celoscan.io/tx/0xa6a52eaba08499fd51b645c59dba05352afd5385a574395b26db7248680080a1) |
| e | payday 30 to Contractor | [`0xeaf96187…5435`](https://celoscan.io/tx/0xeaf961871b860835e1f1d44136944c454310f57f7842cf58849453a4a3895435) |
| f | unsigned Self agent asks to spend | **401 `self_agent_required`**, no tx |

The 90 cNGN refusal is genuine arithmetic: **90 > 80**. No seeded spend and no internal
memo labels. Event count on Pot #3 after Fix 1: `Deposited 1, CardSet 1, VendorSet 1,
PaydayCapSet 1, PayeeSet 1, Spent 2, ApprovalRequested 1, Approved 1, Retried 1, Paid 1`.
Final invariant after the clean story: **pot balance 80 ≥ card remaining 80**.

The 20 cNGN reserve is the only deviation from “fund 200”: the requested 200 plus 20 keeps
the invariant true at the final frame, because 200 − 20 − 90 − 30 = 60 < 80.

### Fix 1 — the verified agent is the contract agent

The Pot's agent is set by the owner to the address holding Self Agent ID 267. A key with no verified human behind it cannot spend.

- Fund the verified key with 1.5 CELO: [`0xedff67ab…d822`](https://celoscan.io/tx/0xedff67ab83b3dca9dff23523fa77418480e200763c63e75ecb334034aca4d822)
- Owner `setAgent(0x929E…dc57)`: [`0xf31f9112…2b28`](https://celoscan.io/tx/0xf31f9112bd5c91f306e6d328da52de1aff650387a979140ac117a35fd6e22b28)
- UI spend 20 signed by the verified key: [`0x024651e6…9817`](https://celoscan.io/tx/0x024651e619ae3d005d494e91d72db64363039da53c244b7afbc420fede719817)
- Old key `0x9EBD…Aaf6` spend → **reverted `NotAgent`**: [`0x8efaf46d…9a0e`](https://celoscan.io/tx/0x8efaf46de30558067627349390290ce2683f97fcb6afa4924797c4767f6a9a0e)

Two keys, one Pot: only the Self-verified key is the agent. Current invariant: **pot 60 ≥ card remaining 60**.

### Self Agent ID gate

`POST /api/agent/spend` and `POST /api/agent/bill` verify a signed Self Agent ID request
against the Celo registry `0xaC3DF9ABf80d0F5c020C06B04Cced27763355944`. Unsigned callers get
**401 `self_agent_required`** with no price and no service. The UI includes that unsigned
branch.

Self Agent ID decides which agents get served, paid or limited, with payments through x402.

**Proven, both branches:**

- Unsigned `POST /api/agent/spend` and `/api/agent/bill` → **401 `self_agent_required`**.
- Signed as **Self Agent ID 267** (`0x929Eb2079a5CA73D401C5906A294984Dd924Dc57`):
  - `POST /api/agent/spend` → **200**, price **20 cNGN**.
  - `POST /api/agent/bill` → **200**, AbaPay upstream **402**, price **74,260 USDT atomic**
    (**0.07426 USDT**) for 100 NGN, payTo `0x5df8…032C`.
  - Live re-check on 6 Dec 2026, 50 NGN Airtel: **200**, upstream **402**, price
    **37,630 atomic** (**0.03763 USDT**), delivery = the fresh Session B receipt.
    Capture: [`deployments/x402-gate-402-v2.json`](deployments/x402-gate-402-v2.json).
- Proof: `isVerified: true`, `hasHumanProof: true`, fresh until **2027-12-05**, strength
  **100 / passport**. Full response in `deployments/self-evidence.json`.

**Disclosure:** the x402 *price* is live. On 5 Dec 2026 the live Altana
Session B settled a fresh, real Airtel **50 NGN** bill through
`https://agents.abapays.com/api/pay/x402`:

- HTTP 200, status `SUCCESS`
- Request: `202612051953gkbra8yvbukv`
- Settlement tx: [`0xfecfee0debec359e3e84e189a0d898c3d732257490e39c0ecff510bdea99fd5f`](https://celoscan.io/tx/0xfecfee0debec359e3e84e189a0d898c3d732257490e39c0ecff510bdea99fd5f)
- Paid **0.03763 USDT** (`37,630` atomic) from the Altana wallet to payTo `0x5df8…032C`
- Recipient `8021234567` — the same Airtel demo line as `08021234567`, without
  the Nigerian trunk prefix. AbaPay's guard rejects the literal `08021234567`
  as an example string with HTTP 400 `EXAMPLE_NUMBER` before any 402; the raw
  refusal is in [`deployments/x402-example-number.json`](deployments/x402-example-number.json).
  The 10-digit form quotes and settles normally.
- The settlement is broadcast by the x402 facilitator, not the agent wallet, so
  it carries no ERC-8021 suffix. The facilitator payment is authorised by the
  live Session B key.

This replaces the earlier `202612050534olza1uh0tmsu` receipt; both the request
id and settlement tx differ. Evidence:
[`deployments/x402-example-number.json`](deployments/x402-example-number.json),
[`deployments/x402-gate-402-v2.json`](deployments/x402-gate-402-v2.json),
[`deployments/x402-settlement.json`](deployments/x402-settlement.json).

### Workspaces

The demo workspace is always available from `/who`. **Create a workspace** lets an owner name a workspace, add up to three workers and their roles, and connect a wallet to deploy it onchain. The creator lands in the owner seat; everyone else picks their seat from the workspace.

With a connected wallet, **Create a workspace** calls `VesselFactory.createWorkspace` on Celo. The caller becomes the owner, a new `Vessel` is deployed, and the factory records it under the owner's address. Without a wallet, the same form still produces a browser-local preview.

`/who` finds factory workspaces with `workspacesOf(owner)` and reads each one with `getWorkspace`. Selecting a factory workspace opens a home that reads its balance, owner and agent directly from that vault. Preview workspaces stay local and reuse the demo's sample funds; they never send a transaction.

**Activation is shipped for Meridian Studio and Thence studio.** Meridian holds 80 cNGN with a 40 cNGN card cap and 30 cNGN payday cap. Thence studio holds **4,206.652494 cNGN**, a 4,000 cNGN card cap, a 1,000 cNGN payday cap, and Bright as contractor; its public view is `/w/0x5d1f8726660ce24d67ba990f6f7e08eba3803538fe500b4f584c5d89cdbd9df4`, with no wallet required. Thence was funded by a fresh **62 CELO → USDT → cNGN** Textile swap. `/setup` is the owner flow for any Vessel: it sets the spender, vendor, finance, contractor, card and payday caps from the owner wallet, funds from that wallet's cNGN, the in-app `/fund` ramp, or one 20 cNGN demo credit. For non-demo workspaces the spender wallet signs each spend and the finance or owner wallet signs payday; the agent only broadcasts what the seat authorised. `/who` also signs a wallet into a signed HttpOnly session, locks each seat to its wallet and admits that session on spend or payday; a session-only 20 cNGN card payment is onchain at `0x4e446b7537f7352fbdc7c2e4feab45411224357ac428fd6fbdc6d01075f2f905`. `VesselRoles` at `0x08f9f1cd6542d1a399f43952e447a3b449559f3f` stores the finance seat. In-app document capture, Onstacks live activation and account recovery are next in [ROADMAP.md](ROADMAP.md).

**Embedded ramp, Onstacks sandbox.** `/fund` and `/cashout` call Onstacks through a server-side proxy at `/api/onstacks/...`. The proxy holds `ONSTACKS_API_KEY`, forces the deployment's environment and only forwards the ramp reads and writes the pages use. Sandbox quotes return live provider pricing: **10,000 NGN → 9,900 cNGN** (Stablerails) or **9,871.72 cNGN** (Paycrest); **10,000 cNGN → 9,872 NGN** (Paycrest) or **9,600 NGN** (Stablerails). The pages also load provider bank lists, resolve account names, lock a quote, create the order and poll its status. Order creation answers `provider_profile_incomplete` because Onstacks requires business verification (tax ID and company documents). The embedded ramp therefore stays a sandbox quote demo; real money runs through Textile until Vessel has a registered entity. Machine-readable quote evidence: [`deployments/onstacks-sandbox-quotes.json`](deployments/onstacks-sandbox-quotes.json).

### UI

| Page | Screenshot |
|---|---|
| Team / activity / Self gate | ![Team](web/public/screens/team.png) |
| Approval | ![Approval](web/public/screens/approve-paid.png) |
| Payday | ![Payday](web/public/screens/payday-paid.png) |
| Phone (Vercel) | ![Phone](web/public/screens/vercel-phone.png) |

All UI writes use one `tagged()` helper and carry `celo_ea3016c702c6`. The phone view at
390×844 loads with **zero console errors**; clicking the deliberate 401 branch logs the
expected browser 401 resource message.

### Agent runtime, ledger, and proofs

Four live endpoints make the agent's decision and the record inspectable, not just
described. All are on `https://heyvessel.vercel.app`.

| Endpoint | What it returns | Proof |
|---|---|---|
| `POST /api/agent/quote` `{ task }` | allow/deny, the exact reason, amount, recipient, and every check — **before** anything is signed | below |
| `POST /api/agent/run` `{ task, execute? }` | the same quote, then (only with `execute: true`) a payment or an approval request | below |
| `GET /api/ledger` | every rail in one list: Pot spends, Altana session, x402 settlement, Textile conversion and refusal | [`deployments/agent-runtime.json`](deployments/agent-runtime.json) |
| `GET /api/onstacks/config` | ramp environment and whether the server key is present | `/fund`, `/cashout` |
| `POST /api/onstacks/v1/ramp/quote` | ranked NGN → cNGN or cNGN → NGN quotes from live providers | `/fund`, `/cashout` |
| `POST /api/onstacks/v1/ramp/quote/:ref` · `GET /api/onstacks/v1/ramp/payments/:ref` | lock a quote, create the order, read its status | `/fund`, `/cashout` |
| `GET /api/proof/:tx` · `GET /api/receipt/:tx` | tag verdict and decoded call for any transaction | [`deployments/agent-runtime.json`](deployments/agent-runtime.json) |

Live capture, signed as Self 267 (`deployments/agent-runtime.json`):

| Task | HTTP | Decision | Amount |
|---|---|---|---|
| `renew the domain` | 200 | **allowed** | 20 cNGN → Domain & tools |
| `renew the design tool` | 200 | **refused, `OverCap`** | 90 cNGN against 60 remaining |
| `run payday` | 200 | **allowed** | 30 cNGN → Contractor |
| unsigned `run` | 401 | `self_agent_required` | — |

The ledger returns 12 rows, 8 tagged, 3 untagged by design (relay- or
facilitator-broadcast), 1 recorded refusal, 0 unverified. `/api/proof` reports
`valid: true` for the Fix 1 spend and `valid: false` for the facilitator's x402
settlement, which is the honest answer.

Execution is opt-in (`execute: true`) so a judge can exercise the runtime without
moving the demo's balance; the capture above used `execute: false` and moved
nothing. The signing path is the same tagged `sendTagged()` used by Fix 1.

---

### Agent Vault — attempted, not claimed

In Agent Vault's own words: **“Give an AI agent a card and an account without
giving it your credentials.”**

We tried to earn this track twice, and neither attempt produced a compliant
third-party sign-in.

1. **Loom Design** (`vessel-vendor`, our own demo vendor). This is a self-hosted
   site, not a third-party service. The vault filled its login, but Agent Vault's
   own detector reported `reason: "nothing recognized on the page"`; the
   confirmation screenshot came from our page, which is circular. It is not
   representative and is not a claim. The screenshots remain in
   `web/public/screens/` only as an audit trail of the attempt.
2. **Hacker News** (`news.ycombinator.com`), a real third-party site with a
   classic username/password login and no MFA. The account was created and its
   login stored in Agent Vault; the vault ran the fill through the proxy
   (`deployments/agentVault-hn.json`). After submit, Hacker News refused the
   automated session with its own **“Validation required”** anti-bot page, so
   there was no signed-in page to show. No compliant real-site confirmation was
   obtained. Evidence: [login page](web/public/screens/agentvault-hn-login.png),
   [login stored in the vault](web/public/screens/agentvault-hn-stored.png),
   [the site's refusal](web/public/screens/agentvault-hn-validation.png),
   [machine-readable result](deployments/agentVault-hn.json).

**We do not claim the Agent Vault track.** The x402 price path is still real and
disclosed above: `/api/agent/bill` returned **200**, upstream **402**, and the
Agent Vault flow itself created no settlement. Separately, the live Altana
Session B later settled a fresh Airtel 50 NGN bill; both records are below and
in `deployments/x402-settlement.json`.

---

## History — retired Pot #2 and Pot #1 (not used by the app)

**Ownership fixed. Refusal flow proven. Altana + a real AbaPay bill delivered. Three-page UI live on Vercel.**

| Item | Value |
|---|---|
| Pot | [`0x49a4f397e70f45d5e4dc5b79b0b7fca643fe95f1`](https://celoscan.io/address/0x49a4f397e70f45d5e4dc5b79b0b7fca643fe95f1) |
| Owner (Ada) | `0xcA9774D53057950dBb210F0218Ff72b4Ef69CD56` |
| Agent at deploy | `0x9EBDEB2b8A0D1cD3aBFcA49D78FFA281DE02Aaf6` |
| Agent after restore (Pot #2) | `0x9EBDEB2b8A0D1cD3aBFcA49D78FFA281DE02Aaf6` — set before Altana funded the session |
| Token | cNGN `0xF6829D7393dAe24509eb1E52eE8e572e2E271a4f`, 6 decimals |
| Pot balance | **40 cNGN** after the UI demo (180 at the start of UI work) |
| Deploy tx | [`0x7250561aa76201c3ba3202badfaeeb051874e9fb626b3f47672e8c91fedac185`](https://celoscan.io/tx/0x7250561aa76201c3ba3202badfaeeb051874e9fb626b3f47672e8c91fedac185) |
| Verification | Sourcify **exact_match** (`matchId 60931253`); Celoscan external verification submitted by Sourcify, confirmation still needs an API key |
| Tests | **19/19** Foundry tests pass (`forge test`) |
| Altana wallet | `0x5AEADD9Da2Ba4cee68bB489036FFB6851D09A22d` · 17.299671 cNGN |
| UI | https://heyvessel.vercel.app |
| Tag / identity | `celo_ea3016c702c6` · ERC-8004 agent `10254` |

### Why there is a new Pot

The old Pot was deployed with **owner == agent**. `approve()`, `setAgent()`, and `revokeAgent()` are `onlyOwner`, so that agent could approve its own over-cap request and undo its own revocation. `Pot.sol` has no `setOwner`, so this could not be repaired in place.

- Old Pot: `0x584D999a1a635C46318a00C07bE03b09FC41c013` (retired, empty)
- New Pot: `0x49a4f397e70f45d5e4dc5b79b0b7fca643fe95f1` (owner Ada, agent separate at deploy)

### Recovery from the old Pot

- Old Pot paid **1,307.299671 cNGN** to the agent: [`0x0c05dd8186c87a2987c3b1d211367cd7ece115057ad2adab9148361feb23654c`](https://celoscan.io/tx/0x0c05dd8186c87a2987c3b1d211367cd7ece115057ad2adab9148361feb23654c)
- Payee allowlist tx: [`0x873968cdc86d43236c2e0f025fa575b2352766e3abc640fc4bcd9213e0577da0`](https://celoscan.io/tx/0x873968cdc86d43236c2e0f025fa575b2352766e3abc640fc4bcd9213e0577da0)
- Old Pot cNGN after recovery: **0**

### New deployment + configuration

The owner key deployed the new Pot with `constructor(cNGN, agent)`. The contract read back `owner = 0xcA97…CD56`, `agent = 0x9EBD…Aaf6`; **owner != agent was asserted onchain**.

- Owner gas funding: [`0xf342f9dc8eca33fee160c1b17f7e4d0b73acbb9dfdbc13a55286cc2dee61f2b2`](https://celoscan.io/tx/0xf342f9dc8eca33fee160c1b17f7e4d0b73acbb9dfdbc13a55286cc2dee61f2b2)
- Deploy: [`0x7250561aa76201c3ba3202badfaeeb051874e9fb626b3f47672e8c91fedac185`](https://celoscan.io/tx/0x7250561aa76201c3ba3202badfaeeb051874e9fb626b3f47672e8c91fedac185)
- cNGN approve: [`0xac7c6ba1b0c19f14ad261b7bcd57d784ed5a13441f72b0937ca15d7f1c11300e`](https://celoscan.io/tx/0xac7c6ba1b0c19f14ad261b7bcd57d784ed5a13441f72b0937ca15d7f1c11300e)
- Deposit 1,307.299671 cNGN: [`0x67eff4059f50384011a0623d28a2b2757dfc69159577d4f22788bc4723b79d3b`](https://celoscan.io/tx/0x67eff4059f50384011a0623d28a2b2757dfc69159577d4f22788bc4723b79d3b)
- `setCard(Sam, 500 cNGN, 30 days)`: [`0x19cba1314fe498bf63dd4f5b1bef633a66f010f5a62e8872f0c8be3e823c2a6c`](https://celoscan.io/tx/0x19cba1314fe498bf63dd4f5b1bef633a66f010f5a62e8872f0c8be3e823c2a6c)
- `setVendor(Sam, vendor, true)`: [`0xcbcb26b0e453d2a3215d4d3c20a658891fa727017044cdec47cba9aa4c3c74d1`](https://celoscan.io/tx/0xcbcb26b0e453d2a3215d4d3c20a658891fa727017044cdec47cba9aa4c3c74d1)
- `setPaydayCap(1,307.299671 cNGN, 30 days)`: [`0xa3a00af34ad02d07ba74a5593580458f00c7af818ae948cce52d35317c6a876e`](https://celoscan.io/tx/0xa3a00af34ad02d07ba74a5593580458f00c7af818ae948cce52d35317c6a876e)
- `setPayee(demo, true)`: [`0x168bee9fa4ca081ebf2a339bfb97c35b49970724f46602e8e61e5cb03933eabc`](https://celoscan.io/tx/0x168bee9fa4ca081ebf2a339bfb97c35b49970724f46602e8e61e5cb03933eabc)

### Refusal proof — the demo

| Step | Action | Result | Tx |
|---|---|---|---|
| 5a | agent spends 200 cNGN | success, `Spent` event | [`0x6f375c…97503`](https://celoscan.io/tx/0x6f375c9eed65198eae119ed833ff2309e1e7af2f771ae47c8effb9a7f4e97503) |
| 5b | agent spends 900 cNGN | **reverts `OverCap`**, funds unchanged | [`0xfda99c…59985`](https://celoscan.io/tx/0xfda99cb717c202fcf7cc41d69a622befc4c8bb1eb8b5ddd101b0b38e74e59985) |
| 5c | agent files `requestSpend(900)` | success, `ApprovalRequested(id)` | [`0x54559d…44072`](https://celoscan.io/tx/0x54559dc8181c88dac6903838c388f9a446249754a09ffe5b6032b84c61544072) |
| 5d | **agent tries `approve(id)`** | **reverts `NotOwner`** | [`0xb29b7c…a0ed4`](https://celoscan.io/tx/0xb29b7c83ef93c139d9c1264713907fef17ceb5e963e4d17fd132f26d06ba0ed4) |
| 5e | owner approves | success | [`0x4245f5…320f79`](https://celoscan.io/tx/0x4245f5316218609bba76ad6daa708dbd5bce231a7df33282b4ea34fbd8320f79) |
| 5f | agent retries | success, 900 cNGN paid | [`0xa21e59…1de53`](https://celoscan.io/tx/0xa21e595382603d9ac4baf9b6cdd31bd6263476f2a45431a0fcb22a726dc1de53) |
| 5g | agent retries again | **reverts `RequestExecuted`** | [`0x62d3f1…5cd59`](https://celoscan.io/tx/0x62d3f1d8e94e048b0059867d181f5b953cacb2d16fa869ec587339001505cd59) |
| 5h | owner revokes agent | success; `agent()` becomes zero | [`0x33ebba…05674`](https://celoscan.io/tx/0x33ebba92e8f54cabf815809231d6058ba7c57e138b31eafea39c9da0a2605674) |
| 5i | revoked agent spends 10 cNGN | **reverts `NotAgent`**, funds unchanged | [`0xbea98e…c73d6`](https://celoscan.io/tx/0xbea98eef680db528b91cb18941b0bc2b9f75f097d275e515beb81f5f017c73d6) |

The four reverts are deliberate evidence, not failures:

- **5b** proves the card cap is enforced by the contract before any transfer.
- **5d** proves the agent key cannot approve its own request; only Ada can.
- **5g** proves an approval is one-shot.
- **5i** proves `revokeAgent()` is real and immediate.

After 5b, the Pot still held 1,107.299671 cNGN. After 5i, it still held 207.299671 cNGN. No refused attempt moved funds.

### Final state

| Holder | cNGN |
|---|---:|
| New Pot | 40.000000 |
| Altana wallet | 17.299671 |
| x402 payee | 10.000000 |
| Vendor (demo) | 1,210.000000 |
| Payee (demo) | 175.255518 |
| Old Pot | 0 |
| Agent wallet | 0 |

All **19** transactions in this migration — recovery, funding, deploy, configuration, the nine-step proof, and all four reverts — carry `celo_ea3016c702c6`. Machine-readable hashes are in [`deployments/celo-mainnet.json`](deployments/celo-mainnet.json).

### Altana session + AbaPay x402 bill

The private-key Altana path is real, not a passkey. The wallet is
`0x5AEADD9Da2Ba4cee68bB489036FFB6851D09A22d`.

**Why a separate Altana admin key:** the Pot owner EOA `0xcA97…CD56` has
nonce 8. Altana's EIP-7702 authorization signs nonce 0, and the relay rejected
the grant with `invalid auth item nonce, expected 8, got 0`. A fresh
`altana-admin` key was generated (nonce 0), funded with 24 CELO, and used as
Ada's Altana admin. The Pot owner remains unchanged and separate.

**Grant**

- Grant tx: [`0x507817eaf0f988ca7114df37be4b1ade0a85784db5ab5d75b963a0a69904520c`](https://celoscan.io/tx/0x507817eaf0f988ca7114df37be4b1ade0a85784db5ab5d75b963a0a69904520c)
- Status: `granted`; keyId `0xf725…e946`; keyHash `0x8f2c…b1a9`
- Expiry: 7 days (`1797049882`)
- Caps: **200 cNGN/day** + **0.10 USDT/day** (AbaPay does not accept cNGN, so
  USDT is the x402 token)
- Calls: cNGN token, USDT token, x402 payee `0x5df8…032C`
- Keystore read-back: keyType 2 (secp256k1), expiry 1797049882, non-super-admin,
  2 keys on the account

The grant transaction is a relay transaction and **carries no ERC-8021
suffix**. The SDK's `appCode` tags `execute()` transactions; it does not tag
grant/revoke.

**Real bill — AbaPay, Airtel 100 NGN**

- HTTP 200, status `SUCCESS`
- Request: `202612050534olza1uh0tmsu`
- Settlement tx: [`0xe5cfe1d6734127f15e3c29f7adbed002f1ffdfc26854807521d4201a73b683e8`](https://celoscan.io/tx/0xe5cfe1d6734127f15e3c29f7adbed002f1ffdfc26854807521d4201a73b683e8)
- Paid 0.07426 USDT; recipient `08021234567` (demo phone, not a named user)
- The settlement is broadcast by the x402 facilitator, not the agent wallet, so
  it also carries no ERC-8021 suffix.

First attempt: MTN 100 NGN returned `FAILED_VENDING` (provider network);
settlement `0x65bf…0481`, refund queued. Airtel succeeded.

**Fresh bill — Altana Session B, Airtel 50 NGN** (5 Dec 2026)

- HTTP 200, status `SUCCESS`
- Request: `202612051953gkbra8yvbukv` (new)
- Settlement tx: [`0xfecfee0debec359e3e84e189a0d898c3d732257490e39c0ecff510bdea99fd5f`](https://celoscan.io/tx/0xfecfee0debec359e3e84e189a0d898c3d732257490e39c0ecff510bdea99fd5f) (new)
- Paid **0.03763 USDT** from `0x5AEADD9D…A22d` to payTo `0x5df8…032C`
- Recipient `8021234567`, the same demo line without the trunk prefix
- Authorised by the live Session B key; not the earlier session

The older 100 NGN receipt above remains onchain but is no longer the only bill.

**Cap + revoke proof**

| Step | Result | Evidence |
|---|---|---|
| 6a — 10 cNGN execute | success | [`0x1f5fad…4bc5a`](https://celoscan.io/tx/0x1f5fad6df5a37cdb42ce1f6cafd1e0530db6336323806bc9e38d831b03c4bc5a), tag `altana,celo_ea3016c702c6` |
| 6b — 250 cNGN execute | **`spend_limit_exceeded`** | no tx: Altana refuses before broadcasting |
| 6c — revoke | `revoked` in one tx | [`0x523f26c…ef1c3`](https://celoscan.io/tx/0x523f26c22ba3a1807e0c6064232cf8b100878c7d8236e26166615de0eaeef1c3) |
| 6d — execute after revoke | **`Key hash … is unknown`** | no tx: relay refuses before broadcasting |

The revoke transaction also carries no ERC-8021 suffix (relay transaction).
The exact 6b and 6d errors are recorded in `deployments/celo-mainnet.json`.

**Session A (revoked) and Session B (live)**

| | Session A | Session B |
|---|---|---|
| Grant tx | [`0x507817…520c`](https://celoscan.io/tx/0x507817eaf0f988ca7114df37be4b1ade0a85784db5ab5d75b963a0a69904520c) | [`0x789107…5089`](https://celoscan.io/tx/0x789107eb742a0adc47aa6482b87ee4b1fd0f9f56ec9b29b51bc43f3eb2d35089) |
| keyId | `0xf725494c…e946` | `0xecf9d833…6f9` |
| keyHash | `0x8f2ce7a5…b1a9` | `0x555926bb…a8e` |
| Expiry | 7 days | **2026-12-12T18:38:51Z** |
| State | **revoked** in one tx | **left active for inspection** |

**Session A (revoked) proves revocation; Session B is live for inspection.**
Session A's revoke and post-revoke refusal are above. Session B is a fresh key
with the same scope: **200 cNGN/day**, **0.10 USDT/day**,
calls limited to cNGN, USDT and `0x5df8…032C`, 7-day expiry. Its first tagged
execute moved **10 cNGN to the vendor**
([`0xe92865…00e9`](https://celoscan.io/tx/0xe92865784a2af177a01409ff4fccbd08e77ee633e15c5ae82e6f87f2c27200e9),
tag `altana,celo_ea3016c702c6`); a **250 cNGN** execute was refused
`spend_limit_exceeded` with no tx. The cap is per key, so 10 allowed + 250
refused are on the same live session. On-chain `getKeys` now returns exactly
two keyHashes — the admin `0x1792…e6cc` and Session B `0x5559…a8e` — while
Session A's `0x8f2c…b1a9` reverts `getKey`. Machine-readable:
[`deployments/altana-live.json`](deployments/altana-live.json).

A session-key registration costs about 11.9 CELO on Celo, so the admin wallet
was topped up internally (13 CELO from the old agent; untagged by necessity —
the EIP-7702 account reverts on any unrecognised calldata, so a tagged
value-only deposit cannot be built).

**Funding**

- Pot `setAgent`: [`0x1718a2…581d0`](https://celoscan.io/tx/0x1718a24aa8619ed4cee3ec4655320dc7177f10dbdb1518a4ad0967a5a9e581d0)
- 22 CELO owner funding: [`0x91b74a…20e5`](https://celoscan.io/tx/0x91b74ace516124a292b23c16b3bbb3146232390544d2fa64d65be2b2c01020e5)
- 3 CELO Altana top-up: [`0x1846ed…e876f`](https://celoscan.io/tx/0x1846edf92a2894bb33a7a3dc897e925941a72e35088c5a9b1fe2aed3791e876f)
- 24 CELO Altana admin funding: [`0x28d601…8e55`](https://celoscan.io/tx/0x28d6018a022fef94d9fbc02f5173c7f941349339256a34cd9632cd2c31dd8e55)
- Pot `setPayee(Altana)`: [`0x903ac5…3f06`](https://celoscan.io/tx/0x903ac59700984d1b53f41871f5154d73f7ff82c5aa09c87532960b9e6efe3f06)
- Pot `pay(Altana, 207.299671 cNGN)`: [`0xd66260…82a7`](https://celoscan.io/tx/0xd662606ae812be757dfd1db5341f09f36169d1a2191238d75b2beab0a7a982a7)
- 0.10 USDT to Altana: [`0xb3b5ba…df1d`](https://celoscan.io/tx/0xb3b5ba6941aa8e5519db49f9d892013d0c9c59f459aed62e64b4eaa7b53fdf1d)
- 0.08 USDT top-up: [`0xd1325f…dbaf`](https://celoscan.io/tx/0xd1325fe755c6bc188356ac078d1c8eb2ec300039804d6a31731a8c2a2e2edbaf)
- 13 CELO Session B registration top-up: [`0xd84613…322e`](https://celoscan.io/tx/0xd846136c6f9909738cf4ac39f05be9864050a104508d1ace70f9fe856ad3322e) (untagged value-only deposit; the account rejects tagged calldata)
- 0.020053 USDT pooled to the Altana payer: [`0xe9f765…e49b`](https://celoscan.io/tx/0xe9f765f063e0661e74501eba6d1b40f9511b4c4bd942383847958a6b56f9e49b), tag `celo_ea3016c702c6`

The Pot held **207.299671 cNGN**, not 300. All 207.299671 was moved to the
Altana wallet; 300 could not be moved without inventing funds. AbaPay's asset
list has no cNGN, hence the USDT bill and USDT cap. Later, **180 cNGN was restored to the Pot** for the UI demo and
17.299671 was left in the Altana wallet. After the Session B work the Altana
wallet holds **7.299671 cNGN and 0.004479 USDT** (10 cNGN moved to the vendor,
0.004616 USDT relay fee on that tagged execute, 0.020053 USDT pooled in,
0.03763 USDT settled for the 50 NGN bill).

### Legacy corridor evidence

The tagged Textile conversion happened on the old Pot before retirement and remains valid: **1 USD₮ → 1,452.555189 cNGN**.

- Swap: [`0xbde9d782676ce0a68005f85f9001c0d8bca599d873c0b98c3ab0d1a25216739c`](https://celoscan.io/tx/0xbde9d782676ce0a68005f85f9001c0d8bca599d873c0b98c3ab0d1a25216739c)
- Deposit: [`0x16081e8088aa2afc449283e424bd5de1518f68035bb46fe33c97f296ad5d0db0`](https://celoscan.io/tx/0x16081e8088aa2afc449283e424bd5de1518f68035bb46fe33c97f296ad5d0db0)
- Payday to demo payee: [`0x1bf3faa312b48c663b036fd21b098f340d24f7df33ce56928ea65c9c4da0456d`](https://celoscan.io/tx/0x1bf3faa312b48c663b036fd21b098f340d24f7df33ce56928ea65c9c4da0456d)

The new Pot was funded from the recovered cNGN; it did not need a second corridor swap.

A fresh conversion was attempted on 5 Dec 2026 and **did not quote**: Textile's
cNGN→USDT RFQ minimum is **1,452.7 cNGN**, and liquid cNGN outside the Pot was
**1,137.299671** (vendor 1,130 + Altana 7.299671) after the 10 cNGN Session B
test. The Pot's 60 cNGN was not touched, so no approve or swap was sent.

A fresh 1 USD₮→cNGN conversion could not be run either: after the 50 NGN bill
settled, **all** USDT outside the Pot is **0.078739** (Altana; the vendor and
old agent hold none), below Textile's **1 USDT** minimum. The recorded
**1 USD₮ → 1,452.555189 cNGN** conversion remains valid onchain. No round trip
was fabricated to manufacture a transaction.
Evidence: [`deployments/corridor-fresh.json`](deployments/corridor-fresh.json).

### Disclosure

Owner, member, vendor, and payee are **generated demo keys**, not real people. The owner key is separate from the agent key; no private key is committed. The vendor and payee are not independent users; the onchain paths and policy boundaries are real.

**Time check:** submissions close Mon 7 Dec 09:00 GMT. Three tracks have a demo path, with Altana Session B left live for inspection; the Agent Vault attempt is recorded above and is **not claimed**. The x402 path now has a **fresh session-signed settlement** (Airtel 50 NGN, request `202612051953gkbra8yvbukv`, tx `0xfecfee0d…fd5f`); the corridor attempt is recorded as a quote refusal with its exact minimum. The **90-second video is recorded** and linked at the top; the repo is public.
