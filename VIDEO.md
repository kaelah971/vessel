# Vessel — demo videos

**Main demo (3:00):** [web/public/video/vessel-demo-3min.mp4](web/public/video/vessel-demo-3min.mp4) — 1280×720, 30 fps, American female voice, captions burned in. Live: https://heyvessel.vercel.app/video/vessel-demo-3min.mp4

**Short cut (1:30):** [web/public/video/vessel-demo.mp4](web/public/video/vessel-demo.mp4) — the 90-second cut with the American female voiceover. It uses the earlier visual edit; the 3-minute version is the main demo.

The 3-minute version follows the structure of the ClipPay reference: a cold-open problem story, full-site reveal, both sides of the product, a cheat/refusal proof, the integration explainer, and an end card. Voice: `en-US-JennyNeural` at +0%, calm and instructional.

## 3-minute storyboard

| Time | Picture | Narration beat |
|---|---|---|
| 0:00–0:27 | Dark phone chat: the founder's card gets screenshotted into the team group; a subscription expires. | A small studio runs on one card. No limit, no record, no idea who said yes. Payday is split; the contractor waits. It is a structure problem. |
| 0:27–0:38 | Landing page reveal. | So I built Vessel. One pot. One agent. A card for buying. A payday for paying people. |
| 0:38–0:52 | Full landing scroll: hero, phone mock, feature columns. | An account, a limit per person, an approval path, a receipt. |
| 0:52–1:22 | Who → Amara (owner) → home → Total/Income → rules → last call. | Play both sides like a judge. First the owner: 60 cNGN pot, 100 cNGN cap, one allowlisted vendor, a 90 cNGN refusal, approved and paid once. |
| 1:22–1:42 | Who → Tobi (spender) → home → spend sheet → activity. | Now the spender. Tobi sees a card, not the pot. Twenty cNGN domain renewal, inside the card, no approval. The receipt lands in the same ledger. |
| 1:42–2:02 | Who → Kofi (treasury) → payday page → receipt. | Friday. Kofi runs payday. Thirty cNGN to Ines, outside the team. Same agent, same pot, same receipt. |
| 2:02–2:24 | Approval page: 90 cNGN over cap, paid-once trail. | Try to cheat: 90 against 60. The chain refuses; nothing moves. The owner approves; the retry pays once; a second retry is refused. |
| 2:24–2:48 | “Under the hood” integration cards. | Textile, Altana, Self, x402; every write carries the Celo tag. |
| 2:48–3:00 | End card. | Vessel. Team money, onchain. heyvessel.vercel.app. |

## 3-minute narration (recorded)

> A small studio in Lagos runs on the founder's card. It gets screenshotted into a group chat. No limit. No record. No idea who said yes. A subscription lapses on a Friday, and the site goes down. Payday is split across three apps, and the contractor is still waiting for proof. That is not a money problem. It is a structure problem.
>
> So I built Vessel. One pot. One agent. A card for buying. A payday for paying people. Rules the chain enforces.
>
> Vessel gives a small team an account, a limit per person, an approval path, and a receipt. The owner sets the rules. The agent does the buying. Nobody hands over a card.
>
> Let me play both sides, the way a judge can. First, I am the owner. This is Amara's home. The pot holds sixty cNGN. The card has a hundred cNGN cap for thirty days, with one allowlisted vendor. The last call: a ninety cNGN design tool was refused onchain, because only sixty remained. Amara approved it. The agent retried once. Paid. The ledger names her.
>
> Now I am Tobi, the product lead. Tobi does not see the pot's controls. Tobi sees a card. He renews the domain. Twenty cNGN. The vendor is allowlisted, the card has room, so it pays without asking. The receipt lands in the same ledger.
>
> Friday. Kofi runs payday. Thirty cNGN to Ines, the copywriter. She is outside the team, so this is not a card spend. It is a payday, with its own cap and its own allowlist. Same agent. Same pot. Same receipt.
>
> Now let me try to cheat. A ninety cNGN charge, when only sixty is left. The chain refuses. Nothing moves. The owner approves. The agent retries once. A second retry is refused. The machine works until it shouldn't, then a human decides.
>
> Three rails make it real. Textile quotes dollars into cNGN and settles in one transaction. Altana caps what the agent can spend, and revokes in one transaction. Self proves the agent is backed by a real human. x402 pays a real bill: fifty naira of airtime, settled in USDT. Every write carries the Celo tag.
>
> Vessel. Team money, onchain. The machine works until it shouldn't. Then a human decides. Try it at heyvessel.vercel.app.

---

## 90-second cut

**Format:** screen capture, 1280×720, 30 fps, captions burned in, voiceover optional.

**Rule for the shoot:** do not spend. Every shot below is read-only or replays a
transaction that already exists. Nothing touches the 60 cNGN.

---

## Shot list

