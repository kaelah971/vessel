"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import AppShell from "@/components/app-shell";
import { ChevronRight, ShieldIcon } from "@/components/icons";
import { useVessel } from "@/components/use-vessel";
import { getActiveWorkspace, shortAddress } from "@/lib/workspaces";

const PENDING_REQUEST = "0x36516fd41f31d690395de6f75de08bffc49079e9ddfbe696adabb345f04dbb70";

export default function RulesPage() {
  const { state } = useVessel(false);
  const [onchain, setOnchain] = useState(false);
  const [vault, setVault] = useState<string | undefined>();
  const [contractor, setContractor] = useState("the contractor");

  useEffect(() => {
    const workspace = getActiveWorkspace();
    setOnchain(Boolean(workspace.onchain && workspace.vault));
    setVault(workspace.vault);
    setContractor(workspace.seats.find((seat) => seat.id === "mateo")?.name ?? "the contractor");
  }, []);

  const live = state && (!vault || state.pot.toLowerCase() === vault.toLowerCase()) ? state : null;
  const active = Boolean(live && Number(live.card.cap) > 0);
  const vendorLabel =
    live?.vendor?.toLowerCase() === "0x46e907cf4695797f3e41300aa9505f797d5ce962"
      ? "Domain & tools"
      : "Allowlisted vendor";

  if (onchain && active) {
    return (
      <AppShell title="Rules">
        <section className="rounded-[30px] bg-[#101512] p-5 text-white">
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/40">Policy</p>
            <span className="rounded-full bg-lime/15 px-2 py-1 text-[9px] font-semibold text-lime">
              live onchain
            </span>
          </div>
          <p className="mt-3 text-[24px] font-semibold tracking-[-0.035em]">The owner set the rules.</p>
          <p className="mt-2 text-[12px] leading-relaxed text-white/45">
            This Vessel has its own card cap, vendor allowlist and payday cap. The contract enforces them
            before any money moves.
          </p>
        </section>

        <section className="mt-3 rounded-[30px] bg-white p-5 shadow-[0_14px_40px_-30px_rgba(8,23,15,0.55)]">
          <div className="flex items-baseline justify-between">
            <h2 className="text-[15px] font-semibold tracking-[-0.02em]">Card</h2>
            <span className="text-[10px] text-ink/35">{live!.card.periodDays} days</span>
          </div>
          <p className="mt-2 text-[26px] font-semibold tracking-[-0.04em]">
            {live!.card.cap}
            <span className="ml-1 text-[11px] font-medium text-ink/35">cNGN cap</span>
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <div className="rounded-2xl bg-ink/[0.03] p-3">
              <p className="text-[10px] text-ink/40">Remaining</p>
              <p className="tabular mt-1 text-[18px] font-semibold">{live!.card.remaining}</p>
            </div>
            <div className="rounded-2xl bg-ink/[0.03] p-3">
              <p className="text-[10px] text-ink/40">Spent</p>
              <p className="tabular mt-1 text-[18px] font-semibold">{live!.card.spent}</p>
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between rounded-2xl bg-mint/60 px-3 py-2.5">
            <div>
              <p className="text-[11px] font-semibold text-[#20513A]">{vendorLabel}</p>
              <p className="text-[10px] text-[#20513A]/60">the only vendor this card can pay</p>
            </div>
            <span className="rounded-full bg-white/70 px-2 py-1 text-[9px] font-semibold text-[#20513A]">
              {live!.card.allowed ? "allowlisted" : "not allowed"}
            </span>
          </div>
        </section>

        <section className="mt-3 rounded-[30px] bg-white p-5 shadow-[0_14px_40px_-30px_rgba(8,23,15,0.55)]">
          <div className="flex items-baseline justify-between">
            <h2 className="text-[15px] font-semibold tracking-[-0.02em]">Payday</h2>
            <span className="text-[10px] text-ink/35">{live!.payday.cap} cap</span>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <div className="rounded-2xl bg-ink/[0.03] p-3">
              <p className="text-[10px] text-ink/40">Paid</p>
              <p className="tabular mt-1 text-[18px] font-semibold">{live!.payday.spent}</p>
            </div>
            <div className="rounded-2xl bg-ink/[0.03] p-3">
              <p className="text-[10px] text-ink/40">Payee</p>
              <p className="mt-1 truncate text-[12px] font-semibold">
                {live!.payday.payeeAllowed ? contractor : "not allowed"}
              </p>
            </div>
          </div>
          <p className="mt-3 font-mono text-[9px] text-ink/30">{live!.payday.payee}</p>
        </section>

        <section className="mt-3 rounded-[30px] bg-white p-5 shadow-[0_14px_40px_-30px_rgba(8,23,15,0.55)]">
          <div className="flex items-baseline justify-between">
            <h2 className="text-[15px] font-semibold tracking-[-0.02em]">Agent</h2>
            <span className="text-[10px] text-ink/35">{shortAddress(live!.agent)}</span>
          </div>
          <p className="mt-2 text-[12px] leading-relaxed text-ink/50">
            The Vessel&apos;s own agent signs spends and payday. No delegated Altana session is attached to
            this workspace.
          </p>
        </section>

        <Link
          href="/setup"
          className="focus-ring mt-3 flex items-center justify-between gap-3 rounded-[24px] bg-white p-4 shadow-[0_10px_30px_-26px_rgba(8,23,15,0.5)]"
        >
          <div>
            <p className="text-[13px] font-semibold">Update the policy</p>
            <p className="mt-0.5 text-[11px] text-ink/45">Change caps, vendor or contractor. Resets the period.</p>
          </div>
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-forest text-lime">
            <ChevronRight className="!h-4 !w-4" />
          </span>
        </Link>

        <Link
          href="/app"
          className="focus-ring mt-2 flex items-center justify-between gap-3 rounded-[24px] bg-white p-4 shadow-[0_10px_30px_-26px_rgba(8,23,15,0.5)]"
        >
          <div>
            <p className="text-[13px] font-semibold">Back to the workspace</p>
            <p className="mt-0.5 text-[11px] text-ink/45">See the Vessel, its owner and its team.</p>
          </div>
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-forest text-lime">
            <ChevronRight className="!h-4 !w-4" />
          </span>
        </Link>
      </AppShell>
    );
  }

  if (onchain) {
    return (
      <AppShell title="Rules">
        <section className="rounded-[30px] bg-[#101512] p-5 text-white">
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/40">Policy</p>
            <span className="rounded-full bg-white/10 px-2 py-1 text-[9px] font-semibold text-white/50">
              not set yet
            </span>
          </div>
          <p className="mt-3 text-[24px] font-semibold tracking-[-0.035em]">No card or payday rules.</p>
          <p className="mt-2 text-[12px] leading-relaxed text-white/45">
            This Vessel is deployed but not active. Funding it and setting a card cap, vendor allowlist and
            payday rule are the next step.
          </p>
        </section>

        <Link
          href="/setup"
          className="focus-ring mt-3 flex items-center justify-between gap-3 rounded-[24px] bg-forest p-4 text-lime"
        >
          <div>
            <p className="text-[13px] font-semibold">Set up this workspace</p>
            <p className="mt-0.5 text-[11px] text-lime/55">Fund it and set the card and payday rules.</p>
          </div>
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-lime">
            <ChevronRight className="!h-4 !w-4" />
          </span>
        </Link>

        <Link
          href="/app"
          className="focus-ring mt-2 flex items-center justify-between gap-3 rounded-[24px] bg-white p-4 shadow-[0_10px_30px_-26px_rgba(8,23,15,0.5)]"
        >
          <div>
            <p className="text-[13px] font-semibold">Back to the workspace</p>
            <p className="mt-0.5 text-[11px] text-ink/45">See the Vessel, its owner and its team.</p>
          </div>
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-forest text-lime">
            <ChevronRight className="!h-4 !w-4" />
          </span>
        </Link>

        <p className="mt-4 px-2 text-center text-[10px] leading-relaxed text-ink/30">
          Card spends, payday and approvals stay off until this workspace has its own policy.
        </p>
      </AppShell>
    );
  }

  return (
    <AppShell title="Rules">
      <section className="rounded-[30px] bg-white p-5 shadow-[0_14px_40px_-30px_rgba(8,23,15,0.55)]">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ink/40">Tobi&apos;s card</p>
            <p className="mt-1.5 text-[28px] font-semibold leading-none tracking-[-0.045em]">
              {state?.card.cap ?? "100"}
              <span className="ml-1 text-[12px] font-medium text-ink/35">cNGN / {state?.card.periodDays ?? 30} days</span>
            </p>
          </div>
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-mint text-[#1F6B4A]">
            <ShieldIcon className="h-4 w-4" />
          </span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <div className="rounded-2xl bg-ink/[0.03] p-3">
            <p className="text-[10px] text-ink/40">Remaining</p>
            <p className="tabular mt-1 text-[20px] font-semibold">{state?.card.remaining ?? "60"}</p>
          </div>
          <div className="rounded-2xl bg-ink/[0.03] p-3">
            <p className="text-[10px] text-ink/40">Spent</p>
            <p className="tabular mt-1 text-[20px] font-semibold">{state?.card.spent ?? "40"}</p>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between rounded-2xl bg-mint/60 px-3 py-2.5">
          <div>
            <p className="text-[11px] font-semibold text-[#20513A]">Domain &amp; tools</p>
            <p className="text-[10px] text-[#20513A]/60">the only vendor this card can pay</p>
          </div>
          <span className="rounded-full bg-white/70 px-2 py-1 text-[9px] font-semibold text-[#20513A]">allowlisted</span>
        </div>
      </section>

      <section className="mt-3 rounded-[30px] bg-[#101512] p-5 text-white">
        <div className="flex items-center justify-between">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/40">Agent session</p>
          <span className="flex items-center gap-1.5 rounded-full bg-lime/15 px-2 py-1 text-[9px] font-semibold text-lime">
            <span className="h-1.5 w-1.5 rounded-full bg-lime" /> live
          </span>
        </div>
        <p className="mt-2 text-[20px] font-semibold tracking-[-0.03em]">Altana · Session B</p>
        <div className="mt-3 grid grid-cols-2 gap-2 text-[11px]">
          <div className="rounded-2xl bg-white/[0.06] p-3">
            <p className="text-white/40">Spend limit</p>
            <p className="mt-1 font-semibold">200 cNGN</p>
          </div>
          <div className="rounded-2xl bg-white/[0.06] p-3">
            <p className="text-white/40">Expires</p>
            <p className="mt-1 font-semibold">12 Dec 2026</p>
          </div>
        </div>
        <p className="mt-3 text-[11px] leading-relaxed text-white/40">
          Session A was revoked in one transaction. Its key now reverts on read. Revocation is
          unilateral and instant.
        </p>
      </section>

      <section className="mt-3 rounded-[30px] bg-white p-5 shadow-[0_14px_40px_-30px_rgba(8,23,15,0.55)]">
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ink/40">When the card says no</p>
        <h2 className="mt-1 text-[17px] font-semibold tracking-[-0.025em]">The owner decides.</h2>
        <p className="mt-1.5 text-[12px] leading-relaxed text-ink/50">
          Over the cap or outside the allowlist, the chain refuses and nothing moves. A request goes
          to Amara. She approves, the agent retries once.
        </p>

        <div className="mt-3 flex items-center gap-3 rounded-[20px] bg-mint p-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/60 text-[11px] font-semibold text-[#1F6B4A]">
            90
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[12px] font-semibold text-[#1F6B4A]">Design tool · paid once</p>
            <p className="text-[10px] text-[#1F6B4A]/70">refused at the cap, approved, retried</p>
          </div>
          <Link
            href={`/approve/${PENDING_REQUEST}`}
            className="flex shrink-0 items-center gap-1 rounded-full bg-forest px-3 py-2 text-[10px] font-semibold text-lime"
          >
            Receipt <ChevronRight className="h-3 w-3" />
          </Link>
        </div>
      </section>

      <section className="mt-3 rounded-[30px] bg-white p-5 shadow-[0_14px_40px_-30px_rgba(8,23,15,0.55)]">
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ink/40">The record</p>
        <div className="mt-2 space-y-2 text-[11px]">
          <Row k="Vessel contract" v={short(state?.pot ?? "0xdf97446ccb8dd646ee603a5fad685376258606d9")} />
          <Row k="Owner" v="0xcA97…CD56" />
          <Row k="Agent" v="Self 267 · 0x929E…dc57" />
          <Row k="Attribution" v="celo_ea3016c702c6" />
        </div>
        <p className="mt-3 text-[10px] leading-relaxed text-ink/35">
          Every write from the Vessel agent carries the tag. The ledger marks the two relay
          broadcasts that cannot.
        </p>
      </section>
    </AppShell>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-line pb-2 last:border-0 last:pb-0">
      <span className="text-ink/40">{k}</span>
      <span className="truncate font-mono text-[10px] text-ink/70">{v}</span>
    </div>
  );
}

function short(value: string) {
  return value.length > 18 ? `${value.slice(0, 8)}…${value.slice(-4)}` : value;
}
