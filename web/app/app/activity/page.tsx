"use client";

import { useEffect, useState } from "react";
import AppShell from "@/components/app-shell";
import ActivityRow, { RowTone } from "@/components/activity-row";
import SpendChart, { Category } from "@/components/spend-chart";
import { useVessel, LedgerRow } from "@/components/use-vessel";
import { getActiveWorkspace } from "@/lib/workspaces";

const CATEGORIES: Category[] = [
  { label: "Design", value: 90, display: "90.00", color: "#0E3B2C", highlight: true },
  { label: "Payday", value: 30, display: "30.00", color: "#C6B7EF" },
  { label: "Domain", value: 40, display: "40.00", color: "#B9E85F" },
  { label: "Airtime", value: 0.04, display: "0.03763 USDT", color: "#E7D97C" },
];

const BARS = [
  { label: "Design tool", value: 90, color: "#0E3B2C" },
  { label: "Payday", value: 30, color: "#C6B7EF" },
  { label: "Domain & tools", value: 40, color: "#B9E85F" },
  { label: "Airtime (x402)", value: 0.04, color: "#E7D97C" },
];

type DisplayRow = {
  id: string;
  title: string;
  sub: string;
  amount?: string;
  note?: string;
  tone: RowTone;
  kind: string;
  glyph?: "check" | "return";
  href?: string;
};

