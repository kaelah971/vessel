"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, ShieldIcon, WalletIcon } from "@/components/icons";
import { Workspace, getActiveWorkspace } from "@/lib/workspaces";
import { connectWallet, readWallet, signTextileProof } from "@/lib/textile-sign";

type Provider = {
  provider: string;
  displayName: string;
  limits?: Array<{ chainId: number; currency: string; min: string; max: string }>;
  requires?: { customerDetails?: boolean; destinationWallet?: boolean };
};

type Kyc = {
  state: string;
  canDeposit?: boolean;
  rejectionReasons?: string[];
  maxBuy?: { amount: string; currency: string };
};

type Transfer = {
  id: string;
  status: string;
  sourceAmount: string;
  targetAmount: string;
  rateLabel?: string;
  feeLabel?: string;
  expiresAt?: string;
  payIn?: {
    recipient_details?: { bank_name?: string; account_number?: string; account_name?: string };
    expires_at?: string;
  };
  payOut?: { address?: string; network?: string };
};

export default function FundPage() {
  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [account, setAccount] = useState<string | null>(null);
  const [providers, setProviders] = useState<Provider[]>([]);
  const [provider, setProvider] = useState("");
  const [details, setDetails] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    birthDate: "",
    line1: "",
    line2: "",
    city: "",
    state: "",
    postalCode: "",
    acceptedTerms: false,
  });
  const [customer, setCustomer] = useState<{ hasProviderCustomer?: boolean; rejectionReason?: string } | null>(null);
  const [kyc, setKyc] = useState<Kyc | null>(null);
  const [kycUrl, setKycUrl] = useState("");
  const [amount, setAmount] = useState("2000");
  const [transfer, setTransfer] = useState<Transfer | null>(null);
  const [claimToken, setClaimToken] = useState("");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [note, setNote] = useState("");

  useEffect(() => {
    setWorkspace(getActiveWorkspace());
    readWallet()
      .then((a) => {
        if (a) setAccount(a);
      })
      .catch(() => {});
    fetch("/api/ramp/providers?fiat=NGN&token=CNGN&chainId=42220&side=buy", { cache: "no-store" })
      .then((r) => r.json())
      .then((j) => {
        const list = j?.data?.providers ?? j?.providers ?? [];
        setProviders(list);
        if (list[0]) setProvider(list[0].provider);
      })
      .catch(() => {});
  }, []);

  async function connect() {
    setError("");
    try {
      const a = await connectWallet();
      setAccount(a);
    } catch (e: any) {
      setError(e?.shortMessage || e?.message || "Wallet connection cancelled.");
    }
  }

  async function post(path: string, body: unknown) {
    const r = await fetch(`/api/ramp/${path}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    const j = await r.json();
    if (!r.ok) throw new Error(j?.error?.message || j?.error || "Textile request failed");
    return j;
  }

  async function register() {
    if (!account) return;
    if (!details.firstName || !details.lastName || !details.email || !details.phone || !details.birthDate) {
      setError("Fill your name, email, phone and date of birth first.");
      return;
    }
    if (!details.line1 || !details.city || !details.state || !details.postalCode) {
      setError("Textile needs a residential address before it can register you.");
      return;
    }
    if (!details.acceptedTerms) {
      setError("Accept Textile's terms to register.");
      return;
    }
    setBusy("register");
    setError("");
    setCustomer(null);
    try {
      const proof = await signTextileProof(account);
      const body = await post("customers", {
        provider,
        wallet: account,
        chainId: 42220,
        proof,
        acceptedTerms: true,
        firstName: details.firstName,
        lastName: details.lastName,
        email: details.email,
        phone: details.phone,
        birthDate: details.birthDate,
        address: {
          line1: details.line1,
          line2: details.line2 || undefined,
          city: details.city,
          state: details.state,
          postalCode: details.postalCode,
        },
      });
      const c = body.customer ?? body.data?.customer ?? body;
      setCustomer(c);
      if (c?.hasProviderCustomer === false) {
        setError(c.rejectionReason || "Textile could not register this profile.");
        return;
      }
      await getKycLink();
    } catch (e: any) {
      setError(e?.message || "Could not register with Textile.");
    }
    setBusy("");
  }

  async function getKycLink() {
    if (!account) return;
    setBusy("link");
    setError("");
    try {
      const proof = await signTextileProof(account);
      const body = await post("customers/kyc/link", { provider, wallet: account, chainId: 42220, proof });
      const url = body.url ?? body.data?.url;
      if (!url) throw new Error("Textile did not return a verification link.");
      setKycUrl(url);
      window.open(url, "_blank", "noopener,noreferrer");
    } catch (e: any) {
      setError(e?.message || "Could not open Textile verification.");
    }
    setBusy("");
  }

  async function checkKyc() {
    if (!account) return;
    setBusy("kyc");
    setError("");
    try {
      const proof = await signTextileProof(account);
      const body = await post("customers/kyc/status", { provider, wallet: account, chainId: 42220, proof, fiat: "NGN" });
      const k = body.kyc ?? body.data?.kyc;
      setKyc(k);
      setNote(k ? `Textile says: ${k.state}` : "Textile has no profile for this wallet yet.");
    } catch (e: any) {
      setError(e?.message || "Could not read the KYC status.");
    }
    setBusy("");
  }

  async function createTransfer() {
    if (!account || !kyc) return;
    if (kyc.state !== "verified" || kyc.canDeposit === false) {
      setError("Textile has not verified this wallet for a buy yet.");
      return;
    }
    const n = Number(amount);
    if (!Number.isFinite(n) || n <= 0) {
      setError("Enter a Naira amount.");
      return;
    }
    const limit = providers.find((p) => p.provider === provider)?.limits?.find((l) => l.chainId === 42220);
    if (limit) {
      if (n < Number(limit.min) || n > Number(limit.max)) {
        setError(`This provider takes ₦${limit.min} to ₦${limit.max} per transfer.`);
        return;
      }
    }
    if (!details.acceptedTerms) {
      setError("Accept Textile's terms first.");
      return;
    }
    setBusy("transfer");
    setError("");
    try {
      const proof = await signTextileProof(account);
      const intentKey = crypto.randomUUID();
      const body = await post("transfers", {
        provider,
        side: "buy",
        fiat: "NGN",
        token: "CNGN",
        chainId: 42220,
        amount: String(n),
        wallet: account,
        proof,
        intentKey,
        email: details.email || undefined,
        acceptedTerms: true,
      });
      const t = body.transfer ?? body.data?.transfer;
      const claim = body.claimToken ?? body.data?.claimToken;
      if (!t) throw new Error("Textile did not return a transfer.");
      setTransfer(t);
      setClaimToken(claim || "");
      setNote("Pay the bank account below from your Nigerian bank app.");
    } catch (e: any) {
      setError(e?.message || "Could not create the bank transfer.");
    }
    setBusy("");
  }

  async function pollTransfer() {
    if (!transfer || !claimToken) return;
    setBusy("poll");
    setError("");
    try {
      const r = await fetch(`/api/ramp/transfers/${transfer.id}`, {
        headers: { "x-ramp-claim": claimToken },
        cache: "no-store",
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j?.error?.message || j?.error || "Could not read the transfer.");
      const t = j.transfer ?? j.data?.transfer;
      if (t) setTransfer(t);
    } catch (e: any) {
      setError(e?.message || "Could not read the transfer.");
    }
    setBusy("");
  }

  const selected = providers.find((p) => p.provider === provider);
  const limit = selected?.limits?.find((l) => l.chainId === 42220);

  return (
    <div className="studio min-h-dvh">
      <div className="mx-auto flex min-h-dvh w-full max-w-[460px] flex-col bg-paper pb-16">
        <div className="flex items-center justify-between px-5 pt-5">
          <Link
            href="/setup"
            className="focus-ring flex h-11 w-11 items-center justify-center rounded-full bg-white/80 text-ink/70 shadow-sm"
            aria-label="Back"
          >
            <ChevronLeft className="h-5 w-5" />
          </Link>
          <span className="rounded-full border border-ink/10 bg-white/60 px-3 py-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-ink/45">
            Naira → cNGN
          </span>
        </div>

        <div className="px-5 pt-6">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-ink/40">Fiat onramp</p>
          <h1 className="mt-2 text-[34px] font-semibold leading-[1.02] tracking-[-0.045em]">
            Fund with Naira.
            <br />
            Keep it as cNGN.
          </h1>
          <p className="mt-3 max-w-sm text-[13px] leading-relaxed text-ink/50">
            Textile FX and its licensed providers collect Naira from your bank and deliver cNGN on Celo to your
            wallet. KYC and the bank transfer happen inside Textile.
          </p>
          {workspace?.onchain && (
            <p className="mt-2 text-[10px] text-ink/35">
              After it lands, return to <Link href="/setup" className="font-semibold underline decoration-ink/25 underline-offset-2">/setup</Link> and fund {workspace.name}.
            </p>
          )}
        </div>

        <section className="mx-4 mt-5 rounded-[26px] bg-white p-4 shadow-[0_10px_30px_-24px_rgba(8,23,15,0.5)] ring-1 ring-black/[0.04]">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[12px] font-semibold">{account ? `Wallet ${account.slice(0, 6)}…${account.slice(-4)}` : "Wallet"}</p>
              <p className="mt-0.5 text-[10px] text-ink/40">
                {account ? "cNGN will be delivered here." : "Connect the wallet that should receive cNGN."}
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

          {providers.length > 0 ? (
            <div className="mt-3 rounded-2xl bg-ink/[0.03] px-3 py-2.5">
              <p className="text-[10px] text-ink/40">Provider</p>
              <select
                value={provider}
                onChange={(event) => setProvider(event.target.value)}
                className="mt-1 w-full bg-transparent text-[12px] font-semibold outline-none"
              >
                {providers.map((p) => (
                  <option key={p.provider} value={p.provider}>
                    {p.displayName || p.provider}
                  </option>
                ))}
              </select>
              {limit && (
                <p className="mt-1 text-[10px] text-ink/35">
                  ₦{limit.min}–₦{limit.max} per transfer
                </p>
              )}
            </div>
          ) : (
            <p className="mt-3 text-[11px] text-ink/40">No live NGN → cNGN provider returned right now.</p>
          )}
        </section>

        {providers.length === 0 && (
          <section className="mx-4 mt-3 rounded-[26px] bg-mint/70 p-4 text-[#1F6B4A]">
            <p className="text-[12px] font-semibold">The in-app Celo provider is not listed right now.</p>
            <p className="mt-1 text-[11px] leading-relaxed text-[#1F6B4A]/75">
              Textile's Ramp API currently lists Busha on BSC and Base. Its hosted page has an Onstacks offer for
              cNGN on Celo, so use that page for this transfer; then return here and fund the Vessel.
            </p>
            <a
              href="https://app.textilecredit.com/s/buy?chainId=42220"
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-flex items-center gap-1 rounded-full bg-white px-4 py-2.5 text-[12px] font-semibold text-[#1F6B4A]"
            >
              Open Textile's hosted Buy <ChevronRight className="h-3.5 w-3.5" />
            </a>
          </section>
        )}

        {providers.length > 0 && (!kyc || kyc.state !== "verified" ? (
          <>
            <section className="mx-4 mt-3 rounded-[26px] bg-white p-4 shadow-[0_10px_30px_-24px_rgba(8,23,15,0.5)] ring-1 ring-black/[0.04]">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ink/40">Your details</p>
              <div className="mt-2 grid gap-2.5">
                <div className="grid grid-cols-2 gap-2">
                  <Field label="First name" value={details.firstName} onChange={(v) => setDetails({ ...details, firstName: v })} />
                  <Field label="Last name" value={details.lastName} onChange={(v) => setDetails({ ...details, lastName: v })} />
                </div>
                <Field label="Email" value={details.email} onChange={(v) => setDetails({ ...details, email: v })} inputMode="email" />
                <Field label="Phone" value={details.phone} onChange={(v) => setDetails({ ...details, phone: v })} placeholder="+234…" />
                <Field label="Date of birth" value={details.birthDate} onChange={(v) => setDetails({ ...details, birthDate: v })} placeholder="dd-mm-yyyy" />
                <Field label="Address line 1" value={details.line1} onChange={(v) => setDetails({ ...details, line1: v })} />
                <Field label="Address line 2 (optional)" value={details.line2} onChange={(v) => setDetails({ ...details, line2: v })} />
                <div className="grid grid-cols-2 gap-2">
                  <Field label="City" value={details.city} onChange={(v) => setDetails({ ...details, city: v })} />
                  <Field label="State" value={details.state} onChange={(v) => setDetails({ ...details, state: v })} />
                </div>
                <Field label="Postal code" value={details.postalCode} onChange={(v) => setDetails({ ...details, postalCode: v })} />
                <label className="flex items-start gap-2 text-[10px] leading-relaxed text-ink/50">
                  <input
                    type="checkbox"
                    checked={details.acceptedTerms}
                    onChange={(event) => setDetails({ ...details, acceptedTerms: event.target.checked })}
                    className="mt-0.5"
                  />
                  I accept Textile FX's and the provider's terms for this transfer.
                </label>
              </div>
              <button
                type="button"
                onClick={register}
                disabled={!account || busy !== ""}
                className="focus-ring mt-3 flex w-full items-center justify-center gap-1.5 rounded-full bg-forest px-4 py-3 text-[12px] font-semibold text-lime disabled:opacity-50"
              >
                {busy === "register" ? "Registering…" : "Register with Textile"}
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </section>

            <section className="mx-4 mt-3 rounded-[26px] bg-white p-4 shadow-[0_10px_30px_-24px_rgba(8,23,15,0.5)] ring-1 ring-black/[0.04]">
              <div className="flex items-start gap-2">
                <ShieldIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#1F6B4A]" />
                <div>
                  <p className="text-[12px] font-semibold">Identity check</p>
                  <p className="mt-0.5 text-[10px] leading-relaxed text-ink/45">
                    Textile's provider runs KYC on its own page. We never store your documents.
                  </p>
                </div>
              </div>
              <div className="mt-3 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={getKycLink}
                  disabled={!account || !customer || busy !== ""}
                  className="focus-ring rounded-full bg-mint px-4 py-3 text-[12px] font-semibold text-[#1F6B4A] disabled:opacity-50"
                >
                  {busy === "link" ? "Opening…" : "Verify identity with Textile"}
                </button>
                <button
                  type="button"
                  onClick={checkKyc}
                  disabled={!account || busy !== ""}
                  className="focus-ring rounded-full bg-ink/[0.05] px-4 py-2.5 text-[11px] font-semibold text-ink/60 disabled:opacity-50"
                >
                  {busy === "kyc" ? "Checking…" : "Check verification status"}
                </button>
                {kycUrl && (
                  <a href={kycUrl} target="_blank" rel="noreferrer" className="text-center text-[10px] font-semibold text-ink/45 underline underline-offset-2">
                    Reopen Textile verification
                  </a>
                )}
              </div>
              {kyc && (
                <p className="mt-2 text-[10px] leading-relaxed text-ink/40">
                  Status: <span className="font-semibold">{kyc.state}</span>
                  {kyc.rejectionReasons?.length ? ` · ${kyc.rejectionReasons.join("; ")}` : ""}
                </p>
              )}
            </section>
          </>
        ) : (
          <section className="mx-4 mt-3 rounded-[26px] bg-white p-4 shadow-[0_10px_30px_-24px_rgba(8,23,15,0.5)] ring-1 ring-black/[0.04]">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ink/40">Buy cNGN</p>
            <div className="mt-2 grid gap-2.5">
              <Field label="Amount (NGN)" value={amount} onChange={setAmount} inputMode="decimal" />
              <Field label="Receipt email" value={details.email} onChange={(v) => setDetails({ ...details, email: v })} inputMode="email" />
            </div>
            <button
              type="button"
              onClick={createTransfer}
              disabled={!account || busy !== ""}
              className="focus-ring mt-3 flex w-full items-center justify-center gap-1.5 rounded-full bg-forest px-4 py-3 text-[12px] font-semibold text-lime disabled:opacity-50"
            >
              {busy === "transfer" ? "Creating transfer…" : "Create bank transfer"}
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
            <p className="mt-2 text-[9px] leading-relaxed text-ink/30">
              Textile quotes and books the transfer. You pay the bank account it returns; cNGN is delivered to your
              wallet on Celo.
            </p>
          </section>
        ))}

        {providers.length > 0 && transfer && (
          <section className="mx-4 mt-3 rounded-[26px] bg-[#101512] p-4 text-white">
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/40">Bank transfer</p>
              <span className="rounded-full bg-lime/15 px-2 py-1 text-[9px] font-semibold text-lime">{transfer.status}</span>
            </div>
            <p className="mt-2 text-[26px] font-semibold tracking-[-0.04em]">
              ₦{transfer.sourceAmount}
              <span className="ml-1 text-[11px] font-medium text-white/40">→ {transfer.targetAmount} cNGN</span>
            </p>
            {transfer.payIn?.recipient_details && (
              <div className="mt-3 rounded-2xl bg-white/[0.06] p-3 text-[12px]">
                <p className="font-semibold">{transfer.payIn.recipient_details.bank_name}</p>
                <p className="mt-1 font-mono text-[15px]">{transfer.payIn.recipient_details.account_number}</p>
                <p className="text-[10px] text-white/45">{transfer.payIn.recipient_details.account_name}</p>
                {transfer.payIn.expires_at && (
                  <p className="mt-2 text-[9px] text-white/35">Pay before {new Date(transfer.payIn.expires_at).toLocaleString()}</p>
                )}
              </div>
            )}
            <div className="mt-3 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={pollTransfer}
                disabled={busy !== ""}
                className="rounded-full bg-white px-4 py-2 text-[11px] font-semibold text-ink disabled:opacity-50"
              >
                {busy === "poll" ? "Checking…" : "Refresh status"}
              </button>
              <span className="text-[9px] text-white/35">{transfer.feeLabel || ""}</span>
            </div>
          </section>
        )}

        {error && (
          <p className="mx-4 mt-3 rounded-2xl bg-[#FBEEDB] px-3.5 py-3 text-[11px] font-medium text-[#8A5514]">
            {error}
          </p>
        )}
        {note && !error && (
          <p className="mx-4 mt-3 rounded-2xl bg-mint/70 px-3.5 py-3 text-[11px] font-medium text-[#1F6B4A]">{note}</p>
        )}

        <div className="mx-4 mt-4 flex items-center justify-between gap-3">
          <a
            href="https://app.textilecredit.com/s/buy?chainId=42220"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1 text-[11px] font-semibold text-ink/50"
          >
            <WalletIcon className="h-3.5 w-3.5" /> Prefer Textile's page?
          </a>
          <Link href="/setup" className="flex items-center gap-1 text-[11px] font-semibold text-ink/50">
            Back to setup <ChevronRight className="h-3 w-3" />
          </Link>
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
  inputMode?: "decimal" | "text" | "email";
}) {
  return (
    <label className="block">
      <span className="text-[9px] font-semibold uppercase tracking-[0.14em] text-ink/35">{label}</span>
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        inputMode={inputMode}
        className="focus-ring mt-1 w-full rounded-xl border border-ink/10 bg-ink/[0.02] px-3 py-2.5 text-[11px] text-ink placeholder:text-ink/25"
      />
    </label>
  );
}
