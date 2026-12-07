"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Avatar } from "@/components/avatar";
import { ChevronLeft, ChevronRight, PlusIcon, WalletIcon } from "@/components/icons";
import { Persona, PersonaId, demoPersonas, personasFor, writePersonaId } from "@/lib/personas";
import { readFactoryWorkspaces } from "@/lib/factory";
import {
  DEMO_WORKSPACE,
  Workspace,
  getActiveWorkspace,
  isRetiredWorkspace,
  readActiveWorkspaceId,
  readWorkspaces,
  saveWorkspace,
  shortAddress,
  workspaceFromOnchain,
  writeActiveWorkspaceId,
} from "@/lib/workspaces";

export default function WhoPage() {
  const router = useRouter();
  const [workspace, setWorkspace] = useState<Workspace>(DEMO_WORKSPACE);
  const [workspaces, setWorkspaces] = useState<Workspace[]>([DEMO_WORKSPACE]);
  const [personas, setPersonas] = useState<Persona[]>(() => demoPersonas());
  const [account, setAccount] = useState<string | null>(null);
  const [finding, setFinding] = useState(false);
  const [panelNote, setPanelNote] = useState("");
  const [walletError, setWalletError] = useState("");

  const onchain = Boolean(workspace.onchain && workspace.vault);

  useEffect(() => {
    const all = readWorkspaces();
    const active = getActiveWorkspace();
    setWorkspaces(all);
    setWorkspace(active);
    setPersonas(personasFor(active));

    // A returning owner should see factory workspaces without pressing anything.
    const ethereum = (window as unknown as { ethereum?: Ethereum }).ethereum;
    if (!ethereum) return;
    ethereum
      .request({ method: "eth_accounts" })
      .then((accounts) => {
        const owner = (accounts as string[])?.[0];
        if (!owner) return;
        setAccount(owner);
        void loadOnchain(owner, true);
      })
      .catch(() => {
        /* no injected account; the button still works */
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function switchWorkspace(next: Workspace) {
    writeActiveWorkspaceId(next.id);
    setWorkspace(next);
    setPersonas(personasFor(next));
  }

  async function loadOnchain(owner: string, silent = false) {
    setFinding(true);
    setWalletError("");
    setPanelNote("");
    try {
      const records = (await readFactoryWorkspaces(owner)).filter((record) => !isRetiredWorkspace(record.id));
      for (const record of records) saveWorkspace(workspaceFromOnchain(record));

      const all = readWorkspaces();
      setWorkspaces(all);

      const active = getActiveWorkspace();
      const retiredActive = isRetiredWorkspace(readActiveWorkspaceId());
      if (retiredActive || !all.some((ws) => ws.id === active.id)) {
        const first = all.find((ws) => ws.onchain && ws.vault);
        if (first) switchWorkspace(first);
      }

      if (!silent) {
        setPanelNote(
          records.length
            ? `Found ${records.length} workspace${records.length === 1 ? "" : "s"} for this wallet.`
            : "No factory workspaces for this wallet yet.",
        );
      }
    } catch (e: any) {
      setWalletError(e?.shortMessage || e?.message || "Could not read the factory.");
    } finally {
      setFinding(false);
    }
  }

  async function findWorkspaces() {
    const ethereum = (window as unknown as { ethereum?: Ethereum }).ethereum;
    if (!ethereum) {
      setWalletError("No browser wallet found. Open this page in a wallet browser.");
      return;
    }
    setFinding(true);
    setWalletError("");
    try {
      const accounts = (await ethereum.request({ method: "eth_requestAccounts" })) as string[];
      const owner = accounts?.[0];
      if (!owner) throw new Error("No account returned.");
      setAccount(owner);
      await loadOnchain(owner);
    } catch (e: any) {
      setWalletError(e?.message || "Wallet connection cancelled.");
    } finally {
      setFinding(false);
    }
  }

  function choose(id: PersonaId) {
    writePersonaId(id);
    router.push("/app");
  }

  return (
    <div className="studio min-h-dvh">
      <div className="mx-auto flex min-h-dvh w-full max-w-[460px] flex-col bg-paper pb-28">
        <div className="flex items-center justify-between px-5 pt-5">
          <Link
            href="/"
            className="focus-ring flex h-11 w-11 items-center justify-center rounded-full bg-white/80 text-ink/70 shadow-sm"
            aria-label="Back"
          >
            <ChevronLeft className="h-5 w-5" />
          </Link>
          <span className="rounded-full border border-ink/10 bg-white/60 px-3 py-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-ink/45">
            {workspace.demo ? "demo workspace" : onchain ? "onchain workspace" : "preview workspace"}
          </span>
        </div>

        <div className="px-5 pt-6">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-ink/40">
            {workspace.demo ? "Vessel Studio" : workspace.name}
          </p>
          <h1 className="mt-2 text-[34px] font-semibold leading-[1.02] tracking-[-0.045em]">
            Who do you want
            <br />
            to be?
          </h1>
          <p className="mt-3 max-w-xs text-[13px] leading-relaxed text-ink/50">
            {workspace.demo
              ? "Four seats, one Vessel. Each seat sees a different side of the same money."
              : onchain
                ? `${workspace.name} is deployed on Celo. Pick a seat; funding and agent setup come next.`
                : `${workspace.name} is ready. Pick a seat to step into the preview.`}
          </p>
        </div>

        <div className="no-scrollbar mt-5 flex gap-2 overflow-x-auto px-4 pb-1">
          {workspaces.map((ws) => {
            const active = ws.id === workspace.id;
            return (
              <button
                key={ws.id}
                type="button"
                onClick={() => switchWorkspace(ws)}
                className={`focus-ring flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-[11px] font-semibold transition ${
                  active
                    ? "bg-forest text-lime"
                    : "bg-white/80 text-ink/60 ring-1 ring-black/[0.05] hover:text-ink"
                }`}
              >
                {ws.name}
                <span
                  className={`text-[8px] font-semibold uppercase tracking-[0.12em] ${
                    active ? "text-lime/60" : "text-ink/30"
                  }`}
                >
                  {ws.demo ? "demo" : ws.onchain ? "onchain" : "preview"}
                </span>
              </button>
            );
          })}
          <Link
            href="/create"
            className="focus-ring flex shrink-0 items-center gap-1 rounded-full bg-white/80 px-3.5 py-2 text-[11px] font-semibold text-ink/60 ring-1 ring-black/[0.05] transition hover:text-ink"
          >
            <PlusIcon className="!h-3.5 !w-3.5" /> New
          </Link>
        </div>

        <div className="mt-3 px-4">
          <button
            type="button"
            onClick={findWorkspaces}
            disabled={finding}
            className="focus-ring flex w-full items-center justify-between gap-3 rounded-[20px] border border-ink/10 bg-white/70 px-3.5 py-2.5 text-left transition hover:bg-white disabled:opacity-60"
          >
            <span className="flex min-w-0 items-center gap-2">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-mint text-[#1F6B4A]">
                <WalletIcon className="h-3.5 w-3.5" />
              </span>
              <span className="min-w-0">
                <span className="block text-[11px] font-semibold">
                  {finding
                    ? "Reading the factory…"
                    : account
                      ? `Wallet ${shortAddress(account)}`
                      : "Find my workspaces"}
                </span>
                <span className="block truncate text-[9px] text-ink/40">
                  {account ? "Tap to refresh from Celo" : "Connect the wallet that owns them"}
                </span>
              </span>
            </span>
            <span className="shrink-0 text-[9px] font-semibold uppercase tracking-[0.12em] text-ink/35">
              {account ? "refresh" : "connect"}
            </span>
          </button>
          {(panelNote || walletError) && (
            <p className={`mt-1.5 px-1 text-[10px] ${walletError ? "text-[#9A6118]" : "text-ink/40"}`}>
              {walletError || panelNote}
            </p>
          )}
          {onchain && workspace.factoryId && (
            <Link
              href={`/w/${workspace.factoryId}`}
              className="mt-2 flex items-center justify-center rounded-full bg-white/70 px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-ink/50 ring-1 ring-black/[0.04]"
            >
              Open the public workspace view
            </Link>
          )}
        </div>

        <div className="mt-4 flex flex-col gap-2.5 px-4">
          {personas.map((persona, index) => (
            <button
              key={persona.id}
              onClick={() => choose(persona.id)}
              className="focus-ring group flex w-full animate-rise items-center gap-3 rounded-[26px] bg-white/85 p-4 text-left shadow-[0_10px_30px_-24px_rgba(8,23,15,0.5)] ring-1 ring-black/[0.04] transition hover:bg-white active:scale-[0.99]"
              style={{ animationDelay: `${index * 55}ms` }}
            >
              <Avatar persona={persona} size={52} />
              <div className="min-w-0 flex-1">
                <p className="text-[16px] font-semibold tracking-[-0.02em]">{persona.name}</p>
                <p className="text-[11px] font-medium text-ink/40">{persona.role}</p>
                <p className="mt-1.5 text-[12px] leading-snug text-ink/55">{persona.blurb}</p>
              </div>
              <ChevronRight className="h-4 w-4 shrink-0 text-ink/25 transition group-hover:translate-x-0.5 group-hover:text-ink/45" />
            </button>
          ))}
        </div>

        <Link
          href="/create"
          className="focus-ring mx-4 mt-3 flex items-center justify-between gap-3 rounded-[24px] border border-dashed border-ink/15 px-4 py-3.5 transition hover:border-ink/30 hover:bg-white/50"
        >
          <div>
            <p className="text-[13px] font-semibold tracking-[-0.01em]">Create a workspace</p>
            <p className="mt-0.5 text-[11px] text-ink/45">
              The owner adds the team. Every seat picks itself.
            </p>
          </div>
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-forest text-lime">
            <PlusIcon className="!h-4 !w-4" />
          </span>
        </Link>

        <div className="mt-auto px-6 pt-8 text-center">
          {workspace.demo ? (
            <p className="text-[10px] font-medium text-ink/35">
              Tobi spends · Amara approves · Kofi runs payday · Ines gets paid
            </p>
          ) : (
            <p className="text-[10px] font-medium text-ink/35">
              {workspace.name} · {workspace.seats.length} seats
              {workspace.vault
                ? ` · ${shortAddress(workspace.vault)}`
                : workspace.ownerAddress
                  ? ` · ${shortAddress(workspace.ownerAddress)}`
                  : ""}
            </p>
          )}
          <p className="mt-1 text-[9px] uppercase tracking-[0.18em] text-ink/25">
            {workspace.demo
              ? "celo mainnet · small real amounts"
              : onchain
                ? "onchain · celo mainnet"
                : "preview · no funds move"}
          </p>
        </div>
      </div>
    </div>
  );
}

type Ethereum = {
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
};
