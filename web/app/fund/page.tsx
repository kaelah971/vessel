"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, ShieldIcon, WalletIcon } from "@/components/icons";
import { connectWallet, readWallet } from "@/lib/textile-sign";
import { Workspace, getActiveWorkspace } from "@/lib/workspaces";

type Amount = { amount: string; asset: string; decimals?: number; network?: string };

type Quote = {
  quote_reference: string;
  provider: string;
  source: Amount;
  destination: Amount;
  fee?: Amount;
  rate: string;
  expires_at: string;
};

type Payment = {
  reference: string;
  status: string;
  direction: string;
  provider?: string;
  provider_reference?: string;
  source?: Amount;
  destination_amount?: Amount;
  funding_instructions?: Record<string, unknown>;
  failure_reason?: string;
};

type Config = { configured: boolean; environment: "sandbox" | "live" };

function ngn(minor: string | number) {
  return (Number(minor) / 100).toLocaleString("en-NG", { maximumFractionDigits: 2 });
}

function cngn(base: string | number) {
  return (Number(base) / 1_000_000).toLocaleString("en-NG", { maximumFractionDigits: 6 });
}

function short(address?: string | null) {
  return address ? `${address.slice(0, 6)}…${address.slice(-4)}` : "";
}

async function readJson(res: Response) {
  const body = await res.json().catch(() => null);
  if (!res.ok || body?.error) {
    const error = body?.error;
    const failure = new Error(error?.message || "The ramp request failed.") as Error & {
      code?: string;
      details?: any;
    };
    failure.code = error?.code;
    failure.details = error?.details;
    throw failure;
  }
  return body;
}

