# Security

Vessel moves demo money on Celo mainnet. This page says what it protects, how, and what it does not cover.

## What is protected

**The team's money.** It sits in the Pot contract (`0xdf97…06d9`), not in a Vessel account. The agent key is separate from the owner key. The Pot enforces the card cap and the vendor allowlist onchain, so a bug or a bad prompt cannot spend past them.

**The agent's authority.** The agent also has an Altana session key with a 200 cNGN/day cap, a contract allowlist and an expiry. The owner can revoke it in one transaction; the next call fails before any transaction is broadcast.

**The approval.** A refused spend is recorded as a request. The owner approves it; the agent retries exactly once. `retry` marks the request executed before transferring, so a second retry reverts. Nothing moves before approval.

**Payday.** Payday has its own cap and its own recipient allowlist. A card spend cannot drain the payday budget.

**The record.** Every Vessel write carries the ERC-8021 tag `celo_ea3016c702c6`. `/api/proof/:tx` reports whether the tag is present. The ledger is the chain, not a Vessel database.

**Judge mode.** The judge walkthrough opens write screens with actions disabled. It never sends a transaction. Preview workspaces are browser-local and cannot move funds.

**Keys.** Private keys are not committed. The demo owner and agent keys are generated demo keys, not real people. The root `.env` and `web/.env.local` are gitignored.

## What is not covered

- **No third-party audit.** The contract and the web app have not been audited.
- **The demo approval route holds the owner key.** `/api/approve` signs with the demo owner key on the server. A production build should require the owner's wallet signature; this demo is deliberately server-signed so a judge can exercise the flow.
- **The Altana passkey path is not the live grant.** The live grant used the private-key Altana path. The passkey flow is not claimed.
- **A fresh Textile swap is not available.** The tagged swap is historical; the current wallets are below the 1 USD₮ / 1,452.7 cNGN minimums. The current Pot was funded from recovered cNGN.
- **The Self approval is not nullifier-bound.** The SDK verifies signed agent requests; it does not expose a nullifier-bound owner approval. The demo does not claim that criterion.
- **The agent key governs every factory Vessel.** The factory sets the app's agent wallet as the agent on every workspace, and the write API accepts any Vessel where that agent is set. The owner still controls the card, vendor and payee policy from their own wallet; the server cannot spend outside it. `/setup` is owner-signed. Without a wallet, creation is a local preview.
- **Seat signatures are app-level.** On non-demo workspaces, a spend needs the policy member's signature and payday needs the finance wallet's signature, falling back to the owner, before the agent broadcasts. `/who` can also establish a signed HttpOnly session for the matching seat wallet; spend and payday accept that session. `VesselRoles` only stores the finance address and can be set only by the Vessel owner; it cannot move funds. The demo Vessel and Meridian Studio stay open for judges. The agent key can still move money inside the policy, so a compromised server is bounded by the caps, not eliminated.
- **The fiat provider holds the KYC and bank leg.** `/fund` forwards the wallet, transfer details and an EIP-712 proof to Textile's Ramp API. Identity documents are entered on Textile's hosted verification page; Vessel does not store them. The app stores no provider API key. Textile routes through licensed providers such as Busha and Onstacks; a fully embedded Celo buy needs an Onstacks or cNGN/Strails merchant account.
- **Demo credit is not an onramp.** `/api/faucet` sends 20 cNGN from the vendor wallet to an empty, policy-set Vessel. The vendor key is server-side, and the balance check limits each empty vault to one claim. It is demo treasury money, not a fiat or CELO purchase.
- **Agent Vault is not claimed.** The attempt was blocked by a third-party anti-bot page. It is recorded, not hidden.
- **`buy` is on the roadmap.** It is not integrated yet and no `buy` payment is part of the demo.
- **The demo keys are public demo material.** Do not send real funds to the printed demo addresses.

## Report a problem

Please do not open a public issue for a security problem. Use GitHub's private report:

[Report a vulnerability](https://github.com/kaelah971/vessel/security/advisories/new)

Say what you found, how to reproduce it, and what it could cost. You will get a reply within three days. If it is real, it is fixed and you are credited, if you want to be.

## Known limit

If the demo server itself were compromised, the server-held owner key could sign an approval. That is why this build is a demo with a small balance and a separate agent key, not a production custody system. The production path is owner-wallet signing, not a server key.
