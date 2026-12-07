"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUpRight, ChevronLeft, ChevronRight, ShieldIcon } from "@/components/icons";
import { PENDING_REQUEST, writePersonaId } from "@/lib/personas";
import { DEMO_WORKSPACE, writeActiveWorkspaceId } from "@/lib/workspaces";

const steps = [
  {
    n: "01",
    title: "You are the owner",
    body: "Amara's home shows one balance, one card and one allowlisted vendor. The card has a 100 cNGN cap for 30 days. The 90 cNGN design tool in “Your last call” was refused onchain because only 60 cNGN remained.",
    primary: { label: "Open Amara's home", seat: "ava" as const, href: "/app?judge=1" },
    secondary: { label: "Open the refusal receipt", href: `/approve/${PENDING_REQUEST}?judge=1` },
  },
  {
    n: "02",
    title: "You are the spender",
    body: "Tobi sees a card, not the balance. He asks the agent to renew the domain for 20 cNGN. The vendor is allowlisted and the card has room, so it pays without asking. The spend sheet opens in judge mode; nothing is sent.",
    primary: { label: "Open Tobi's spend sheet", seat: "sam" as const, href: "/app?spend=1&judge=1" },
    secondary: { label: "See the domain receipt", href: "/app/activity?judge=1" },
  },
  {
    n: "03",
    title: "You are the treasury",
    body: "Kofi runs payday. Thirty cNGN goes to Ines, the copywriter, outside the team. It has its own cap and its own allowlist, and it uses the same agent and the same Vessel.",
    primary: { label: "Open Kofi's payday", seat: "jordan" as const, href: "/payday?judge=1" },
    secondary: { label: "See the payday receipt", href: "/payday?judge=1" },
  },
];

export default function JudgePage() {
  const router = useRouter();

  function enter(seat: "ava" | "sam" | "jordan", href: string) {
    writeActiveWorkspaceId(DEMO_WORKSPACE.id);
    writePersonaId(seat);
    router.push(href);
  }

  return (
    <div className="studio min-h-dvh">
      <div className="mx-auto w-full max-w-[820px] bg-paper px-5 pb-16 pt-5 sm:px-8">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="focus-ring flex h-11 w-11 items-center justify-center rounded-full bg-white/80 text-ink/70 shadow-sm"
            aria-label="Back"
          >
            <ChevronLeft className="h-5 w-5" />
          </Link>
          <span className="rounded-full border border-ink/10 bg-white/60 px-3 py-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-ink/45">
            judge walkthrough
          </span>
        </div>

        <main className="pt-8">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-ink/40">
            For judges · about 3 minutes
          </p>
          <h1 className="mt-3 max-w-[640px] text-[40px] font-semibold leading-[0.98] tracking-[-0.05em] sm:text-[54px]">
            Play both sides.
            <br />
            Break it. Check the chain.
          </h1>
          <p className="mt-4 max-w-[560px] text-[14px] leading-relaxed text-ink/55">
            This is the live Vessel demo on Celo mainnet. The owner, the spender and the treasury each see a
            different side of the same Vessel. Every write is disabled in judge mode, so you can click through
            without moving money.
          </p>

          <ul className="mt-8 border-b border-line">
            {[
              ["Altana", "A session key with a 200 cNGN/day cap, an allowlist and an expiry. Revoked in one transaction."],
              ["Textile FX", "Dollars into local money at a firm quote. cNGN reaches a recipient outside the team."],
              ["Self Agent ID", "Unsigned agents get 401. Agent 267 is human-backed and served."],
              ["x402 · AbaPay", "A real Airtel 50 NGN bill settled in USDT with a receipt."],
            ].map(([tag, body]) => (
              <li key={tag} className="border-t border-line py-4">
                <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-ink/35">{tag}</p>
                <p className="mt-1 text-[13px] leading-relaxed text-ink/65">{body}</p>
              </li>
            ))}
          </ul>

          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            {steps.map((step) => (
              <section
                key={step.n}
                className="flex flex-col rounded-[26px] bg-white p-5 shadow-[0_14px_40px_-30px_rgba(8,23,15,0.55)] ring-1 ring-black/[0.04]"
              >
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-forest text-[10px] font-semibold text-lime">
                    {step.n}
                  </span>
                  <p className="text-[14px] font-semibold tracking-[-0.01em]">{step.title}</p>
                </div>
                <p className="mt-2 flex-1 text-[12px] leading-relaxed text-ink/50">{step.body}</p>
                <button
                  type="button"
                  onClick={() => enter(step.primary.seat, step.primary.href)}
                  className="focus-ring mt-4 flex items-center justify-center gap-1 rounded-full bg-forest px-4 py-2.5 text-[11px] font-semibold text-lime"
                >
                  {step.primary.label} <ChevronRight className="h-3.5 w-3.5" />
                </button>
                <Link
                  href={step.secondary.href}
                  className="mt-2 flex items-center justify-center gap-1 rounded-full bg-ink/[0.04] px-4 py-2.5 text-[11px] font-semibold text-ink/65"
                >
                  {step.secondary.label}
                </Link>
              </section>
            ))}

            <section className="flex flex-col rounded-[26px] bg-[#101512] p-5 text-white shadow-[0_14px_40px_-30px_rgba(8,23,15,0.55)] sm:col-span-2">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-[10px] font-semibold text-lime">
                  04
                </span>
                <p className="text-[14px] font-semibold">Now try to break it</p>
              </div>
              <p className="mt-2 max-w-[560px] text-[12px] leading-relaxed text-white/50">
                Ninety cNGN against sixty. The chain refuses; nothing moves. Amara approves; the agent retries
                exactly once. A second retry reverts <span className="font-mono text-white/70">RequestExecuted</span>.
                The approval receipt shows the whole trail.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link
                  href={`/approve/${PENDING_REQUEST}?judge=1`}
                  className="flex items-center gap-1 rounded-full bg-lime px-4 py-2.5 text-[11px] font-semibold text-forest"
                >
                  Open the receipt <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/app/rules?judge=1"
                  className="rounded-full bg-white/10 px-4 py-2.5 text-[11px] font-semibold text-white/70"
                >
                  See the rules
                </Link>
              </div>
            </section>
          </div>

          <section className="mt-3 flex flex-col gap-3 rounded-[26px] bg-mint/70 p-5 text-[#1F6B4A] sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2.5">
              <ShieldIcon className="mt-0.5 h-4 w-4 shrink-0" />
              <div>
                <p className="text-[13px] font-semibold">Every payment has a receipt.</p>
                <p className="mt-1 text-[11px] leading-relaxed opacity-75">
                  The proof page lists every transaction, the Altana key, the Textile swap, Self and the x402 bill.
                </p>
              </div>
            </div>
            <Link
              href="/proof"
              className="flex shrink-0 items-center justify-center gap-1 rounded-full bg-forest px-4 py-2.5 text-[11px] font-semibold text-lime"
            >
              Open the proof <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </section>

          <p className="mt-5 text-center text-[10px] leading-relaxed text-ink/35">
            Vessel is built for Agents Open for Business on Celo. The demo keys are generated; do not send real
            funds to them.
          </p>
        </main>
      </div>
    </div>
  );
}
