"use client";

import Link from "next/link";
import { useState } from "react";
import { readSession } from "@/lib/auth-sign";
import { PENDING_REQUEST } from "@/lib/personas";
import { signSpend } from "@/lib/seat-sign";
import { ArrowUpRight, ChevronRight, CloseIcon } from "./icons";

export default function SpendSheet({
  open,
  onClose,
  onDone,
  remaining,
  preview = false,
  judge = false,
  vault,
  secure = false,
  member,
}: {
  open: boolean;
  onClose: () => void;
  onDone: (result?: any) => void;
  remaining: string;
  preview?: boolean;
  judge?: boolean;
  vault?: string;
  secure?: boolean;
  member?: string;
}) {
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<any>(null);

  if (!open) return null;

  async function runDomain() {
    if (preview || judge) return;
    setBusy(true);
    setResult(null);
    try {
      let auth;
      if (secure && vault) {
        const session = await readSession();
        if (!session || !member || session.toLowerCase() !== member.toLowerCase()) {
          auth = await signSpend(vault, "domain", member ?? "");
        }
      }
      const r = await fetch("/api/spend", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action: "domain", vault, auth }),
      });
      const j = await r.json();
      const next = { ...j, action: "domain" };
      setResult(next);
      onDone(next);
    } catch (e: any) {
      setResult({ action: "domain", ok: false, error: e?.shortMessage || e?.message || "failed" });
    }
    setBusy(false);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <button
        aria-label="Close"
        onClick={onClose}
        className="animate-fade absolute inset-0 bg-forest/30 backdrop-blur-[2px]"
      />
      <div className="animate-sheet relative w-full max-w-[460px] rounded-t-[34px] bg-paper p-5 pb-8 shadow-[0_-20px_60px_-30px_rgba(8,23,15,0.5)]">
        <div className="mx-auto h-1 w-10 rounded-full bg-ink/15" />
        <div className="mt-4 flex items-start justify-between">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-ink/40">Agent card</p>
            <h2 className="mt-1 text-[24px] font-semibold tracking-[-0.035em]">Spend from the Vessel</h2>
            <p className="mt-1 text-[12px] text-ink/45">
              {judge
                ? "Judge mode · no transaction will be sent"
                : preview
                  ? "Preview workspace · no funds move"
                  : `${remaining} cNGN left on ${vault ? "the card" : "Tobi's card"}`}
            </p>
          </div>
          <button
            onClick={onClose}
            className="focus-ring flex h-9 w-9 items-center justify-center rounded-full bg-white text-ink/50"
            aria-label="Close sheet"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 flex flex-col gap-2">
          <button
            onClick={runDomain}
            disabled={busy || preview || judge || (secure && !member)}
            className="focus-ring flex items-center gap-3 rounded-[22px] bg-white p-4 text-left ring-1 ring-black/[0.04] transition hover:bg-white/70 disabled:opacity-60"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-mint text-[15px] font-semibold text-[#1F6B4A]">
              20
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[14px] font-semibold">Renew the domain</span>
              <span className="block text-[11px] text-ink/45">
                {vault ? "Allowlisted vendor" : "Domain & tools · allowlisted"}
              </span>
            </span>
            <span className="rounded-full bg-mint px-2 py-1 text-[9px] font-semibold text-[#1F6B4A]">
              {busy ? "Signing…" : judge ? "Judge mode" : preview ? "Preview only" : "Inside the card"}
            </span>
          </button>

          {vault ? (
            <div className="flex items-center gap-3 rounded-[22px] bg-white p-4 text-left ring-1 ring-black/[0.04]">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FBEEDB] text-[15px] font-semibold text-[#9A6118]">
                90
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[14px] font-semibold">The design tool renewal</span>
                <span className="block text-[11px] text-ink/45">
                  Over this card&apos;s cap. It needs the owner&apos;s approval first.
                </span>
              </span>
              <span className="rounded-full bg-ink/[0.05] px-2 py-1 text-[9px] font-semibold text-ink/55">
                Needs owner
              </span>
            </div>
          ) : (
            <Link
              href={`/approve/${PENDING_REQUEST}`}
              className="focus-ring flex items-center gap-3 rounded-[22px] bg-white p-4 text-left ring-1 ring-black/[0.04] transition hover:bg-white/70"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FBEEDB] text-[15px] font-semibold text-[#9A6118]">
                90
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[14px] font-semibold">The design tool renewal</span>
                <span className="block text-[11px] text-ink/45">Refused at the cap, then approved by Amara</span>
              </span>
              <span className="flex items-center gap-1 rounded-full bg-ink/[0.05] px-2 py-1 text-[9px] font-semibold text-ink/55">
                Receipt <ChevronRight className="h-2.5 w-2.5" />
              </span>
            </Link>
          )}
        </div>

        {result && (
          <div
            className={`mt-3 rounded-[18px] p-3 text-[12px] ${
              result.ok ? "bg-mint text-[#1F6B4A]" : "bg-[#FBEEDB] text-[#8A5514]"
            }`}
          >
            {result.ok ? (
              <p className="font-semibold">Paid {result.amount} cNGN. The receipt is onchain.</p>
            ) : (
              <p className="font-semibold">Refused onchain: {result.error || "OverCap"}. Nothing moved.</p>
            )}
            {result.hash && (
              <a
                href={`https://celoscan.io/tx/${result.hash}`}
                target="_blank"
                rel="noreferrer"
                className="mt-2 flex items-center gap-1 truncate font-mono text-[10px] underline underline-offset-2 opacity-70"
              >
                {result.hash}
                <ArrowUpRight className="h-3 w-3 shrink-0" />
              </a>
            )}
          </div>
        )}

        <p className="mt-4 text-center text-[10px] text-ink/30">
          {judge
            ? "Judge walkthrough · no transaction will be sent"
            : preview
              ? "Preview workspace · no transaction will be sent"
              : secure
                ? "The spender wallet signs this spend · tagged celo_ea3016c702c6"
                : "Quoted against the chain before signing · tagged celo_ea3016c702c6"}
        </p>
      </div>
    </div>
  );
}