| Time | Picture | Caption | Voiceover |
|---|---|---|---|
| 0:00–0:07 | Black. Pot address and `60 cNGN` fade in. | `0xdf97…06d9 · 60 cNGN` | A small studio in Lagos keeps its money in a contract. An agent is allowed to spend it. |
| 0:07–0:16 | Staged WhatsApp card screenshot, then a lapsed-site tab. | `no limit · no record · no owner` | Today the founder's card gets screenshotted into a group chat. No limit, no record, no idea who said yes. |
| 0:16–0:26 | Live team page. Owner, agent, card, payday. | `card 100 cNGN / 30 days · payday 30` | Vessel gives the team one pot, one agent, and two rules: a card for buying, a payday for paying people. |
| 0:26–0:40 | `POST /api/agent/quote` → `renew the domain`. Scroll the checks. | `allow · 20 cNGN · allowlisted · under cap` | Before it spends, the agent asks the chain. Twenty cNGN to the registrar: allowlisted, under the cap, balance covers it. |
| 0:40–0:50 | `GET /api/receipt/0x0246…` — decoded `spend`, `tag.valid: true`. | `receipt · who · how much · which key` | It pays, and the receipt proves it: who, how much, which key, and the attribution tag. |
| 0:50–1:04 | Quote `renew the design tool` → `OverCap`, 90 vs 60. Then the existing refusal tx, approval, and retry. | `refused · nothing moved · owner approved` | Now ninety. Over the cap. The chain refuses; nothing leaves. Ada approves from her phone, and the retry is the only payment. |
| 1:04–1:14 | 402 challenge, then `GET /api/receipt/0xfecf…` → `transferWithAuthorization`, 37,630. | `Airtel 50 NGN · 0.03763 USDT` | Same ledger pays a real bill over x402. Fifty naira of airtime, settled in USDT by the agent's session key. |
| 1:14–1:26 | `/api/ledger`: rows across Pot, Altana, x402, Textile, one refusal. Counts. | `12 rows · 8 tagged · 1 refusal` | One ledger, four rails, one refusal recorded honestly. Every row links to its transaction. |
| 1:26–1:36 | Session A revocation, then Session B grant: cap 250, expiry 12 Dec. | `revoked in one tx · cap · expiry` | Revoke is one transaction. Session A is gone; the agent's next call reverts. That is the whole safety model. |
| 1:36–1:44 | Payday page, contractor receipt. | `payday · 30 cNGN` | And on Friday, the same agent runs payday. |
| 1:44–1:52 | Pot address, tag, repo URL. | `github.com/kaelah971/vessel` | The machine works until it shouldn't. Then a human decides. |

---

## Voiceover script (read straight)

A small studio in Lagos keeps its money in a contract. An agent is allowed to spend it.

Today the founder's card gets screenshotted into a group chat. No limit, no record, no idea who said yes.

Vessel gives the team one pot, one agent, and two rules: a card for buying, a payday for paying people.

Before it spends, the agent asks the chain. Twenty cNGN to the registrar: allowlisted, under the cap, balance covers it.

It pays, and the receipt proves it: who, how much, which key, and the attribution tag.

Now ninety. Over the cap. The chain refuses; nothing leaves. Ada approves from her phone, and the retry is the only payment.

Same ledger pays a real bill over x402. Fifty naira of airtime, settled in USDT by the agent's session key.

One ledger, four rails, one refusal recorded honestly. Every row links to its transaction.

Revoke is one transaction. Session A is gone; the agent's next call reverts. That is the whole safety model.

And on Friday, the same agent runs payday.

The machine works until it shouldn't. Then a human decides.

---

## Before recording

1. Open these tabs in order: `/`, `/api/agent/quote` (use the signed script output),
   `/api/receipt/0x0246…`, `/api/receipt/0xfecf…`, `/api/ledger`, Celoscan for the
   refusal tx `0x44129133…`, and Session A revoke.
2. Browser zoom 125%, 1280×720 viewport, dark tab bar, cursor hidden on static shots.
3. Signed calls: `node web/capture-runtime.mjs` prints the exact JSON; record the
   terminal for those two shots, not a fake UI.
4. Never press Approve or Run payday in the live UI during the shoot.

## Numbers to keep straight on screen

| Thing | Value |
|---|---|
| Pot | `0xdf97446ccb8dd646ee603a5fad685376258606d9` |
| Balance / spent / cap | 60 / 40 / 100 cNGN |
| Domain spend | 20 cNGN, tx `0x024651e6…e719817` |
| Design refusal | 90 cNGN vs 60 remaining, tx `0x44129133…c59363d` |
| x402 settlement | 0.03763 USDT, tx `0xfecfee0d…a99fd5f` |
| Ledger | 12 rows · 8 tagged · 3 untagged by design · 1 refusal |
| Self agent | ID 267 · `0x929Eb2079a5CA73D401C5906A294984Dd924Dc57` |
