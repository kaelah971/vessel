# Vessel — 90-second demo

**Format:** screen capture, 1280×720, 30 fps, captions burned in, voiceover optional.

**Recorded:** [web/public/video/vessel-demo-3min.mp4](web/public/video/vessel-demo-3min.mp4) — 3 minutes, 1280×720, female voiceover, captions burned in. Live URL: https://heyvessel.vercel.app/video/vessel-demo-3min.mp4. A 90-second cut lives at [web/public/video/vessel-demo.mp4](web/public/video/vessel-demo.mp4).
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
| 1:44–1:52 | Pot address, tag, repo URL. | `github.com/kaelah971/pot` | The machine works until it shouldn't. Then a human decides. |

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
