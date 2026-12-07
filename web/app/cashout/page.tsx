"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { formatUnits } from "viem";
import AppShell from "@/components/app-shell";
import { ArrowUpRight, ChevronRight, WalletIcon } from "@/components/icons";
import { useVessel } from "@/components/use-vessel";
import { readCngnBalance } from "@/lib/vessel-write";
import { Workspace, getActiveWorkspace } from "@/lib/workspaces";

export default function CashoutPage() {
  const { state } = useVessel(false);
  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [balance, setBalance] = useState<bigint | null>(null);
  const [busy, setBusy] = useState(false);

  const contractor = workspace?.seats.find((seat) => seat.id === "mateo");
  const payee = state?.payday.payee;

  useEffect(() => {
    setWorkspace(getActiveWorkspace());
  }, []);

  async function refresh() {
    if (!payee) return;
    setBusy(true);
    try {
      setBalance(await readCngnBalance(payee));
    } catch {
      setBalance(null);
    }
    setBusy(false);
  }

  useEffect(() => {
    if (payee) void refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [payee]);

  return (
    <AppShell title="Cash out" backHref="/payday" kicker={workspace?.name ?? "Vessel"}>
      <section className="rounded-[30px] bg-[#101512] p-5 text-white">
        <div className="flex items-center justify-between">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/40">Contractor</p>
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-lime">
            <WalletIcon className="h-4 w-4" />
          </span>
        </div>
        <p className="mt-3 text-[26px] font-semibold tracking-[-0.035em]">{contractor?.name ?? "Contractor"}</p>
        <p className="mt-1 text-[12px] text-white/45">
          {balance === null ? "Reading wallet…" : `${formatUnits(balance, 6)} cNGN in the contractor wallet`}
        </p>
        <p className="mt-2 break-all font-mono text-[9px] text-white/30">{payee ?? ""}</p>
        <div className="mt-4 flex gap-2">
          <a
            href="https://app.textilecredit.com/s/sell?chainId=42220"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1 rounded-full bg-lime px-4 py-2.5 text-[12px] font-semibold text-forest"
          >
            Withdraw NGN <ArrowUpRight className="h-3 w-3" />
          </a>
          <button
            type="button"
            onClick={refresh}
            disabled={busy || !payee}
            className="rounded-full bg-white/10 px-4 py-2.5 text-[12px] font-semibold text-white/70 disabled:opacity-50"
          >
            {busy ? "Reading…" : "Refresh"}
          </button>
        </div>
      </section>

      <section className="mt-3 rounded-[28px] bg-white p-4 shadow-[0_10px_30px_-26px_rgba(8,23,15,0.5)]">
        <h2 className="text-[15px] font-semibold tracking-[-0.02em]">How the cash out works</h2>
        <ol className="mt-3 space-y-2.5 text-[12px] leading-relaxed text-ink/55">
          <li>
            <span className="font-semibold text-ink">1.</span> Open Textile's Withdraw NGN page.
          </li>
          <li>
            <span className="font-semibold text-ink">2.</span> Connect the contractor wallet shown above and enter the
            amount and Nigerian bank account.
          </li>
          <li>
            <span className="font-semibold text-ink">3.</span> Textile's provider sends Naira to that bank account.
          </li>
        </ol>
        <p className="mt-3 rounded-2xl bg-mint/60 px-3 py-2.5 text-[10px] leading-relaxed text-[#20513A]">
          The cNGN must already be in the contractor wallet. If it is still inside the Vessel, run payday first.
        </p>
      </section>

      <Link
        href="/payday"
        className="focus-ring mt-3 flex items-center justify-between gap-3 rounded-[24px] bg-white p-4 shadow-[0_10px_30px_-26px_rgba(8,23,15,0.5)]"
      >
        <div>
          <p className="text-[13px] font-semibold">Vessel payday</p>
          <p className="mt-0.5 text-[11px] text-ink/45">Move the contractor's cNGN out of the Vessel first.</p>
        </div>
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-forest text-lime">
          <ChevronRight className="!h-4 !w-4" />
        </span>
      </Link>

      <p className="mt-4 px-2 text-center text-[10px] leading-relaxed text-ink/30">
        Textile FX and its licensed provider handle the Naira payout. Vessel never holds the bank details.
      </p>
    </AppShell>
  );
}
