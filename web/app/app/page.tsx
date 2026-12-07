"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import AppShell from "@/components/app-shell";
import ActivityRow from "@/components/activity-row";
import BalanceCard, { CardAction } from "@/components/balance-card";
import SpendSheet from "@/components/spend-sheet";
import Tiles, { Tile } from "@/components/tiles";
import { ChevronRight, ShieldIcon } from "@/components/icons";
import { getPersona, Persona, readPersonaId } from "@/lib/personas";
import { useVessel, VesselState } from "@/components/use-vessel";

const PENDING_REQUEST = "0x36516fd41f31d690395de6f75de08bffc49079e9ddfbe696adabb345f04dbb70";

export default function AppHome() {
  const { state, error, reload } = useVessel(false);
  const [persona, setPersona] = useState<Persona | null>(null);
  const [sheet, setSheet] = useState(false);

  useEffect(() => {
    const id = readPersonaId();
    if (id) setPersona(getPersona(id));
    if (new URLSearchParams(window.location.search).get("spend")) setSheet(true);
    const open = () => setSheet(true);
    window.addEventListener("vessel:spend", open);
    return () => window.removeEventListener("vessel:spend", open);
  }, []);

  const pot = num(state?.balance);
  const remaining = num(state?.card?.remaining);
  const spent = num(state?.card?.spent);
  const cap = num(state?.card?.cap);
  const paydaySpent = num(state?.payday?.spent);
  const paydayLeft = Math.max(0, num(state?.payday?.cap) - paydaySpent);

  const totalView =
    persona?.id === "mateo"
      ? { value: money(paydaySpent), caption: "Paid to you · contractor" }
      : { value: money(pot), caption: "Team pot · live on Celo" };

  const cardView = {
    value: money(remaining),
    caption: `${remaining} of ${cap} cNGN left · agent card`,
  };

  const primary =
    persona?.id === "sam"
      ? { label: "Spend", onClick: () => setSheet(true) }
      : persona
        ? { label: persona.center.label, href: persona.center.href }
        : null;

  const tiles: Tile[] =
    persona?.id === "jordan"
      ? [
          { value: int(paydayLeft), label: "Payday left", tint: "bg-butter", icon: "trend" },
          { value: int(pot), label: "In the pot", tint: "bg-lav", icon: "wallet" },
          { value: int(paydaySpent), label: "Paid out", tint: "bg-mint", icon: "card" },
        ]
      : persona?.id === "mateo"
        ? [
            { value: int(paydaySpent), label: "Paid to you", tint: "bg-mint", icon: "wallet" },
            { value: "0", label: "Pending", tint: "bg-lav", icon: "trend" },
            { value: "0", label: "Fees", tint: "bg-butter", icon: "card" },
          ]
        : [
            { value: int(pot), label: "Cash", tint: "bg-lav", icon: "wallet" },
            { value: int(remaining), label: "Card left", tint: "bg-mint", icon: "card" },
            { value: int(spent), label: "Spent", tint: "bg-butter", icon: "trend" },
          ];

  return (
    <AppShell title={persona?.homeTitle}>
      {!state ? (
        <Skeleton />
      ) : (
        <>
          <BalanceCard
            total={totalView}
            card={cardView}
            actions={
              <>
                {primary && "onClick" in primary ? (
                  <CardAction onClick={primary.onClick}>{primary.label}</CardAction>
                ) : primary && "href" in primary ? (
                  <CardAction href={primary.href}>{primary.label}</CardAction>
                ) : null}
                <CardAction href="/app/activity" variant="ghost">
                  History
                </CardAction>
                <CardAction href="/app/rules" variant="ghost">
                  Rules
                </CardAction>
              </>
            }
          />

          <div className="mt-3">
            <Tiles items={tiles} />
          </div>

          <RoleCard persona={persona} state={state} pot={pot} remaining={remaining} cap={cap} paydayLeft={paydayLeft} onSpend={() => setSheet(true)} />

          <section className="mt-5 rounded-[28px] bg-white p-4 shadow-[0_10px_30px_-26px_rgba(8,23,15,0.5)]">
            <div className="flex items-baseline justify-between">
              <h2 className="text-[15px] font-semibold tracking-[-0.02em]">Activity</h2>
              <Link href="/app/activity" className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink/40">
                See all
              </Link>
            </div>
            <div className="mt-1">
              {state.activity.slice(0, 4).map((a, i, arr) => {
                const row = present(a);
                return (
                  <ActivityRow
                    key={a.id}
                    title={row.title}
                    sub={row.sub}
                    amount={row.amount}
                    amountNote={row.amountNote}
                    tone={row.tone}
                    kind={a.kind}
                    glyph={row.glyph}
                    last={i === arr.length - 1}
                    href={a.txHash ? `https://celoscan.io/tx/${a.txHash}` : undefined}
                  />
                );
              })}
            </div>
          </section>

          <p className="mt-4 px-1 text-center text-[10px] text-ink/30">
            {error ? `Live state unavailable · ${error}` : "Read from Celo · every write is tagged"}
          </p>

          <SpendSheet open={sheet} onClose={() => setSheet(false)} onDone={reload} remaining={state.card.remaining} />
        </>
      )}
    </AppShell>
  );
}

