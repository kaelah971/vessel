"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AppShell from "@/components/app-shell";
import PaydayButton from "@/components/payday-button";
import { ArrowDownLeft, ChevronRight } from "@/components/icons";
import { useVessel } from "@/components/use-vessel";
import { MERIDIAN_VAULT } from "@/lib/constants";
import { Workspace, getActiveWorkspace } from "@/lib/workspaces";

const AMOUNT = "30.00";

export default function PaydayPage() {
  const { state, reload, applyPayday } = useVessel(false);
  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const router = useRouter();

  useEffect(() => {
    setWorkspace(getActiveWorkspace());
  }, []);

  const onchain = Boolean(workspace?.onchain && workspace.vault);
  const vault = onchain ? (workspace?.vault as string) : undefined;
  const secure = Boolean(vault && vault.toLowerCase() !== MERIDIAN_VAULT.toLowerCase());
  const live = state && (!vault || state.pot.toLowerCase() === vault.toLowerCase()) ? state : null;
  const cap = Number(live?.payday.cap ?? 0);
  const spent = Number(live?.payday.spent ?? 0);
  const left = Math.max(0, cap - spent);
  const active = cap > 0 && left > 0;
  const receipts = (live?.activity ?? []).filter((a) => a.kind === "payout" && a.title === "Payday");
  const payee = live?.payday.payee ?? "";
  const contractor = workspace?.seats.find((seat) => seat.id === "mateo");
  const contractorName = contractor?.name ?? "the contractor";
  const contractorRole = contractor?.role ?? "Contractor";

  if (!live) {
    return (
      <AppShell title="Payday" backHref="/app">
        <div className="h-40 animate-pulse rounded-[30px] bg-ink/10" />
      </AppShell>
    );
  }

  return (
    <AppShell title="Payday" backHref="/app" kicker={workspace?.name ?? "Vessel Studio"}>
      <section className="rounded-[30px] bg-[#101512] p-5 text-white">
        <div className="flex items-center justify-between">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/40">Friday</p>
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-lime">
            <ArrowDownLeft className="h-4 w-4" />
          </span>
        </div>
        <p className="mt-2 text-[30px] font-semibold leading-none tracking-[-0.045em]">
          {AMOUNT}
          <span className="ml-1 text-[12px] font-medium text-white/40">cNGN</span>
        </p>
        <p className="mt-2 text-[12px] text-white/50">
          to {contractorName} · {contractorRole}
        </p>
        <p className="mt-1 font-mono text-[10px] text-white/25">{payee}</p>
        <PaydayButton
          vault={vault}
          active={active}
          secure={secure}
          owner={live.finance ?? workspace?.ownerAddress}
          onDone={(result) => {
            if (result?.ok) applyPayday(result.amount, result.hash);
            else reload();
          }}
        />
        {secure && (
          <p className="mt-2 text-center text-[10px] text-white/35">
            The {live.finance ? "finance" : "owner"} wallet signs this payday for this workspace.
          </p>
        )}
      </section>

      <section className="mt-3 grid grid-cols-3 gap-2">
        {[
          ["Cap", clean(live.payday.cap)],
          ["Paid", clean(live.payday.spent)],
          ["Left", String(left)],
        ].map(([label, value]) => (
          <div key={label} className="rounded-[22px] bg-white p-3.5">
            <p className="text-[10px] text-ink/40">{label}</p>
            <p className="tabular mt-1 text-[18px] font-semibold tracking-[-0.03em]">{value}</p>
          </div>
        ))}
      </section>

      <section className="mt-3 rounded-[30px] bg-white p-5 shadow-[0_14px_40px_-30px_rgba(8,23,15,0.55)]">
        <div className="flex items-baseline justify-between">
          <h2 className="text-[15px] font-semibold tracking-[-0.02em]">Receipts</h2>
          <span className="text-[10px] text-ink/35">same agent as the card</span>
        </div>
        <div className="mt-2">
          {receipts.length === 0 ? (
            <p className="py-3 text-[12px] text-ink/40">No payday has run yet.</p>
          ) : (
            receipts.map((a, i) => (
              <a
                key={a.id}
                href={`https://celoscan.io/tx/${a.txHash}`}
                target="_blank"
                rel="noreferrer"
                className={`block py-3 ${i === receipts.length - 1 ? "" : "border-b border-line"}`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[13px] font-semibold">{contractorRole} payday</p>
                    <p className="text-[11px] text-ink/40">
                      to {contractorName} · {a.actor}
                    </p>
                  </div>
                  <p className="tabular text-[13px] font-semibold">{clean(a.amount ?? 0)} cNGN</p>
                </div>
                <p className="mt-1 truncate font-mono text-[9px] text-ink/30">{a.txHash}</p>
              </a>
            ))
          )}
        </div>
      </section>

      <div className="mt-3 flex items-center justify-between gap-3 rounded-[22px] bg-white/70 px-4 py-3">
        <p className="text-[11px] text-ink/45">
          {active
            ? "Payday spends from this Vessel."
            : cap > 0
              ? "No payday left this period."
              : "This workspace has no payday cap yet."}
        </p>
        <button
          onClick={() => {
            reload();
            router.refresh();
          }}
          className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink/40"
        >
          Refresh
        </button>
      </div>

      <Link
        href="/cashout"
        className="focus-ring mt-3 flex items-center justify-between gap-3 rounded-[24px] bg-white p-4 shadow-[0_10px_30px_-26px_rgba(8,23,15,0.5)]"
      >
        <div>
          <p className="text-[13px] font-semibold">Cash out to Naira</p>
          <p className="mt-0.5 text-[11px] text-ink/45">Send the contractor&apos;s cNGN to a Nigerian bank account.</p>
        </div>
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-forest text-lime">
          <ChevronRight className="!h-4 !w-4" />
        </span>
      </Link>

      <p className="mt-4 px-2 text-center text-[10px] text-ink/30">
        Payday spends from the same Vessel. The contractor is outside the team.
      </p>
    </AppShell>
  );
}

function clean(value: string | number) {
  const n = Number(value);
  if (!Number.isFinite(n)) return String(value);
  return Number.isInteger(n) ? String(n) : n.toFixed(2);
}