export default function FundPage() {
  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [config, setConfig] = useState<Config | null>(null);
  const [account, setAccount] = useState<string | null>(null);
  const [amount, setAmount] = useState("2000");
  const [names, setNames] = useState({ first: "", last: "" });
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [selected, setSelected] = useState("");
  const [payment, setPayment] = useState<Payment | null>(null);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [note, setNote] = useState("");

  useEffect(() => {
    setWorkspace(getActiveWorkspace());
    readWallet()
      .then((value) => {
        if (value) setAccount(value);
      })
      .catch(() => {});
    fetch("/api/onstacks/config", { cache: "no-store" })
      .then((res) => res.json())
      .then(setConfig)
      .catch(() => setConfig({ configured: false, environment: "sandbox" }));
  }, []);

  const quote = useMemo(() => quotes.find((item) => item.quote_reference === selected) ?? quotes[0], [quotes, selected]);
  const sandbox = config?.environment !== "live";

  async function connect() {
    setError("");
    try {
      setAccount(await connectWallet());
    } catch (e: any) {
      setError(e?.shortMessage || e?.message || "Wallet connection cancelled.");
    }
  }

  function fail(e: any) {
    if (e?.code === "provider_profile_incomplete") {
      setError(
        "Onstacks requires business verification — tax ID and company documents — before it can create an order. The quotes above are live sandbox pricing. For real Naira today, use Textile's hosted Buy below.",
      );
      return;
    }
    if (e?.code === "quote_changed") {
      setQuotes([]);
      setError("The rate moved while the transfer was being created. Get a fresh quote.");
      return;
    }
    setError(e?.shortMessage || e?.message || "The ramp request failed.");
  }

  async function getQuotes() {
    setError("");
    setNote("");
    setPayment(null);
    const value = Number(amount);
    if (!Number.isFinite(value) || value < 700) {
      setError("Enter at least ₦700.");
      return;
    }
    setBusy("quote");
    try {
      const res = await fetch("/api/onstacks/v1/ramp/quote", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          direction: "on_ramp",
          source_asset: "NGN",
          source_amount: String(Math.round(value * 100)),
          destination_asset: "CNGN",
          destination_network: "celo",
          country_code: "NG",
          rail: "bank",
        }),
      });
      const body = await readJson(res);
      const list: Quote[] = body?.data?.quotes ?? [];
      if (!list.length) {
        setError("No provider quoted that amount right now. Try a larger amount.");
        return;
      }
      setQuotes(list);
      setSelected(body?.data?.recommended_quote_reference || list[0].quote_reference);
    } catch (e: any) {
      fail(e);
    }
    setBusy("");
  }

  async function confirm(quoteReference: string) {
    if (!account || !quote) return;
    if (!names.first.trim() || !names.last.trim()) {
      setError("Enter the name on the paying bank account.");
      return;
    }
    setError("");
    setNote("");
    setBusy("confirm");
    try {
      const res = await fetch(`/api/onstacks/v1/ramp/quote/${encodeURIComponent(quoteReference)}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          destination: { wallet: { address: account, network: "celo" } },
          customer: {
            first_name: names.first.trim(),
            last_name: names.last.trim(),
          },
          idempotency_key: `vessel-fund-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        }),
      });
      const body = await readJson(res);
      if (body?.data) {
        setPayment(body.data);
        setNote("Transfer created. Send the exact Naira amount to the account below.");
      }
    } catch (e: any) {
      fail(e);
    }
    setBusy("");
  }

  async function checkPayment() {
    if (!payment?.reference) return;
    setBusy("poll");
    setError("");
    try {
      const res = await fetch(`/api/onstacks/v1/ramp/payments/${encodeURIComponent(payment.reference)}`, {
        cache: "no-store",
      });
      const body = await readJson(res);
      if (body?.data) {
        setPayment(body.data);
        if (body.data.status === "succeeded") setNote("Naira received and cNGN delivered.");
      }
    } catch (e: any) {
      fail(e);
    }
    setBusy("");
  }

  useEffect(() => {
    if (!payment || !["pending", "processing", "requires_action"].includes(payment.status)) return;
    const timer = setInterval(() => {
      void checkPayment();
    }, 12000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [payment?.reference, payment?.status]);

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
            {sandbox ? "Sandbox" : "Naira → cNGN"}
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
            Onstacks routes the Naira leg through a licensed provider and delivers cNGN on Celo to your wallet. You
            pay by Nigerian bank transfer.
          </p>
          {workspace?.onchain && (
            <p className="mt-2 text-[10px] text-ink/35">
              After it lands, return to{" "}
              <Link href="/setup" className="font-semibold underline decoration-ink/25 underline-offset-2">
                /setup
              </Link>{" "}
              and fund {workspace.name}.
            </p>
          )}
        </div>

        {sandbox && (
          <section className="mx-4 mt-4 rounded-[24px] bg-[#FBEEDB]/80 p-3.5 text-[#7A4E12]">
            <p className="text-[11px] font-semibold">Sandbox · testnet cNGN</p>
            <p className="mt-1 text-[10px] leading-relaxed text-[#7A4E12]/80">
              These transfers use Onstacks sandbox, so no real Naira moves and the cNGN is on a testnet. Quotes are live
              provider pricing; order creation stays off until Onstacks business verification (tax ID and company
              documents) is complete. For real mainnet cNGN, use Textile&apos;s hosted Buy below.
            </p>
          </section>
        )}

        {!config?.configured && (
          <section className="mx-4 mt-4 rounded-[24px] bg-[#FBEEDB] p-3.5 text-[#7A4E12]">
            <p className="text-[11px] font-semibold">The ramp key is not on this deployment.</p>
            <p className="mt-1 text-[10px] leading-relaxed">
              Add <span className="font-mono">ONSTACKS_API_KEY</span>, then redeploy.
            </p>
          </section>
        )}

        <section className="mx-4 mt-3 rounded-[26px] bg-white p-4 shadow-[0_10px_30px_-24px_rgba(8,23,15,0.5)] ring-1 ring-black/[0.04]">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[12px] font-semibold">
                {account ? `Wallet ${short(account)}` : "Wallet"}
              </p>
              <p className="mt-0.5 text-[10px] text-ink/40">
                {account ? "cNGN is delivered to this Celo address." : "Connect the wallet that should receive cNGN."}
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

          <div className="mt-3 grid gap-2.5">
            <Field label="Amount in Naira" value={amount} onChange={setAmount} inputMode="decimal" placeholder="2000" />
            <div className="grid grid-cols-2 gap-2">
              <Field label="First name" value={names.first} onChange={(v) => setNames({ ...names, first: v })} />
              <Field label="Last name" value={names.last} onChange={(v) => setNames({ ...names, last: v })} />
            </div>
          </div>

          <button
            type="button"
            onClick={getQuotes}
            disabled={!account || !config?.configured || busy !== ""}
            className="focus-ring mt-3 flex w-full items-center justify-center gap-1.5 rounded-full bg-forest px-4 py-3 text-[12px] font-semibold text-lime disabled:opacity-50"
          >
            {busy === "quote" ? "Getting quotes…" : "Get a Naira quote"}
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
          {error && <p className="mt-2 text-[10px] leading-relaxed text-[#9A6118]">{error}</p>}
          {note && <p className="mt-2 text-[10px] leading-relaxed text-[#1F6B4A]">{note}</p>}
        </section>

        {quotes.length > 0 && !payment && (
          <section className="mx-4 mt-3 rounded-[26px] bg-white p-4 shadow-[0_10px_30px_-24px_rgba(8,23,15,0.5)] ring-1 ring-black/[0.04]">
            <div className="flex items-baseline justify-between">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ink/40">Quotes</p>
              <span className="text-[9px] text-ink/30">expires in ~2 minutes</span>
            </div>
            <div className="mt-2 grid gap-2">
              {quotes.map((item) => {
                const active = quote?.quote_reference === item.quote_reference;
                return (
                  <button
                    key={item.quote_reference}
                    type="button"
                    onClick={() => setSelected(item.quote_reference)}
                    className={`rounded-2xl border px-3 py-2.5 text-left transition ${
                      active ? "border-forest bg-mint/40" : "border-line bg-white"
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="text-[12px] font-semibold capitalize">{item.provider}</span>
                      <span className="tabular text-[13px] font-semibold">{cngn(item.destination.amount)} cNGN</span>
                    </div>
                    <p className="mt-0.5 text-[10px] text-ink/40">
                      ₦{ngn(item.source.amount)} · rate {Number(item.rate).toFixed(4)}
                      {item.fee?.amount ? ` · fee ${cngn(item.fee.amount)} cNGN` : ""}
                    </p>
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => quote && confirm(quote.quote_reference)}
              disabled={busy !== ""}
              className="focus-ring mt-3 flex w-full items-center justify-center gap-1.5 rounded-full bg-forest px-4 py-3 text-[12px] font-semibold text-lime disabled:opacity-50"
            >
              {busy === "confirm" ? "Creating transfer…" : `Create transfer · ${quote ? cngn(quote.destination.amount) : ""} cNGN`}
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </section>
        )}

        {payment && (
          <section className="mx-4 mt-3 rounded-[26px] bg-white p-4 shadow-[0_10px_30px_-24px_rgba(8,23,15,0.5)] ring-1 ring-black/[0.04]">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ink/40">Bank transfer</p>
              <Status status={payment.status} />
            </div>
            <p className="mt-2 text-[22px] font-semibold tracking-[-0.03em]">
              ₦{ngn(payment.source?.amount ?? quote?.source.amount ?? "0")}
            </p>
            <p className="mt-1 text-[11px] text-ink/45">
              sends {cngn(payment.destination_amount?.amount ?? quote?.destination.amount ?? "0")} cNGN to{" "}
              {short(account)}
            </p>

            <div className="mt-3 rounded-2xl bg-ink/[0.03] p-3">
              {payment.funding_instructions ? (
                <Instructions value={payment.funding_instructions} />
              ) : (
                <p className="text-[11px] text-ink/45">Waiting for the bank instruction from the provider.</p>
              )}
            </div>

            <p className="mt-2 text-[10px] leading-relaxed text-ink/40">
              Send exactly the amount shown. The provider matches your transfer by the reference. Keep this page open;
              the status refreshes every 12 seconds.
            </p>
            <button
              type="button"
              onClick={checkPayment}
              disabled={busy !== ""}
              className="focus-ring mt-3 w-full rounded-full bg-ink/[0.05] px-4 py-2.5 text-[11px] font-semibold text-ink/60 disabled:opacity-50"
            >
              {busy === "poll" ? "Checking…" : "Check status now"}
            </button>
            {payment.status === "succeeded" && (
              <Link
                href="/setup"
                className="focus-ring mt-2 flex w-full items-center justify-center gap-1.5 rounded-full bg-forest px-4 py-3 text-[12px] font-semibold text-lime"
              >
                Fund the Vessel <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            )}
            {payment.failure_reason && (
              <p className="mt-2 rounded-2xl bg-[#FBEEDB] px-3 py-2 text-[10px] leading-relaxed text-[#7A4E12]">
                {payment.failure_reason}
              </p>
            )}
          </section>
        )}

        <section className="mx-4 mt-3 rounded-[26px] bg-mint/60 p-4">
          <div className="flex items-start gap-2">
            <ShieldIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#1F6B4A]" />
            <div>
              <p className="text-[11px] font-semibold text-[#1F6B4A]">Real Naira path</p>
              <p className="mt-1 text-[10px] leading-relaxed text-[#1F6B4A]/75">
                Textile&apos;s hosted Buy runs on Celo mainnet today. Use it for real cNGN until Onstacks live is approved.
              </p>
            </div>
          </div>
          <a
            href="https://app.textilecredit.com/s/buy?chainId=42220"
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-flex items-center gap-1 rounded-full bg-white px-4 py-2.5 text-[11px] font-semibold text-[#1F6B4A]"
          >
            Open Textile&apos;s hosted Buy <ChevronRight className="h-3.5 w-3.5" />
          </a>
        </section>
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
  inputMode?: "text" | "decimal" | "numeric" | "email" | "tel";
}) {
  return (
    <label className="block">
      <span className="text-[9px] font-semibold uppercase tracking-[0.14em] text-ink/35">{label}</span>
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        inputMode={inputMode}
        className="mt-1 w-full rounded-xl bg-ink/[0.04] px-3 py-2.5 text-[12px] font-medium outline-none ring-1 ring-transparent focus:ring-forest/30"
      />
    </label>
  );
}

const LABELS: Record<string, string> = {
  bank_name: "Bank",
  bank: "Bank",
  account_name: "Account name",
  account_number: "Account number",
  amount: "Amount",
  reference: "Reference",
  narration: "Narration",
  expires_at: "Expires",
  account: "Account",
  wallet: "Wallet",
  network: "Network",
  address: "Address",
};

function Instructions({ value }: { value: Record<string, unknown> }) {
  const rows: Array<[string, string]> = [];
  for (const [key, raw] of Object.entries(value)) {
    if (raw && typeof raw === "object") {
      const nested = raw as Record<string, unknown>;
      for (const [child, inner] of Object.entries(nested)) {
        if (typeof inner === "string" || typeof inner === "number") {
          rows.push([`${LABELS[key] ?? key} · ${LABELS[child] ?? child}`, String(inner)]);
        }
      }
      continue;
    }
    if (typeof raw === "string" || typeof raw === "number") {
      rows.push([LABELS[key] ?? key, String(raw)]);
    }
  }
  if (!rows.length) return <p className="text-[11px] text-ink/45">The provider did not return bank details.</p>;
  return (
    <dl className="grid gap-2">
      {rows.map(([label, text]) => (
        <div key={`${label}-${text}`} className="flex items-start justify-between gap-3">
          <dt className="text-[10px] text-ink/40">{label}</dt>
          <dd className="max-w-[62%] break-words text-right text-[11px] font-semibold">{text}</dd>
        </div>
      ))}
    </dl>
  );
}

function Status({ status }: { status: string }) {
  const tone =
    status === "succeeded"
      ? "bg-mint text-[#1F6B4A]"
      : status === "failed" || status === "expired"
        ? "bg-[#FBEEDB] text-[#7A4E12]"
        : "bg-ink/[0.06] text-ink/50";
  return (
    <span className={`rounded-full px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.12em] ${tone}`}>
      {status}
    </span>
  );
}