function RoleCard({
  persona,
  state,
  pot,
  remaining,
  cap,
  paydayLeft,
  onSpend,
}: {
  persona: Persona | null;
  state: VesselState;
  pot: number;
  remaining: number;
  cap: number;
  paydayLeft: number;
  onSpend: () => void;
}) {
  if (persona?.id === "ava") {
    return (
      <section className="mt-3 rounded-[28px] bg-[#101512] p-4 text-white">
        <div className="flex items-center justify-between">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/40">Your last call</p>
          <span className="rounded-full bg-mint/20 px-2 py-1 text-[9px] font-semibold text-lime">paid once</span>
        </div>
        <p className="mt-3 text-[26px] font-semibold tracking-[-0.04em]">Design tool · 90</p>
        <p className="mt-1 text-[12px] text-white/45">
          Over the cap. You approved; the agent retried once.
        </p>
        <div className="mt-4 flex gap-2">
          <Link
            href={`/approve/${PENDING_REQUEST}`}
            className="flex items-center gap-1 rounded-full bg-white px-4 py-2.5 text-[12px] font-semibold text-ink"
          >
            Open receipt <ChevronRight className="h-3.5 w-3.5" />
          </Link>
          <Link href="/app/rules" className="rounded-full bg-white/10 px-4 py-2.5 text-[12px] font-semibold text-white/70">
            Rules
          </Link>
        </div>
      </section>
    );
  }

  if (persona?.id === "jordan") {
    return (
      <section className="mt-3 rounded-[28px] bg-white p-4 shadow-[0_10px_30px_-26px_rgba(8,23,15,0.5)]">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ink/40">Payday</p>
            <p className="mt-1 text-[24px] font-semibold tracking-[-0.04em]">{paydayLeft} left</p>
            <p className="mt-1 text-[12px] text-ink/45">Cap {state.payday.cap} · paid {state.payday.spent}</p>
          </div>
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-butter text-[#5C521C]">
            <ShieldIcon className="h-4 w-4" />
          </span>
        </div>
        <Link href="/payday" className="mt-4 flex items-center justify-center gap-1 rounded-full bg-forest px-4 py-3 text-[12px] font-semibold text-lime">
          Run payday <ChevronRight className="h-3.5 w-3.5" />
        </Link>
      </section>
    );
  }

  if (persona?.id === "mateo") {
    return (
      <section className="mt-3 rounded-[28px] bg-white p-4 shadow-[0_10px_30px_-26px_rgba(8,23,15,0.5)]">
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ink/40">Contractor</p>
        <p className="mt-1 text-[24px] font-semibold tracking-[-0.04em]">You got paid.</p>
        <p className="mt-1 text-[12px] text-ink/45">30 cNGN landed in cNGN, with a receipt you can open.</p>
        <Link href="/app/activity" className="mt-4 flex items-center justify-center gap-1 rounded-full bg-forest px-4 py-3 text-[12px] font-semibold text-lime">
          Open receipts <ChevronRight className="h-3.5 w-3.5" />
        </Link>
      </section>
    );
  }

  return (
    <section className="mt-3 rounded-[28px] bg-white p-4 shadow-[0_10px_30px_-26px_rgba(8,23,15,0.5)]">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ink/40">Sam&apos;s card</p>
          <p className="mt-1 text-[24px] font-semibold tracking-[-0.04em]">
            {remaining}
            <span className="ml-1 text-[12px] font-medium text-ink/35">of {cap} cNGN</span>
          </p>
          <p className="mt-1 text-[12px] text-ink/45">Domain &amp; tools · {state.card.periodDays} days · active</p>
        </div>
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-mint text-[#1F6B4A]">
          <ShieldIcon className="h-4 w-4" />
        </span>
      </div>

      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-ink/[0.06]">
        <div className="h-full rounded-full bg-forest" style={{ width: `${Math.min(100, cap ? (remaining / cap) * 100 : 0)}%` }} />
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2">
        <button onClick={onSpend} className="focus-ring rounded-full bg-forest px-4 py-3 text-[12px] font-semibold text-lime">
          Spend from card
        </button>
        <Link href="/app/rules" className="focus-ring rounded-full bg-ink/[0.04] px-4 py-3 text-center text-[12px] font-semibold text-ink/70">
          Card rules
        </Link>
      </div>
    </section>
  );
}

function present(a: VesselState["activity"][number]) {
  if (a.kind === "funding")
    return { title: "Vessel funded", sub: a.actor, amount: a.amount, amountNote: "cNGN", tone: "success" as const, glyph: undefined };
  if (a.kind === "payment")
    return { title: "Card payment", sub: a.detail, amount: a.amount, amountNote: "cNGN", tone: "neutral" as const, glyph: undefined };
  if (a.kind === "payout")
    return {
      title: a.title === "Payday" ? "Payday" : "Paid after approval",
      sub: a.detail || a.actor,
      amount: a.amount,
      amountNote: a.amount ? "cNGN" : undefined,
      tone: "success" as const,
      glyph: a.title === "Payday" ? undefined : ("check" as const),
    };
  if (a.title.startsWith("Refused"))
    return { title: "Held for approval", sub: a.detail, amount: a.amount, amountNote: "cNGN", tone: "pending" as const, glyph: undefined };
  return { title: "Owner approved", sub: a.detail, amount: undefined, amountNote: undefined, tone: "success" as const, glyph: "check" as const };
}

function Skeleton() {
  return (
    <div className="animate-pulse space-y-3">
      <div className="h-[248px] rounded-[34px] bg-ink/10" />
      <div className="grid grid-cols-3 gap-2.5">
        <div className="h-[118px] rounded-[24px] bg-ink/5" />
        <div className="h-[118px] rounded-[24px] bg-ink/5" />
        <div className="h-[118px] rounded-[24px] bg-ink/5" />
      </div>
      <div className="h-[140px] rounded-[28px] bg-ink/5" />
    </div>
  );
}

function num(value: string | number | undefined | null) {
  const n = Number(value ?? 0);
  return Number.isFinite(n) ? n : 0;
}

function money(n: number) {
  return n.toFixed(2);
}

function int(n: number) {
  return String(Math.round(n));
}
