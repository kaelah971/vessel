"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, ShieldIcon, WalletIcon } from "@/components/icons";
import { writePersonaId } from "@/lib/personas";
import { createOnchainWorkspace } from "@/lib/factory";
import { createWorkspace, shortAddress } from "@/lib/workspaces";

type WorkerId = "sam" | "jordan" | "mateo";

type WorkerDraft = {
  id: WorkerId;
  label: string;
  hint: string;
  name: string;
  role: string;
};

const INITIAL_WORKERS: WorkerDraft[] = [
  {
    id: "sam",
    label: "Team member",
    hint: "Spends from the card",
    name: "",
    role: "Product lead",
  },
  {
    id: "jordan",
    label: "Finance",
    hint: "Funds the Vessel and runs payday",
    name: "",
    role: "Treasury lead",
  },
  {
    id: "mateo",
    label: "Contractor",
    hint: "Gets paid, outside the team",
    name: "",
    role: "Copywriter",
  },
];

type Ethereum = {
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
};

export default function CreateWorkspacePage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [employerName, setEmployerName] = useState("");
  const [employerRole, setEmployerRole] = useState("Founder");
  const [workers, setWorkers] = useState<WorkerDraft[]>(INITIAL_WORKERS);
  const [ownerAddress, setOwnerAddress] = useState<string | undefined>();
  const [walletNote, setWalletNote] = useState("");
  const [connecting, setConnecting] = useState(false);
  const [creatingOnchain, setCreatingOnchain] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    // If the wallet already authorised this site, show it as the owner without
    // making the person connect twice.
    const ethereum = (window as unknown as { ethereum?: Ethereum }).ethereum;
    if (!ethereum) return;
    ethereum
      .request({ method: "eth_accounts" })
      .then((accounts) => {
        const address = (accounts as string[])?.[0];
        if (address) setOwnerAddress(address);
      })
      .catch(() => {
        /* the Connect button still works */
      });
  }, []);

  function updateWorker(id: WorkerId, patch: Partial<WorkerDraft>) {
    setWorkers((list) => list.map((worker) => (worker.id === id ? { ...worker, ...patch } : worker)));
  }

  async function connectWallet() {
    setWalletNote("");
    const ethereum = (
      window as unknown as {
        ethereum?: { request: (args: { method: string }) => Promise<string[]> };
      }
    ).ethereum;
    if (!ethereum) {
      setWalletNote("No browser wallet found — you can still create the workspace with the form.");
      return;
    }
    setConnecting(true);
    try {
      const accounts = await ethereum.request({ method: "eth_requestAccounts" });
      const address = accounts?.[0];
      if (address) {
        setOwnerAddress(address);
      } else {
        setWalletNote("No account returned. You can still create with the form.");
      }
    } catch {
      setWalletNote("Wallet connection cancelled. You can still create with the form.");
    }
    setConnecting(false);
  }

  async function create() {
    if (!name.trim()) {
      setError("Give the workspace a name.");
      return;
    }
    if (!employerName.trim()) {
      setError("Add the owner's name.");
      return;
    }
    const filled = workers.filter((worker) => worker.name.trim());
    if (filled.length === 0) {
      setError("Add at least one worker so the workspace has a team.");
      return;
    }

    setError("");

    if (!ownerAddress) {
      createWorkspace({
        name,
        employer: { name: employerName, role: employerRole },
        workers: filled.map((worker) => ({ id: worker.id, name: worker.name, role: worker.role })),
        ownerAddress,
      });
      writePersonaId("ava");
      router.push("/app");
      return;
    }

    setCreatingOnchain(true);
    try {
      const seatId = (id: WorkerId) => (id === "sam" ? 1 : id === "jordan" ? 2 : 3);
      const result = await createOnchainWorkspace({
        name,
        employer: { name: employerName, role: employerRole },
        workers: filled.map((worker) => ({
          id: seatId(worker.id),
          name: worker.name,
          role: worker.role,
        })),
      });
      createWorkspace({
        name,
        employer: { name: employerName, role: employerRole },
        workers: filled.map((worker) => ({ id: worker.id, name: worker.name, role: worker.role })),
        ownerAddress: result.owner,
        onchain: { id: result.id, vault: result.vault, ownerAddress: result.owner },
      });
      writePersonaId("ava");
      router.push("/app");
    } catch (e: any) {
      setError(e?.shortMessage || e?.message || "Could not create the workspace onchain. Do you have CELO for gas?");
    } finally {
      setCreatingOnchain(false);
    }
  }

  return (
    <div className="studio min-h-dvh">
      <div className="mx-auto flex min-h-dvh w-full max-w-[460px] flex-col bg-paper pb-16">
        <div className="flex items-center justify-between px-5 pt-5">
          <Link
            href="/who"
            className="focus-ring flex h-11 w-11 items-center justify-center rounded-full bg-white/80 text-ink/70 shadow-sm"
            aria-label="Back"
          >
            <ChevronLeft className="h-5 w-5" />
          </Link>
          <span className="rounded-full border border-ink/10 bg-white/60 px-3 py-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-ink/45">
            owner setup
          </span>
        </div>

        <div className="px-5 pt-6">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-ink/40">New workspace</p>
          <h1 className="mt-2 text-[34px] font-semibold leading-[1.02] tracking-[-0.045em]">
            Start your
            <br />
            team&apos;s Vessel.
          </h1>
          <p className="mt-3 max-w-xs text-[13px] leading-relaxed text-ink/50">
            Only the owner creates the workspace. Add the people once, then every seat picks itself from the
            team page.
          </p>
        </div>

        <div className="mt-6 flex flex-col gap-3 px-4">
          <section className="rounded-[26px] bg-white p-4 shadow-[0_10px_30px_-24px_rgba(8,23,15,0.5)] ring-1 ring-black/[0.04]">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ink/40">Workspace</p>
            <Field
              label="Name"
              value={name}
              onChange={setName}
              placeholder="e.g. Northstar Studio"
              maxLength={42}
              autoFocus
            />
          </section>

          <section className="rounded-[26px] bg-white p-4 shadow-[0_10px_30px_-24px_rgba(8,23,15,0.5)] ring-1 ring-black/[0.04]">
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ink/40">You · owner</p>
              <span className="flex items-center gap-1 rounded-full bg-mint px-2 py-1 text-[9px] font-semibold text-[#1F6B4A]">
                <ShieldIcon className="h-3 w-3" /> can approve
              </span>
            </div>
            <div className="mt-2 grid gap-3">
              <Field
                label="Your name"
                value={employerName}
                onChange={setEmployerName}
                placeholder="e.g. Ada Nwosu"
                maxLength={42}
              />
              <Field
                label="Your role"
                value={employerRole}
                onChange={setEmployerRole}
                placeholder="Founder"
                maxLength={32}
              />
            </div>

            <div className="mt-3 flex items-center gap-3 rounded-2xl bg-ink/[0.03] p-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-ink/45">
                <WalletIcon className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[12px] font-semibold">
                  {ownerAddress ? `Wallet ${shortAddress(ownerAddress)}` : "Connect wallet"}
                </p>
                <p className="mt-0.5 text-[10px] text-ink/40">
                  {ownerAddress
                    ? "This wallet owns the new Vessel. Gas is about 0.4 CELO at current Celo prices."
                    : "Connect a wallet to deploy a real Vessel. Without one, this is a preview."}
                </p>
              </div>
              <button
                type="button"
                onClick={connectWallet}
                disabled={connecting}
                className="focus-ring shrink-0 rounded-full bg-forest px-3 py-2 text-[10px] font-semibold text-lime disabled:opacity-60"
              >
                {connecting ? "Connecting…" : ownerAddress ? "Reconnect" : "Connect"}
              </button>
            </div>
            {walletNote && <p className="mt-2 text-[10px] leading-snug text-ink/45">{walletNote}</p>}
          </section>

          <section className="rounded-[26px] bg-white p-4 shadow-[0_10px_30px_-24px_rgba(8,23,15,0.5)] ring-1 ring-black/[0.04]">
            <div className="flex items-baseline justify-between">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ink/40">Your team</p>
              <span className="text-[10px] text-ink/35">add at least one</span>
            </div>
            <div className="mt-2 flex flex-col gap-4">
              {workers.map((worker) => (
                <div key={worker.id} className="border-b border-line pb-4 last:border-0 last:pb-0">
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="text-[12px] font-semibold">{worker.label}</p>
                    <p className="text-[10px] text-ink/35">{worker.hint}</p>
                  </div>
                  <div className="mt-2 grid gap-2">
                    <Field
                      label="Name"
                      value={worker.name}
                      onChange={(value) => updateWorker(worker.id, { name: value })}
                      placeholder={
                        worker.id === "sam"
                          ? "e.g. Tobi Adeyemi"
                          : worker.id === "jordan"
                            ? "e.g. Kofi Mensah"
                            : "e.g. Ines Duarte"
                      }
                      maxLength={42}
                      compact
                    />
                    <Field
                      label="Role"
                      value={worker.role}
                      onChange={(value) => updateWorker(worker.id, { role: value })}
                      placeholder="Role"
                      maxLength={32}
                      compact
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {error && (
            <p className="rounded-2xl bg-[#FBEEDB] px-3.5 py-3 text-[11px] font-medium text-[#8A5514]">{error}</p>
          )}

          <button
            type="button"
            onClick={create}
            disabled={creatingOnchain}
            className="focus-ring flex w-full items-center justify-center gap-1.5 rounded-full bg-forest px-4 py-3.5 text-[13px] font-semibold text-lime transition active:scale-[0.99] disabled:opacity-60"
          >
            {creatingOnchain
              ? "Deploying Vessel…"
              : ownerAddress
                ? "Create onchain workspace"
                : "Create preview workspace"}{" "}
            <ChevronRight className="h-3.5 w-3.5" />
          </button>

          <p className="px-2 text-center text-[10px] leading-relaxed text-ink/35">
            {ownerAddress
              ? "The factory deploys a Vessel owned by your wallet. No team funds move; gas is paid in CELO, about 0.4 CELO at current prices."
              : "Preview workspace · saved in this browser. Connect a wallet to deploy a real Vessel."}
          </p>
        </div>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  maxLength,
  autoFocus,
  compact,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  maxLength?: number;
  autoFocus?: boolean;
  compact?: boolean;
}) {
  return (
    <label className="block">
      <span className="text-[9px] font-semibold uppercase tracking-[0.16em] text-ink/35">{label}</span>
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        maxLength={maxLength}
        autoFocus={autoFocus}
        className={`mt-1 w-full rounded-xl bg-ink/[0.04] px-3 text-[12px] font-medium text-ink placeholder:text-ink/25 focus:outline-none focus:ring-2 focus:ring-forest/20 ${
          compact ? "py-2" : "py-2.5"
        }`}
      />
    </label>
  );
}
