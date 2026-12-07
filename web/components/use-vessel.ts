"use client";

import { useCallback, useEffect, useState } from "react";
import baseline from "@/lib/baseline.json";
import { getActiveWorkspace } from "@/lib/workspaces";

export type VesselState = {
  pot: string;
  member: string;
  vendor: string;
  payee: string;
  agent: string;
  balance: string;
  card: {
    cap: string;
    spent: string;
    remaining: string;
    periodStart: number;
    periodDays: number;
    active: boolean;
    allowed: boolean;
  };
  payday: { cap: string; spent: string; payeeAllowed: boolean; payee: string };
  activity: Array<{
    id: string;
    kind: "payment" | "approval" | "payout" | "funding";
    title: string;
    detail: string;
    amount?: string;
    to?: string;
    actor: string;
    txHash: string;
    blockNumber: string;
    requestId?: string;
  }>;
};

export type LedgerRow = {
  id: string;
  rail: string;
  kind: "payment" | "approval" | "payout" | "funding" | "settlement" | "session" | "conversion" | "refusal";
  title: string;
  detail: string;
  amount: string | null;
  asset: string | null;
  from: string | null;
  to: string | null;
  txHash: string | null;
  blockNumber: number | null;
  tagged: boolean | null;
  proof: string | null;
  note?: string;
};

// The last known state is baked in so the first paint is real numbers, not a
// skeleton. The chain read lands a moment later and replaces it.
const SEED = baseline as unknown as VesselState;

export function useVessel(withLedger = false) {
  const [state, setState] = useState<VesselState>(SEED);
  const [ledger, setLedger] = useState<LedgerRow[] | null>(null);
  const [live, setLive] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    // A workspace deployed by the factory has its own Vessel. Read that vault;
    // everything else falls back to the demo Vessel.
    const active = getActiveWorkspace();
    const vault = active.onchain && active.vault ? active.vault : null;
    const query = vault ? `?vault=${encodeURIComponent(vault)}` : "";

    try {
      let j: any;
      for (let attempt = 0; ; attempt++) {
        try {
          const r = await fetch(`/api/state${query}`, { cache: "no-store" });
          j = await r.json();
          if (!r.ok) throw new Error(j.error || "state failed");
          break;
        } catch (e) {
          // A vault deployed seconds ago can be a few blocks behind on the RPC.
          // Keep the screen on "reading" instead of flashing an error.
          if (!vault || attempt >= 3) throw e;
          await new Promise((resolve) => setTimeout(resolve, 4000));
        }
      }
      setState(j);
      setLive(true);
      setError(null);
    } catch (e: any) {
      setError(e?.message || "state failed");
    }
    if (withLedger) {
      try {
        const r = await fetch(`/api/ledger${query}`, { cache: "no-store" });
        const j = await r.json();
        if (r.ok) setLedger(j.rows);
      } catch {
        /* the activity list falls back to /api/state */
      }
    }
  }, [withLedger]);

  useEffect(() => {
    reload();
    const t = setInterval(reload, 20000);
    return () => clearInterval(t);
  }, [reload]);

  return { state, ledger, live, error, reload };
}
