"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import AppShell from "@/components/app-shell";
import ActivityRow from "@/components/activity-row";
import BalanceCard, { CardAction } from "@/components/balance-card";
import SpendSheet from "@/components/spend-sheet";
import Tiles, { Tile } from "@/components/tiles";
import { ArrowUpRight, ChevronRight, ShieldIcon } from "@/components/icons";
import { getPersona, Persona, readPersonaId } from "@/lib/personas";
import { MERIDIAN_VAULT } from "@/lib/constants";
import { Workspace, getActiveWorkspace, shortAddress } from "@/lib/workspaces";
import { useVessel, VesselState } from "@/components/use-vessel";

const PENDING_REQUEST = "0x36516fd41f31d690395de6f75de08bffc49079e9ddfbe696adabb345f04dbb70";

export default function AppHome() {
  const { state, error, reload, applySpend } = useVessel(false);
  const [persona, setPersona] = useState<Persona | null>(null);
  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [sheet, setSheet] = useState(false);
  const [judge, setJudge] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const id = readPersonaId();
    if (id) setPersona(getPersona(id));
    setWorkspace(getActiveWorkspace());
    const params = new URLSearchParams(window.location.search);
    setJudge(params.get("judge") === "1");
    if (params.get("spend")) setSheet(true);
    setHydrated(true);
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

  const onchain = Boolean(workspace?.onchain && workspace.vault);
  const vault = onchain ? (workspace?.vault as string) : undefined;
  const secure = Boolean(vault && vault.toLowerCase() !== MERIDIAN_VAULT.toLowerCase());
  const live = state && vault && state.pot.toLowerCase() === vault.toLowerCase() ? state : null;
  const activated = Boolean(onchain && live && num(live.card.cap) > 0);

  if (!hydrated) {
    return (
      <AppShell>
        <Skeleton />
      </AppShell>
    );
  }

  if (onchain && !activated) {
    return (
      <AppShell title={workspace!.name}>
        <OnchainHome workspace={workspace!} state={state} error={error} />
      </AppShell>
    );
  }

  const preview = Boolean(workspace && !workspace.demo && !onchain);

  const totalView =
    persona?.id === "mateo"
      ? { value: money(paydaySpent), caption: "Paid to you · contractor" }
      : { value: money(pot), caption: preview ? "Sample balance · preview workspace" : "Team balance · live on Celo" };

  const income = state?.activity
    ? state.activity.filter((a) => a.kind === "funding").reduce((sum, a) => sum + num(a.amount), 0)
    : 0;

  const incomeView = {
    value: money(income),
    caption: "Funded into the Vessel",
  };

  const primary =
    persona?.id === "sam"
      ? { label: "Spend", onClick: () => setSheet(true) }
      : onchain && persona?.id === "ava"
        ? { label: "Rules", href: "/app/rules" }
        : onchain && (persona?.id === "jordan" || persona?.id === "mateo")
          ? { label: persona.id === "jordan" ? "Run payday" : "Get paid", href: "/payday" }
          : persona
            ? { label: persona.center.label, href: persona.center.href }
            : null;

  const tiles: Tile[] =
    persona?.id === "jordan"
      ? [
          { value: int(paydayLeft), label: "Payday left", tint: "bg-mint", icon: "trend" },
          { value: int(pot), label: "In the Vessel", tint: "bg-mint", icon: "wallet" },
          { value: int(paydaySpent), label: "Paid out", tint: "bg-mint", icon: "card" },
        ]
      : persona?.id === "mateo"
        ? [
            { value: int(paydaySpent), label: "Paid to you", tint: "bg-mint", icon: "wallet" },
            { value: "0", label: "Pending", tint: "bg-mint", icon: "trend" },
            { value: "0", label: "Fees", tint: "bg-mint", icon: "card" },
          ]
        : [
            { value: int(pot), label: "Cash", tint: "bg-mint", icon: "wallet" },
            { value: int(remaining), label: "Card left", tint: "bg-mint", icon: "card" },
            { value: int(spent), label: "Spent", tint: "bg-mint", icon: "trend" },
          ];

  return (
    <AppShell title={persona?.homeTitle}>
      {!state ? (
        <Skeleton />
      ) : (
        <>
          {preview && (
            <div className="mb-3 flex items-start gap-2 rounded-[22px] bg-mint/70 px-3.5 py-2.5 text-[11px] leading-snug text-[#1F6B4A]">
              <ShieldIcon className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <p>
                <span className="font-semibold">Preview workspace.</span> The numbers are sample data from the
                Vessel demo. Fund this workspace to go live.
              </p>
            </div>
          )}

          {onchain && activated && (
            <div className="mb-3 flex items-start justify-between gap-2 rounded-[22px] bg-[#E7EDE7] px-3.5 py-2.5 text-[11px] leading-snug text-ink/60">
              <p>
                <span className="font-semibold text-ink">Onchain workspace.</span> Live from{" "}
                {shortAddress(vault)}.
              </p>
              {workspace?.factoryId && (
                <Link
                  href={`/w/${workspace.factoryId}`}
                  className="shrink-0 font-semibold text-ink underline decoration-ink/25 underline-offset-2"
                >
                  Public view
                </Link>
              )}
            </div>
          )}

          <BalanceCard
            total={totalView}
            income={incomeView}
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

          <RoleCard
            persona={persona}
            state={state}
            pot={pot}
            remaining={remaining}
            cap={cap}
            paydayLeft={paydayLeft}
            onSpend={() => setSheet(true)}
            onchain={onchain}
            publicHref={workspace?.factoryId ? `/w/${workspace.factoryId}` : undefined}
          />

          <section className="mt-5 rounded-[28px] bg-white p-4 shadow-[0_10px_30px_-26px_rgba(8,23,15,0.5)]">
            <div className="flex items-baseline justify-between">
              <h2 className="text-[15px] font-semibold tracking-[-0.02em]">Activity</h2>
              <div className="flex items-center gap-2">
                {preview && (
                  <span className="rounded-full bg-mint px-2 py-0.5 text-[8px] font-semibold uppercase tracking-[0.12em] text-[#1F6B4A]">
                    sample
                  </span>
                )}
                <Link href="/app/activity" className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink/40">
                  See all
                </Link>
              </div>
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

          <SpendSheet
            open={sheet}
            onClose={() => setSheet(false)}
            onDone={(result) => {
              if (result?.ok) applySpend(result.amount, result.hash);
              else reload();
            }}
            remaining={state.card.remaining}
            preview={preview}
            judge={judge}
            vault={vault}
            secure={secure}
            member={state.member}
          />
        </>
      )}
    </AppShell>
  );
}

