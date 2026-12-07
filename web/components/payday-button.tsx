"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { readSession } from "@/lib/auth-sign";
import { signPayday } from "@/lib/seat-sign";
import { getActiveWorkspace } from "@/lib/workspaces";

export default function PaydayButton({
  vault,
  active = true,
  onDone,
  secure = false,
  owner,
}: {
  vault?: string;
  active?: boolean;
  onDone?: (result?: any) => void;
  secure?: boolean;
  owner?: string;
}) {
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<any>(null);
  const router = useRouter();

  async function run() {
    if (new URLSearchParams(window.location.search).get("judge") === "1") {
      setResult({ error: "Judge mode — no transaction sent. This is a read-only walkthrough." });
      return;
    }
    const workspace = getActiveWorkspace();
    if (!workspace.demo && !(workspace.onchain && workspace.vault)) {
      setResult({ error: "Preview workspace — no funds move. Fund this Vessel to run payday." });
      return;
    }
    if (!active) {
      setResult({ error: "This workspace has no payday left this period." });
      return;
    }
    setBusy(true);
    setResult(null);
    try {
      let auth;
      if (secure && vault) {
        const session = await readSession();
        if (!session || !owner || session.toLowerCase() !== owner.toLowerCase()) {
          auth = await signPayday(vault, owner ?? "");
        }
      }
      const r = await fetch("/api/payday", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ vault, auth }),
      });
      const j = await r.json();
      setResult(j);
      if (j.ok) onDone?.(j);
      router.refresh();
    } catch (e: any) {
      setResult({ error: e?.shortMessage || e?.message || "failed" });
    }
    setBusy(false);
  }

  return (
    <div className="mt-4">
      <button
        onClick={run}
        disabled={busy || !active}
        className="focus-ring w-full rounded-full bg-lime px-4 py-3 text-[13px] font-semibold text-forest transition active:scale-[0.99] disabled:opacity-50"
      >
        {busy ? "Paying…" : active ? "Run payday" : "Payday unavailable"}
      </button>
      {result &&
        (result.ok ? (
          <div className="mt-3 rounded-[18px] bg-white/10 p-3 text-[12px] text-lime">
            <p className="font-semibold">Paid {result.amount} cNGN.</p>
            <p className="mt-1 truncate font-mono text-[9px] text-white/40">{result.hash}</p>
          </div>
        ) : (
          <div className="mt-3 rounded-[18px] bg-[#FBEEDB] p-3 text-[12px] text-[#8A5514]">
            <p className="font-semibold">{result.error || "Failed"}</p>
          </div>
        ))}
    </div>
  );
}
