"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { formatUnits, parseUnits } from "viem";
import { ChevronLeft, ChevronRight, ShieldIcon, WalletIcon } from "@/components/icons";
import {
  CNGN,
  connectAccount,
  fundWorkspace,
  readCngnBalance,
  readConnectedAccount,
  setWorkspacePolicy,
} from "@/lib/vessel-write";
import { Workspace, getActiveWorkspace, shortAddress } from "@/lib/workspaces";

const DEMO_VENDOR = "0x46e907cf4695797F3e41300Aa9505F797D5Ce962";
const DEMO_PAYEE = "0x09455A618c25d8d14Bcc254Ab2d114f41F49328d";

type VaultState = {
  balance?: string;
  finance?: string | null;
  member?: string;
  vendor?: string;
  payee?: string;
  policy?: { member?: string | null; vendor?: string | null; payee?: string | null };
  card?: { cap?: string; spent?: string; remaining?: string; periodDays?: number; active?: boolean; allowed?: boolean };
  payday?: { cap?: string; spent?: string; payeeAllowed?: boolean; payee?: string };
};

export default function SetupPage() {
  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [account, setAccount] = useState<`0x${string}` | null>(null);
  const [cngn, setCngn] = useState<bigint>(0n);
  const [state, setState] = useState<VaultState | null>(null);

  const [member, setMember] = useState("");
  const [vendor, setVendor] = useState(DEMO_VENDOR);
  const [payee, setPayee] = useState(DEMO_PAYEE);
  const [finance, setFinance] = useState("");
  const [cardCap, setCardCap] = useState("40");
  const [paydayCap, setPaydayCap] = useState("30");
  const [fundAmount, setFundAmount] = useState("20");

  const [busy, setBusy] = useState<"policy" | "fund" | null>(null);
  const [faucetting, setFaucetting] = useState(false);
  const [step, setStep] = useState("");
  const [error, setError] = useState("");
  const [policyDone, setPolicyDone] = useState(false);
  const [funded, setFunded] = useState(false);

  const vault = workspace?.vault as `0x${string}` | undefined;
  const owner = workspace?.ownerAddress;
  const isOwner = Boolean(account && owner && account.toLowerCase() === owner.toLowerCase());
  const policyActive = Number(state?.card?.cap ?? 0) > 0;

  async function loadVaultState(address: string, fresh = false) {
    const r = await fetch(`/api/state?vault=${address}${fresh ? "&fresh=1" : ""}`, { cache: "no-store" });
    if (!r.ok) return null;
    return (await r.json()) as VaultState;
  }

  useEffect(() => {
    const ws = getActiveWorkspace();
    setWorkspace(ws);
    setLoaded(true);
    if (!ws.onchain || !ws.vault) return;

    setMember(ws.ownerAddress ?? "");
    setFinance(ws.ownerAddress ?? "");
    loadVaultState(ws.vault).then((s) => {
      if (!s) return;
      setState(s);
      if (s.policy?.member) setMember(s.policy.member);
      if (s.policy?.vendor) setVendor(s.policy.vendor);
      if (s.policy?.payee) setPayee(s.policy.payee);
      if (s.finance) setFinance(s.finance);
      if (Number(s.card?.cap) > 0) setCardCap(String(Number(s.card?.cap)));
      if (Number(s.payday?.cap) > 0) setPaydayCap(String(Number(s.payday?.cap)));
    });

    readConnectedAccount()
      .then(async (a) => {
        setAccount(a);
        if (a) setCngn(await readCngnBalance(a));
      })
      .catch(() => {
        /* the Connect button still works */
      });
  }, []);

  async function connect() {
    setError("");
    try {
      const a = await connectAccount();
      setAccount(a);
      setCngn(await readCngnBalance(a));
      if (owner && a.toLowerCase() !== owner.toLowerCase()) {
        setError("This wallet is not the owner of this workspace.");
      }
    } catch (e: any) {
      setError(e?.shortMessage || e?.message || "Wallet connection cancelled.");
    }
  }

  async function waitForPolicy(address: string) {
    for (let i = 0; i < 20; i++) {
      const s = await loadVaultState(address, true);
      if (s && Number(s.card?.cap) > 0) {
        setState(s);
        return true;
      }
      await new Promise((resolve) => setTimeout(resolve, 1500));
    }
    return false;
  }

  async function applyPolicy() {
    if (!vault || !owner) return;
    if (!isOwner) {
      setError("Connect the wallet that owns this workspace.");
      return;
    }
    setBusy("policy");
    setError("");
    setPolicyDone(false);
    try {
      await setWorkspacePolicy({
        vault,
        owner: owner as `0x${string}`,
        member,
        vendor,
        payee,
        finance,
        cardCap,
        cardDays: 30,
        paydayCap,
        paydayDays: 30,
        onStep: (label, index) => setStep(`${index + 1}/5 · ${label}`),
      });
      await waitForPolicy(vault);
      setPolicyDone(true);
    } catch (e: any) {
      setError(e?.shortMessage || e?.message || "Could not set the policy.");
    }
    setBusy(null);
    setStep("");
  }

  async function refreshBalance() {
    if (!account) return;
    setError("");
    try {
      setCngn(await readCngnBalance(account));
    } catch (e: any) {
      setError(e?.shortMessage || e?.message || "Could not read the cNGN balance.");
    }
  }

  async function claimDemoCredit() {
    if (!vault) return;
    setFaucetting(true);
    setError("");
    setFunded(false);
    try {
      const r = await fetch("/api/faucet", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ vault }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || "Could not claim demo credit.");
      for (let i = 0; i < 20; i++) {
        const s = await loadVaultState(vault, true);
        if (s && Number(s.balance) > 0) {
          setState(s);
          break;
        }
        await new Promise((resolve) => setTimeout(resolve, 1500));
      }
      setFunded(true);
    } catch (e: any) {
      setError(e?.shortMessage || e?.message || "Could not claim demo credit.");
    }
    setFaucetting(false);
  }

  async function fund() {
    if (!vault) return;
    if (!isOwner) {
      setError("Connect the wallet that owns this workspace.");
      return;
    }
    setBusy("fund");
    setError("");
    setFunded(false);
    try {
      await fundWorkspace({
        vault,
        amount: fundAmount,
        onStep: (label) => setStep(label === "approve" ? "approving cNGN" : "depositing"),
      });
      if (account) setCngn(await readCngnBalance(account));
      for (let i = 0; i < 20; i++) {
        const s = await loadVaultState(vault, true);
        if (s && Number(s.balance) > 0) {
          setState(s);
          break;
        }
        await new Promise((resolve) => setTimeout(resolve, 1500));
      }
      setFunded(true);
    } catch (e: any) {
      setError(e?.shortMessage || e?.message || "Could not fund the Vessel.");
    }
    setBusy(null);
    setStep("");
  }

  if (!loaded) {
    return (
      <div className="studio min-h-dvh">
        <div className="mx-auto max-w-[460px] px-5 py-5">
          <div className="h-40 animate-pulse rounded-[30px] bg-ink/10" />
        </div>
      </div>
    );
  }

  if (!workspace || !vault) {
    return (
      <div className="studio min-h-dvh">
        <div className="mx-auto flex min-h-dvh w-full max-w-[460px] flex-col bg-paper px-5 pb-16 pt-5">
          <Link href="/who" className="focus-ring flex h-11 w-11 items-center justify-center rounded-full bg-white/80 text-ink/70 shadow-sm" aria-label="Back">
            <ChevronLeft className="h-5 w-5" />
          </Link>
          <p className="mt-8 text-[10px] font-semibold uppercase tracking-[0.2em] text-ink/40">Setup</p>
          <h1 className="mt-2 text-[34px] font-semibold leading-[1.02] tracking-[-0.045em]">Pick an onchain workspace first.</h1>
          <p className="mt-3 text-[13px] leading-relaxed text-ink/50">
            A workspace deployed by the factory has a vault to fund and rules to set. Create one, or find one
            owned by your wallet.
          </p>
          <div className="mt-6 flex flex-col gap-2">
            <Link href="/create" className="rounded-full bg-forest px-4 py-3.5 text-center text-[13px] font-semibold text-lime">
              Create a workspace
            </Link>
            <Link href="/who" className="rounded-full bg-white px-4 py-3.5 text-center text-[13px] font-semibold text-ink/70 ring-1 ring-black/[0.05]">
              Find my workspaces
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const enoughCngn = (() => {
    try {
      return cngn >= parseUnits(fundAmount || "0", 6);
    } catch {
      return false;
    }
  })();

  return (
    <div className="studio min-h-dvh">
      <div className="mx-auto flex min-h-dvh w-full max-w-[460px] flex-col bg-paper pb-16">
        <div className="flex items-center justify-between px-5 pt-5">
          <Link href="/app" className="focus-ring flex h-11 w-11 items-center justify-center rounded-full bg-white/80 text-ink/70 shadow-sm" aria-label="Back">
            <ChevronLeft className="h-5 w-5" />
          </Link>
          <span className="rounded-full border border-ink/10 bg-white/60 px-3 py-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-ink/45">
            {policyActive ? "policy active" : "owner setup"}
          </span>
        </div>

        <div className="px-5 pt-6">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-ink/40">{workspace.name}</p>
          <h1 className="mt-2 text-[34px] font-semibold leading-[1.02] tracking-[-0.045em]">
            Fund it. Set the
            <br />
            rules.
          </h1>
          <p className="mt-3 max-w-xs text-[13px] leading-relaxed text-ink/50">
            The owner wallet sets the card, vendor and payday policy onchain. Funding moves cNGN into the
            Vessel; no server key can spend outside the rules.
          </p>
          <p className="mt-2 break-all font-mono text-[9px] text-ink/30">{vault}</p>
        </div>

        <section className="mx-4 mt-5 rounded-[26px] bg-white p-4 shadow-[0_10px_30px_-24px_rgba(8,23,15,0.5)] ring-1 ring-black/[0.04]">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[12px] font-semibold">
                {account ? `Wallet ${shortAddress(account)}` : "Owner wallet"}
              </p>
              <p className="mt-0.5 text-[10px] text-ink/40">
                {account
                  ? isOwner
                    ? "This wallet owns the workspace."
                    : `Owner is ${shortAddress(owner)}.`
                  : `Connect ${shortAddress(owner)} to sign.`}
              </p>
            </div>
            <button
              type="button"
              onClick={connect}
              className="focus-ring shrink-0 rounded-full bg-forest px-3 py-2 text-[10px] font-semibold text-lime"
            >
              {account ? "Reconnect" : "Connect"}
            </button>
          </div>
          <div className="mt-3 flex items-center justify-between rounded-2xl bg-ink/[0.03] px-3 py-2.5">
            <span className="flex items-center gap-2 text-[11px] text-ink/55">
              <WalletIcon className="h-3.5 w-3.5" /> cNGN in this wallet
            </span>
            <span className="text-[13px] font-semibold">{formatUnits(cngn, 6)}</span>
          </div>
          <div className="mt-2 flex items-center justify-between gap-3">
            <a
              href="https://app.textilecredit.com/s/buy?chainId=42220"
              target="_blank"
              rel="noreferrer"
              className="text-[11px] font-semibold text-[#1F6B4A] underline decoration-[#1F6B4A]/30 underline-offset-2"
            >
              Buy cNGN with Naira ↗
            </a>
            <button
              type="button"
              onClick={refreshBalance}
              className="text-[10px] font-semibold uppercase tracking-[0.12em] text-ink/40"
            >
              Refresh
            </button>
          </div>
          <p className="mt-1 text-[9px] leading-relaxed text-ink/30">
            Textile FX · bank transfer · KYC on their page. Connect the same owner wallet, then refresh here.
          </p>
        </section>

        <section className="mx-4 mt-3 rounded-[26px] bg-white p-4 shadow-[0_10px_30px_-24px_rgba(8,23,15,0.5)] ring-1 ring-black/[0.04]">
          <div className="flex items-baseline justify-between">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ink/40">Card policy</p>
            <span className="text-[10px] text-ink/35">30 days</span>
          </div>
          <div className="mt-2 grid gap-3">
            <Field label="Spender wallet" value={member} onChange={setMember} placeholder="0x…" />
            <Field label="Vendor wallet" value={vendor} onChange={setVendor} placeholder="0x…" />
            <Field label="Card cap (cNGN)" value={cardCap} onChange={setCardCap} placeholder="40" inputMode="decimal" />
          </div>
        </section>

        <section className="mx-4 mt-3 rounded-[26px] bg-white p-4 shadow-[0_10px_30px_-24px_rgba(8,23,15,0.5)] ring-1 ring-black/[0.04]">
          <div className="flex items-baseline justify-between">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ink/40">Payday policy</p>
            <span className="text-[10px] text-ink/35">30 days</span>
          </div>
          <div className="mt-2 grid gap-3">
            <Field label="Finance wallet" value={finance} onChange={setFinance} placeholder="0x…" />
            <Field label="Contractor wallet" value={payee} onChange={setPayee} placeholder="0x…" />
            <Field label="Payday cap (cNGN)" value={paydayCap} onChange={setPaydayCap} placeholder="30" inputMode="decimal" />
          </div>
          <p className="mt-2 text-[10px] leading-relaxed text-ink/35">
            Finance can sign payday; it does not need to be the owner wallet.
          </p>
        </section>

        {error && (
          <p className="mx-4 mt-3 rounded-2xl bg-[#FBEEDB] px-3.5 py-3 text-[11px] font-medium text-[#8A5514]">
            {error}
          </p>
        )}
        {(policyDone || funded) && (
          <p className="mx-4 mt-3 rounded-2xl bg-mint/70 px-3.5 py-3 text-[11px] font-medium text-[#1F6B4A]">
            {policyDone ? "Policy set onchain. " : ""}
            {funded ? "Vessel funded. " : ""}
            Open the workspace to use it.
          </p>
        )}

        <div className="mx-4 mt-3 flex flex-col gap-2">
          <button
            type="button"
            onClick={applyPolicy}
            disabled={busy !== null || !isOwner}
            className="focus-ring flex items-center justify-center gap-1.5 rounded-full bg-forest px-4 py-3.5 text-[13px] font-semibold text-lime disabled:opacity-50"
          >
            {busy === "policy" ? `Setting policy · ${step}` : policyActive ? "Update policy" : "Set card + payday policy"}
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
          {policyActive && (
            <p className="px-2 text-center text-[10px] leading-relaxed text-ink/35">
              Updating resets the current card period and payday spend.
            </p>
          )}
        </div>

        <section className="mx-4 mt-4 rounded-[26px] bg-white p-4 shadow-[0_10px_30px_-24px_rgba(8,23,15,0.5)] ring-1 ring-black/[0.04]">
          <div className="flex items-baseline justify-between">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ink/40">Fund the Vessel</p>
            <span className="text-[10px] text-ink/35">{state?.balance ?? "0"} cNGN inside</span>
          </div>
          <div className="mt-2 grid gap-3">
            <Field label="Amount (cNGN)" value={fundAmount} onChange={setFundAmount} placeholder="20" inputMode="decimal" />
          </div>
          <button
            type="button"
            onClick={fund}
            disabled={busy !== null || !isOwner || !enoughCngn}
            className="focus-ring mt-3 flex w-full items-center justify-center gap-1.5 rounded-full bg-ink/[0.06] px-4 py-3 text-[12px] font-semibold text-ink/70 disabled:opacity-50"
          >
            {busy === "fund" ? `Funding · ${step}` : `Fund ${fundAmount || "0"} cNGN`}
          </button>
          {!enoughCngn && (
            <p className="mt-2 text-center text-[10px] leading-relaxed text-ink/35">
              Your wallet has {formatUnits(cngn, 6)} cNGN.{" "}
              {cngn === 0n
                ? `Send cNGN to ${shortAddress(account ?? owner)} first.`
                : "Lower the amount or send more cNGN."}
            </p>
          )}
          <p className="mt-2 text-center text-[9px] text-ink/25">
            cNGN {shortAddress(CNGN)} · the same token the demo Vessel uses
          </p>

          {Number(state?.balance ?? 0) === 0 && (
            <div className="mt-4 border-t border-line pt-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ink/40">No cNGN yet?</p>
              <button
                type="button"
                onClick={claimDemoCredit}
                disabled={!policyActive || busy !== null || faucetting}
                className="focus-ring mt-2 flex w-full items-center justify-center gap-1.5 rounded-full bg-mint px-4 py-3 text-[12px] font-semibold text-[#1F6B4A] disabled:opacity-50"
              >
                {faucetting ? "Claiming demo credit…" : "Claim 20 cNGN demo credit"}
              </button>
              <p className="mt-2 text-center text-[10px] leading-relaxed text-ink/35">
                Demo treasury money, one claim per workspace. This is not a fiat onramp.
              </p>
            </div>
          )}
        </section>

        <div className="mx-4 mt-4 flex items-center justify-between gap-3">
          <Link href="/app" className="flex items-center gap-1 text-[11px] font-semibold text-ink/50">
            Open workspace <ChevronRight className="h-3 w-3" />
          </Link>
          {workspace.factoryId && (
            <Link href={`/w/${workspace.factoryId}`} className="flex items-center gap-1 text-[11px] font-semibold text-ink/50">
              <ShieldIcon className="h-3 w-3" /> Public view
            </Link>
          )}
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
  inputMode,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  inputMode?: "decimal" | "text";
}) {
  return (
    <label className="block">
      <span className="text-[9px] font-semibold uppercase tracking-[0.14em] text-ink/35">{label}</span>
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        inputMode={inputMode}
        className="focus-ring mt-1 w-full rounded-xl border border-ink/10 bg-ink/[0.02] px-3 py-2.5 font-mono text-[11px] text-ink placeholder:text-ink/25"
      />
    </label>
  );
}