function OnchainHome({
  workspace,
  state,
  error,
}: {
  workspace: Workspace;
  state: VesselState | null;
  error: string | null;
}) {
  const [copied, setCopied] = useState(false);
  const vault = workspace.vault as string;
  const live = state && state.pot?.toLowerCase() === vault.toLowerCase() ? state : null;

  async function copy() {
    try {
      await navigator.clipboard.writeText(vault);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard can be blocked; the address is visible below */
    }
  }

  const created = workspace.createdAt
    ? new Date(workspace.createdAt).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "";

  return (
    <>
      <section className="rounded-[30px] bg-[#101512] p-5 text-white">
        <div className="flex items-center justify-between">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/40">Vessel balance</p>
          <span className="rounded-full bg-lime/15 px-2 py-1 text-[9px] font-semibold text-lime">live on Celo</span>
        </div>
        <p className="mt-3 text-[40px] font-semibold leading-none tracking-[-0.05em]">
          {live ? money(num(live.balance)) : "…"}
          <span className="ml-1.5 text-[12px] font-medium text-white/40">cNGN</span>
        </p>
        <p className="mt-2 text-[11px] text-white/45">
          {workspace.name}
          {created ? ` · created ${created}` : ""}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <a
            href={`https://celoscan.io/address/${vault}`}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1 rounded-full bg-white px-4 py-2.5 text-[12px] font-semibold text-ink"
          >
            CeloScan <ArrowUpRight className="h-3 w-3" />
          </a>
          <button
            onClick={copy}
            className="rounded-full bg-white/10 px-4 py-2.5 text-[12px] font-semibold text-white/70"
          >
            {copied ? "Copied" : "Copy address"}
          </button>
          {workspace.factoryId && (
            <Link
              href={`/w/${workspace.factoryId}`}
              className="rounded-full bg-white/10 px-4 py-2.5 text-[12px] font-semibold text-white/70"
            >
              Public view
            </Link>
          )}
        </div>
        <p className="mt-3 break-all font-mono text-[9px] text-white/30">{vault}</p>
      </section>

      <section className="mt-3 grid grid-cols-3 gap-2">
        {[
          ["Seats", String(workspace.seats.length)],
          ["Owner", workspace.ownerAddress ? shortAddress(workspace.ownerAddress) : "—"],
          ["Agent", live?.agent ? shortAddress(live.agent) : "—"],
        ].map(([label, value]) => (
          <div key={label} className="rounded-[22px] bg-white p-3.5">
            <p className="text-[10px] text-ink/40">{label}</p>
            <p className="mt-1 truncate text-[13px] font-semibold tracking-[-0.02em]">{value}</p>
          </div>
        ))}
      </section>

      <section className="mt-3 rounded-[28px] bg-white p-4 shadow-[0_10px_30px_-26px_rgba(8,23,15,0.5)]">
        <div className="flex items-baseline justify-between">
          <h2 className="text-[15px] font-semibold tracking-[-0.02em]">Team</h2>
          <Link href="/who" className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink/40">
            Switch
          </Link>
        </div>
        <div className="mt-1">
          {workspace.seats.map((seat, index) => (
            <div
              key={seat.id}
              className={`flex items-center gap-3 py-2.5 ${index ? "border-t border-line" : ""}`}
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-mint text-[11px] font-semibold text-[#1F6B4A]">
                {initials(seat.name)}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-semibold">{seat.name}</p>
                <p className="text-[10px] text-ink/40">{seat.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-3 rounded-[24px] bg-mint/70 p-4 text-[11px] leading-relaxed text-[#1F6B4A]">
        <p>
          <span className="font-semibold">This Vessel is real.</span> It has no funding or policy yet. Set the
          card, vendor, payday and contractor rules, then fund it with cNGN.
        </p>
        <Link
          href="/setup"
          className="mt-3 inline-flex items-center gap-1 rounded-full bg-white px-4 py-2.5 text-[12px] font-semibold text-[#1F6B4A]"
        >
          Set up this workspace <ChevronRight className="h-3.5 w-3.5" />
        </Link>
      </section>

      <section className="mt-3 rounded-[28px] bg-white p-4 shadow-[0_10px_30px_-26px_rgba(8,23,15,0.5)]">
        <div className="flex items-baseline justify-between">
          <h2 className="text-[15px] font-semibold tracking-[-0.02em]">Activity</h2>
          {live?.activity?.length ? (
            <a
              href={`https://celoscan.io/address/${vault}`}
              target="_blank"
              rel="noreferrer"
              className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink/40"
            >
              CeloScan
            </a>
          ) : null}
        </div>
        <div className="mt-1">
          {live?.activity?.length ? (
            live.activity.slice(0, 4).map((a, i, arr) => {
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
            })
          ) : (
            <p className="py-3 text-[12px] text-ink/40">
              No activity yet. The first event will be the funding deposit.
            </p>
          )}
        </div>
      </section>

      <p className="mt-4 px-1 text-center text-[10px] text-ink/30">
        {error ? `Live state unavailable · ${error}` : "Read from Celo · deployed by VesselFactory"}
      </p>
    </>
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
  onchain,
  publicHref,
}: {
  persona: Persona | null;
  state: VesselState;
  pot: number;
  remaining: number;
  cap: number;
  paydayLeft: number;
  onSpend: () => void;
  onchain: boolean;
  publicHref?: string;
}) {
  const memberFirst = persona?.name.split(/\s+/)[0] ?? "Team";

  if (persona?.id === "ava" && onchain) {
    return (
      <section className="mt-3 rounded-[28px] bg-[#101512] p-4 text-white">
        <div className="flex items-center justify-between">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/40">Owner controls</p>
          <span className="rounded-full bg-lime/15 px-2 py-1 text-[9px] font-semibold text-lime">
            live policy
          </span>
        </div>
        <p className="mt-3 text-[26px] font-semibold tracking-[-0.04em]">
          {remaining} <span className="text-[12px] font-medium text-white/40">of {cap} card cap left</span>
        </p>
        <p className="mt-1 text-[12px] text-white/45">
          Payday cap {state.payday.cap} · spent {state.payday.spent}. The contract enforces both.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link
            href="/app/rules"
            className="flex items-center gap-1 rounded-full bg-white px-4 py-2.5 text-[12px] font-semibold text-ink"
          >
            Rules <ChevronRight className="h-3.5 w-3.5" />
          </Link>
          {publicHref && (
            <Link
              href={publicHref}
              className="rounded-full bg-white/10 px-4 py-2.5 text-[12px] font-semibold text-white/70"
            >
              Public view
            </Link>
          )}
        </div>
      </section>
    );
  }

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
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-mint text-[#1F6B4A]">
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
    const paid = Number(state.payday.spent);
    return (
      <section className="mt-3 rounded-[28px] bg-white p-4 shadow-[0_10px_30px_-26px_rgba(8,23,15,0.5)]">
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ink/40">Copywriter</p>
        <p className="mt-1 text-[24px] font-semibold tracking-[-0.04em]">
          {paid > 0 ? "You got paid." : "No payday yet."}
        </p>
        <p className="mt-1 text-[12px] text-ink/45">
          {paid > 0
            ? `${state.payday.spent} cNGN landed in cNGN, with a receipt you can open.`
            : "When the treasury runs payday, the receipt lands here."}
        </p>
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
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ink/40">
            {memberFirst}&apos;s card
          </p>
          <p className="mt-1 text-[24px] font-semibold tracking-[-0.04em]">
            {remaining}
            <span className="ml-1 text-[12px] font-medium text-ink/35">of {cap} cNGN</span>
          </p>
          <p className="mt-1 text-[12px] text-ink/45">
            {onchain ? "Allowlisted vendor" : "Domain & tools"} · {state.card.periodDays} days · active
          </p>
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
      <div className="h-[276px] rounded-[30px] bg-ink/10" />
      <div className="grid grid-cols-3 gap-2.5">
        <div className="h-[118px] rounded-[24px] bg-ink/5" />
        <div className="h-[118px] rounded-[24px] bg-ink/5" />
        <div className="h-[118px] rounded-[24px] bg-ink/5" />
      </div>
      <div className="h-[140px] rounded-[28px] bg-ink/5" />
    </div>
  );
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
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
