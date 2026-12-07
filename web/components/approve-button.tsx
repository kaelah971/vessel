"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { getActiveWorkspace } from "@/lib/workspaces";

export default function ApproveButton({ id }: { id: string }) {
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<any>(null);
  const router = useRouter();

  async function run() {
    if (new URLSearchParams(window.location.search).get("judge") === "1") {
      setResult({ error: "Judge mode — no transaction sent. This is a read-only walkthrough." });
      return;
    }
    if (!getActiveWorkspace().demo) {
      setResult({ error: "Preview workspace — no funds move. Fund this Vessel to approve payments." });
      return;
    }
    setBusy(true);
    setResult(null);
    try {
      const r = await fetch("/api/approve", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id }),
      });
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
        className="focus-ring w-full rounded-full bg-forest px-4 py-3 text-[13px] font-semibold text-lime transition active:scale-[0.99] disabled:opacity-50"
      >
        {busy ? "Approving and paying…" : "Approve and pay once"}
      </button>

      {result &&
        (result.ok ? (
          <div className="mt-3 rounded-[18px] bg-mint p-3 text-[12px] text-[#1F6B4A]">
            <p className="font-semibold">Paid once.</p>
            <p className="mt-1 truncate font-mono text-[9px] opacity-70">approve {result.approveHash}</p>
            <p className="truncate font-mono text-[9px] opacity-70">retry {result.retryHash}</p>
          </div>
        ) : (
          <div className="mt-3 rounded-[18px] bg-[#FBE3E1] p-3 text-[12px] text-[#9B3A32]">
            <p className="font-semibold">{result.error || "Failed"}</p>
          </div>
        ))}
    </div>
  );
}
