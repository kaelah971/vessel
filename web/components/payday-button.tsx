"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { getActiveWorkspace } from "@/lib/workspaces";

export default function PaydayButton() {
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<any>(null);
  const router = useRouter();

  async function run() {
    if (new URLSearchParams(window.location.search).get("judge") === "1") {
      setResult({ error: "Judge mode — no transaction sent. This is a read-only walkthrough." });
      return;
    }
    if (!getActiveWorkspace().demo) {
      setResult({ error: "Preview workspace — no funds move. Fund this Vessel to run payday." });
      return;
    }
    setBusy(true);
    setResult(null);
    try {
      const r = await fetch("/api/payday", { method: "POST" });
      const j = await r.json();
      setResult(j);
      router.refresh();
    } catch (e: any) {
      setResult({ error: e?.message || "failed" });
    }
    setBusy(false);
  }

  return (
    <div className="mt-4">
      <button
        onClick={run}
        disabled={busy}
        className="focus-ring w-full rounded-full bg-lime px-4 py-3 text-[13px] font-semibold text-forest transition active:scale-[0.99] disabled:opacity-50"
      >
        {busy ? "Paying…" : "Run payday"}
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