export default function ActivityPage() {
  const { state, ledger } = useVessel(true);
  const [tab, setTab] = useState<"expense" | "income">("expense");
  const [onchain, setOnchain] = useState(false);

  useEffect(() => {
    const workspace = getActiveWorkspace();
    setOnchain(Boolean(workspace.onchain && workspace.vault));
  }, []);

  const rows: DisplayRow[] = ledger
    ? ledger.map(fromLedger)
    : (state?.activity ?? []).map((a) => ({
        id: a.id,
        title: a.kind === "payment" ? "Card payment" : a.kind === "payout" ? "Payday" : a.kind === "funding" ? "Vessel funded" : a.title,
        sub: a.actor,
        amount: a.amount,
        note: "cNGN",
        tone: a.kind === "approval" ? "pending" : a.kind === "payment" ? "neutral" : "success",
        kind: a.kind,
        glyph: a.kind === "payout" ? "check" : undefined,
        href: `https://celoscan.io/tx/${a.txHash}`,
      }));

  const income: DisplayRow[] = (state?.activity ?? [])
    .filter((a) => a.kind === "funding" || (a.kind === "payout" && a.title === "Payday"))
    .map((a) => ({
      id: a.id,
      title: a.kind === "funding" ? "Funded the Vessel" : "Payday received",
      sub: a.actor,
      amount: a.amount,
      note: "cNGN",
      tone: "success",
      kind: a.kind,
      href: `https://celoscan.io/tx/${a.txHash}`,
    }));

  if (onchain) {
    return (
      <AppShell title="Activity">
        <section className="rounded-[30px] bg-white p-5 shadow-[0_14px_40px_-30px_rgba(8,23,15,0.55)]">
          <h2 className="text-[22px] font-semibold tracking-[-0.035em]">This Vessel</h2>
          <p className="mt-0.5 text-[12px] text-ink/45">
            Only events from this workspace&apos;s vault. Funding and card activity appear here.
          </p>
          <div className="mt-3">
            {rows.length === 0 ? (
              <p className="py-4 text-[12px] text-ink/40">
                No activity yet. The first event will be the funding deposit.
              </p>
            ) : (
              rows.map((row, i) => (
                <ActivityRow
                  key={row.id}
                  title={row.title}
                  sub={row.sub}
                  amount={row.amount}
                  amountNote={row.note}
                  tone={row.tone}
                  kind={row.kind}
                  glyph={row.glyph}
                  href={row.href}
                  last={i === rows.length - 1}
                />
              ))
            )}
          </div>
        </section>

        <p className="mt-4 px-2 text-center text-[10px] leading-relaxed text-ink/30">
          Read from this workspace&apos;s Vessel on Celo. Card spends, payday and approvals stay off until it
          is funded and given its own policy.
        </p>
      </AppShell>
    );
  }

  return (
    <AppShell title="Activity">
      <section className="rounded-[30px] bg-white p-5 shadow-[0_14px_40px_-30px_rgba(8,23,15,0.55)]">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-[22px] font-semibold tracking-[-0.035em]">This period</h2>
            <p className="mt-0.5 text-[12px] text-ink/45">Your pay, your card and your receipts.</p>
          </div>
          <div className="flex rounded-full bg-ink/[0.05] p-1" role="tablist" aria-label="Activity view">
            {(["expense", "income"] as const).map((key) => (
              <button
                key={key}
                role="tab"
                aria-selected={tab === key}
                onClick={() => setTab(key)}
                className={`focus-ring rounded-full px-3 py-1 text-[10px] font-semibold capitalize transition ${
                  tab === key ? "bg-forest text-white" : "text-ink/45"
                }`}
              >
                {key}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5">
          {tab === "expense" ? (
            <SpendChart
              categories={CATEGORIES}
              total="160.00"
              totalNote="+ 0.03763 USDT settled over x402"
            />
          ) : (
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ink/40">Total in</p>
              <p className="tabular mt-1 text-[30px] font-semibold leading-none tracking-[-0.045em]">
                250.00
                <span className="ml-1 text-[11px] font-medium text-ink/35">cNGN</span>
              </p>
              <p className="mt-1 text-[10px] text-ink/35">2 entries · funding and payday</p>
              <div className="mt-4 flex flex-col gap-2">
                {income.length === 0 ? (
                  <p className="rounded-2xl bg-ink/[0.03] p-3 text-[12px] text-ink/40">Nothing in yet.</p>
                ) : (
                  income.map((row) => (
                    <ActivityRow key={row.id} title={row.title} sub={row.sub} amount={row.amount} amountNote={row.note} tone="success" kind={row.kind} href={row.href} />
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="mt-3 rounded-[30px] bg-white p-5 shadow-[0_14px_40px_-30px_rgba(8,23,15,0.55)]">
        <div className="flex items-baseline justify-between">
          <h2 className="text-[15px] font-semibold tracking-[-0.02em]">Where it went</h2>
          <span className="text-[10px] font-medium text-ink/35">this period</span>
        </div>

        <div className="mt-3 space-y-3">
          {BARS.map((item) => (
            <div key={item.label}>
              <div className="flex items-baseline justify-between text-[12px]">
                <span className="font-medium">{item.label}</span>
                <span className="tabular text-ink/45">{item.value.toFixed(2)}</span>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-ink/[0.05]">
                <div
                  className="h-full rounded-full"
                  style={{ width: `${Math.max(1.5, (item.value / 90) * 100)}%`, background: item.color }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-3 rounded-[30px] bg-white p-5 shadow-[0_14px_40px_-30px_rgba(8,23,15,0.55)]">
        <div className="flex items-baseline justify-between">
          <h2 className="text-[15px] font-semibold tracking-[-0.02em]">Everything</h2>
          <span className="text-[10px] font-medium text-ink/35">{rows.length} records</span>
        </div>
        <div className="mt-1">
          {rows.length === 0 ? (
            <div className="space-y-2 py-4">
              <div className="h-10 animate-pulse rounded-xl bg-ink/5" />
              <div className="h-10 animate-pulse rounded-xl bg-ink/5" />
              <div className="h-10 animate-pulse rounded-xl bg-ink/5" />
            </div>
          ) : (
            rows.map((row, i) => (
              <ActivityRow
                key={row.id}
                title={row.title}
                sub={row.sub}
                amount={row.amount}
                amountNote={row.note}
                tone={row.tone}
                kind={row.kind}
                glyph={row.glyph}
                href={row.href}
                last={i === rows.length - 1}
              />
            ))
          )}
        </div>
      </section>

      <p className="mt-4 px-2 text-center text-[10px] leading-relaxed text-ink/30">
        Every Vessel-signed transaction carries <span className="font-mono">celo_ea3016c702c6</span>.
        Facilitator and relay broadcasts carry none, and the list says so.
      </p>
    </AppShell>
  );
}

function fromLedger(l: LedgerRow): DisplayRow {
  const tag = l.tagged === true ? "tagged" : l.txHash ? (l.tagged === false ? "relay · untagged" : "unverified") : "no tx";
  const sub = `${l.rail} · ${tag}`;

  if (l.kind === "settlement")
    return { id: l.id, title: "Airtel 50 NGN", sub, amount: l.amount ?? undefined, note: l.asset ?? undefined, tone: "success", kind: l.kind, href: tx(l) };
  if (l.kind === "refusal")
    return { id: l.id, title: "Corridor below minimum", sub: "Textile · quote refused", amount: undefined, note: undefined, tone: "pending", kind: l.kind, href: tx(l) };
  if (l.kind === "conversion")
    return {
      id: l.id,
      title: "Textile conversion",
      sub: `${l.rail} · ${tag}`,
      amount: l.amount ? Number(l.amount).toLocaleString("en-US", { maximumFractionDigits: 2 }) : undefined,
      note: `${l.asset ?? "cNGN"} in`,
      tone: "success",
      kind: l.kind,
      href: tx(l),
    };
  if (l.kind === "session")
    return { id: l.id, title: l.title, sub, amount: undefined, note: undefined, tone: "neutral", kind: l.kind, href: tx(l) };
  if (l.kind === "funding")
    return { id: l.id, title: "Vessel funded", sub, amount: l.amount ?? undefined, note: l.asset ?? undefined, tone: "success", kind: l.kind, href: tx(l) };
  if (l.kind === "payment")
    return { id: l.id, title: "Card payment", sub, amount: l.amount ?? undefined, note: l.asset ?? undefined, tone: "neutral", kind: l.kind, href: tx(l) };
  if (l.kind === "payout")
    return {
      id: l.id,
      title: l.title === "Payday" ? "Payday" : "Paid after approval",
      sub,
      amount: l.amount ?? undefined,
      note: l.asset ?? undefined,
      tone: "success",
      kind: l.kind,
      glyph: l.title === "Payday" ? undefined : "check",
      href: tx(l),
    };
  if (l.title.startsWith("Refused"))
    return { id: l.id, title: "Held for approval", sub, amount: l.amount ?? undefined, note: l.asset ?? undefined, tone: "pending", kind: l.kind, href: tx(l) };
  return { id: l.id, title: "Owner approved", sub, tone: "success", kind: l.kind, glyph: "check", href: tx(l) };
}

function tx(l: LedgerRow) {
  return l.txHash ? `https://celoscan.io/tx/${l.txHash}` : undefined;
}
