"use client";

import { useState } from "react";
import { ArrowUpRight, CardIcon, WalletIcon } from "./icons";

type View = { value: string; caption: string };

function splitAmount(value: string) {
  const [whole, cents = "00"] = value.split(".");
  return { whole, cents: cents.padEnd(2, "0").slice(0, 2) };
}

export default function BalanceCard({
  total,
  card,
  actions,
}: {
  total: View;
  card: View;
  actions: React.ReactNode;
}) {
  const [tab, setTab] = useState<"total" | "card">("total");
  const view = tab === "total" ? total : card;
  const { whole, cents } = splitAmount(view.value);

  return (
    <section className="relative overflow-hidden rounded-[34px] bg-[#101512] p-5 text-white shadow-card">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-16 -top-24 h-56 w-56 rounded-full bg-[radial-gradient(circle_at_center,rgba(201,248,106,0.18),transparent_65%)]"
      />
      <div className="relative flex items-center justify-between">
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/45">Your money</p>
        <div className="flex rounded-full bg-white/10 p-1" role="tablist" aria-label="Wallet view">
          <button
            role="tab"
            aria-selected={tab === "total"}
            onClick={() => setTab("total")}
            className={`focus-ring rounded-full px-3 py-1 text-[11px] font-semibold transition ${
              tab === "total" ? "bg-white text-ink" : "text-white/60"
            }`}
          >
            Total
          </button>
          <button
            role="tab"
            aria-selected={tab === "card"}
            onClick={() => setTab("card")}
            className={`focus-ring rounded-full px-3 py-1 text-[11px] font-semibold transition ${
              tab === "card" ? "bg-white text-ink" : "text-white/60"
            }`}
          >
            Card
          </button>
        </div>
      </div>

      <div key={tab} className="animate-rise">
        <div className="mt-5 flex items-start gap-1">
          <span className="tabular text-[58px] font-semibold leading-[0.92] tracking-[-0.055em]">{whole}</span>
          <span className="tabular mt-2 text-[22px] font-medium text-white/35">.{cents}</span>
          <span className="mt-2 ml-1 text-[13px] font-semibold text-white/45">cNGN</span>
        </div>
        <p className="mt-2 flex items-center gap-1.5 text-[12px] text-white/45">
          {tab === "total" ? <WalletIcon className="h-3.5 w-3.5" /> : <CardIcon className="h-3.5 w-3.5" />}
          {view.caption}
        </p>
      </div>

      <div className="relative mt-6 flex gap-2">{actions}</div>
    </section>
  );
}

export function CardAction({
  children,
  variant = "primary",
  onClick,
  href,
}: {
  children: React.ReactNode;
  variant?: "primary" | "ghost";
  onClick?: () => void;
  href?: string;
}) {
  const cls =
    variant === "primary"
      ? "bg-white text-ink"
      : "bg-white/[0.07] text-white ring-1 ring-inset ring-white/10";
  const inner = (
    <span className={`flex items-center gap-1.5 rounded-full px-4 py-2.5 text-[12px] font-semibold ${cls}`}>
      {children}
      <ArrowUpRight className="h-3.5 w-3.5 opacity-60" />
    </span>
  );
  if (href) {
    return (
      <a href={href} className="focus-ring rounded-full">
        {inner}
      </a>
    );
  }
  return (
    <button type="button" onClick={onClick} className="focus-ring rounded-full">
      {inner}
    </button>
  );
}
