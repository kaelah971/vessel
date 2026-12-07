"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { formatUnits } from "viem";
import AppShell from "@/components/app-shell";
import { ArrowUpRight, ChevronRight, WalletIcon } from "@/components/icons";
import { useVessel } from "@/components/use-vessel";
import { connectWallet, readWallet } from "@/lib/textile-sign";
import { readCngnBalance } from "@/lib/vessel-write";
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
  source?: Amount;
  destination_amount?: Amount;
  funding_instructions?: Record<string, unknown>;
  failure_reason?: string;
};

type Bank = { code: string; name: string; channel: string };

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

export default function CashoutPage() {
  const { state } = useVessel(false);
  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [account, setAccount] = useState<string | null>(null);
  const [balance, setBalance] = useState<bigint | null>(null);
  const [busy, setBusy] = useState(false);
  const [config, setConfig] = useState<{ configured: boolean; environment: "sandbox" | "live" } | null>(null);
  const [amount, setAmount] = useState("1000");
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [selected, setSelected] = useState("");
  const [banks, setBanks] = useState<Bank[]>([]);
  const [bankCode, setBankCode] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [accountName, setAccountName] = useState("");
  const [payment, setPayment] = useState<Payment | null>(null);
  const [working, setWorking] = useState("");
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [copied, setCopied] = useState(false);

  const contractor = workspace?.seats.find((seat) => seat.id === "mateo");
  const payee = state?.payday.payee;
  const quote = useMemo(() => quotes.find((item) => item.quote_reference === selected) ?? quotes[0], [quotes, selected]);
  const sandbox = config?.environment !== "live";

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

  useEffect(() => {
    if (!quote?.provider) {
      setBanks([]);
      return;
    }
    fetch(`/api/onstacks/v1/ramp/institutions?provider=${encodeURIComponent(quote.provider)}&country=NG`, {
      cache: "no-store",
    })
      .then((res) => readJson(res))
      .then((body) => {
        const list: Bank[] = body?.data?.institutions ?? [];
        setBanks(list);
        setBankCode((current) => current || list[0]?.code || "");
      })
      .catch(() => setBanks([]));
  }, [quote?.provider]);

  async function refresh() {
    if (!payee) return;
    setBusy(true);
    try {
      setBalance(await readCngnBalance(payee));
    } catch {
      setBalance(null);
    }
    setBusy(false);
  }

  useEffect(() => {
    if (payee) void refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [payee]);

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
        "Onstacks requires business verification — tax ID and company documents — before it can create a payout. The quotes above are live sandbox pricing. For real Naira today, use Textile's hosted Withdraw above.",
      );
      return;
    }
    if (e?.code === "quote_changed") {
      setQuotes([]);
      setError("The rate moved while the payout was being created. Get a fresh quote.");
      return;
    }
    if (e?.code === "recipient_name_mismatch") {
      setError(e.message || "The account name does not match the bank record.");
      return;
    }
    setError(e?.shortMessage || e?.message || "The ramp request failed.");
  }

  async function getQuotes() {
    setError("");
    setNote("");
    setPayment(null);
    const value = Number(amount);
    if (!Number.isFinite(value) || value < 1000) {
      setError("The Onstacks sandbox payout minimum is 1,000 cNGN. For 30 cNGN, use Textile's hosted Withdraw.");
      return;
    }
    setWorking("quote");
    try {
      const res = await fetch("/api/onstacks/v1/ramp/quote", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          direction: "off_ramp",
          source_asset: "CNGN",
          source_amount: String(Math.round(value * 1_000_000)),
          source_network: "celo",
          destination_asset: "NGN",
          country_code: "NG",
          rail: "bank",
        }),
      });
      const body = await readJson(res);
      const list: Quote[] = body?.data?.quotes ?? [];
      if (!list.length) {
        setError("No payout provider quoted that amount right now.");
        return;
      }
      setQuotes(list);
      setSelected(body?.data?.recommended_quote_reference || list[0].quote_reference);
    } catch (e: any) {
      fail(e);
    }
    setWorking("");
  }

  async function resolveName() {
    if (!bankCode || !accountNumber) {
      setError("Choose a bank and enter the account number first.");
      return;
    }
    setError("");
    setNote("");
    setWorking("resolve");
    try {
      const res = await fetch("/api/onstacks/v1/ramp/banks/resolve", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ bank_code: bankCode, account_number: accountNumber, country_code: "NG" }),
      });
      const body = await readJson(res);
      if (body?.data?.account_name) {
        setAccountName(body.data.account_name);
        setNote(`Bank record: ${body.data.account_name}`);
      }
    } catch (e: any) {
      if (e?.code === "not_found" || e?.message === "404 page not found") {
        setNote("Name lookup is not available here. Enter the account name exactly as the bank holds it.");
      } else {
        fail(e);
      }
    }
    setWorking("");
  }

  async function confirmPayout() {
    if (!quote || !account) return;
    if (!bankCode || !accountNumber || !accountName) {
      setError("Choose the bank and fill the account number and account name.");
      return;
    }
    setError("");
    setNote("");
    setWorking("confirm");
    try {
      const res = await fetch(`/api/onstacks/v1/ramp/quote/${encodeURIComponent(quote.quote_reference)}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          destination: {
            bank_account: {
              account_name: accountName.trim().toUpperCase(),
              account_number: accountNumber.trim(),
              bank_code: bankCode,
            },
          },
          refund: { wallet: { address: account, network: "celo" } },
          idempotency_key: `vessel-cashout-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        }),
      });
      const body = await readJson(res);
      if (body?.data) {
        setPayment(body.data);
        setNote("Payout created. Send the cNGN to the deposit address below.");
      }
    } catch (e: any) {
      fail(e);
    }
    setWorking("");
  }

  async function checkPayment() {
    if (!payment?.reference) return;
    setWorking("poll");
    setError("");
    try {
      const res = await fetch(`/api/onstacks/v1/ramp/payments/${encodeURIComponent(payment.reference)}`, {
        cache: "no-store",
      });
      const body = await readJson(res);
      if (body?.data) {
        setPayment(body.data);
        if (body.data.status === "succeeded") setNote("Payout settled to the bank account.");
      }
    } catch (e: any) {
      fail(e);
    }
    setWorking("");
  }

  useEffect(() => {
    if (!payment || !["pending", "processing", "requires_action"].includes(payment.status)) return;
    const timer = setInterval(() => {
      void checkPayment();
    }, 12000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [payment?.reference, payment?.status]);

  const deposit = payment?.funding_instructions?.wallet as { address?: string; network?: string } | undefined;

  async function copyAddress() {
    if (!deposit?.address) return;
    await navigator.clipboard.writeText(deposit.address);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <AppShell title="Cash out" backHref="/payday" kicker={workspace?.name ?? "Vessel"}>
      <section className="rounded-[30px] bg-[#101512] p-5 text-white">
        <div className="flex items-center justify-between">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/40">Contractor</p>
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-lime">
            <WalletIcon className="h-4 w-4" />
          </span>
        </div>
        <p className="mt-3 text-[26px] font-semibold tracking-[-0.035em]">{contractor?.name ?? "Contractor"}</p>
        <p className="mt-1 text-[12px] text-white/45">
          {balance === null ? "Reading wallet…" : `${formatUnits(balance, 6)} cNGN in the contractor wallet`}
        </p>
        <p className="mt-2 break-all font-mono text-[9px] text-white/30">{payee ?? ""}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <a
            href="https://app.textilecredit.com/s/sell?chainId=42220"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1 rounded-full bg-lime px-4 py-2.5 text-[12px] font-semibold text-forest"
          >
            Withdraw with Textile <ArrowUpRight className="h-3 w-3" />
          </a>
          <button
            type="button"
            onClick={refresh}
            disabled={busy || !payee}
            className="rounded-full bg-white/10 px-4 py-2.5 text-[12px] font-semibold text-white/70 disabled:opacity-50"
          >
            {busy ? "Reading…" : "Refresh"}
          </button>
        </div>
      </section>

      {sandbox && (
        <section className="mt-3 rounded-[24px] bg-[#FBEEDB]/80 p-3.5 text-[#7A4E12]">
          <p className="text-[11px] font-semibold">Sandbox · testnet cNGN</p>
          <p className="mt-1 text-[10px] leading-relaxed text-[#7A4E12]/80">
            The embedded payout below runs in Onstacks sandbox. Quotes are live provider pricing; order creation stays
            off until Onstacks business verification (tax ID and company documents) is complete. Bright&apos;s real 30
            cNGN uses Textile&apos;s hosted Withdraw above.
          </p>
        </section>
      )}

      <section className="mt-3 rounded-[28px] bg-white p-4 shadow-[0_10px_30px_-26px_rgba(8,23,15,0.5)]">
        <div className="flex items-baseline justify-between">
          <h2 className="text-[15px] font-semibold tracking-[-0.02em]">Cash out in the app</h2>
          <span className="rounded-full bg-ink/[0.05] px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-ink/40">
            {sandbox ? "Sandbox" : "Live"}
          </span>
        </div>
        <p className="mt-1 text-[10px] leading-relaxed text-ink/40">
          Onstacks quotes a Nigerian bank payout, then gives a Celo deposit address. This path starts at 1,000 cNGN.
        </p>

        {!config?.configured && (
          <p className="mt-2 rounded-2xl bg-[#FBEEDB] px-3 py-2 text-[10px] leading-relaxed text-[#7A4E12]">
            Add <span className="font-mono">ONSTACKS_API_KEY</span> to this deployment first.
          </p>
        )}

        <div className="mt-3 grid gap-2.5">
          <label className="block">
            <span className="text-[9px] font-semibold uppercase tracking-[0.14em] text-ink/35">Amount in cNGN</span>
            <input
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              inputMode="decimal"
              className="mt-1 w-full rounded-xl bg-ink/[0.04] px-3 py-2.5 text-[12px] font-medium outline-none ring-1 ring-transparent focus:ring-forest/30"
            />
          </label>
          <div className="flex items-center justify-between gap-3 rounded-xl bg-ink/[0.03] px-3 py-2.5">
            <div className="min-w-0">
              <p className="text-[10px] font-semibold">{account ? short(account) : "No wallet connected"}</p>
              <p className="mt-0.5 text-[9px] text-ink/35">Receives the refund if the payout fails.</p>
            </div>
            <button
              type="button"
              onClick={connect}
              className="shrink-0 rounded-full bg-forest px-3 py-2 text-[10px] font-semibold text-lime"
            >
              {account ? "Reconnect" : "Connect"}
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={getQuotes}
          disabled={!config?.configured || working !== ""}
          className="focus-ring mt-3 flex w-full items-center justify-center gap-1.5 rounded-full bg-forest px-4 py-3 text-[12px] font-semibold text-lime disabled:opacity-50"
        >
          {working === "quote" ? "Getting quotes…" : "Get a payout quote"}
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
        {error && <p className="mt-2 text-[10px] leading-relaxed text-[#9A6118]">{error}</p>}
        {note && <p className="mt-2 text-[10px] leading-relaxed text-[#1F6B4A]">{note}</p>}
      </section>

      {quotes.length > 0 && !payment && (
        <section className="mt-3 rounded-[28px] bg-white p-4 shadow-[0_10px_30px_-26px_rgba(8,23,15,0.5)]">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ink/40">Payout quotes</p>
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
                    <span className="tabular text-[13px] font-semibold">₦{ngn(item.destination.amount)}</span>
                  </div>
                  <p className="mt-0.5 text-[10px] text-ink/40">
                    {cngn(item.source.amount)} cNGN · rate {Number(item.rate).toFixed(4)}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="mt-3 grid gap-2.5">
            <label className="block">
              <span className="text-[9px] font-semibold uppercase tracking-[0.14em] text-ink/35">Bank</span>
              <select
                value={bankCode}
                onChange={(event) => setBankCode(event.target.value)}
                className="mt-1 w-full rounded-xl bg-ink/[0.04] px-3 py-2.5 text-[12px] font-medium outline-none"
              >
                {banks.map((bank) => (
                  <option key={bank.code} value={bank.code}>
                    {bank.name}
                  </option>
                ))}
              </select>
            </label>
            <div className="grid grid-cols-2 gap-2">
              <label className="block">
                <span className="text-[9px] font-semibold uppercase tracking-[0.14em] text-ink/35">Account number</span>
                <input
                  value={accountNumber}
                  onChange={(event) => setAccountNumber(event.target.value)}
                  inputMode="numeric"
                  placeholder="0234247896"
                  className="mt-1 w-full rounded-xl bg-ink/[0.04] px-3 py-2.5 text-[12px] font-medium outline-none ring-1 ring-transparent focus:ring-forest/30"
                />
              </label>
              <label className="block">
                <span className="text-[9px] font-semibold uppercase tracking-[0.14em] text-ink/35">Account name</span>
                <input
                  value={accountName}
                  onChange={(event) => setAccountName(event.target.value)}
                  placeholder="As the bank holds it"
                  className="mt-1 w-full rounded-xl bg-ink/[0.04] px-3 py-2.5 text-[12px] font-medium outline-none ring-1 ring-transparent focus:ring-forest/30"
                />
              </label>
            </div>
            <button
              type="button"
              onClick={resolveName}
              disabled={working !== ""}
              className="focus-ring w-full rounded-full bg-ink/[0.05] px-4 py-2.5 text-[10px] font-semibold text-ink/55 disabled:opacity-50"
            >
              {working === "resolve" ? "Looking up…" : "Look up the account name"}
            </button>
          </div>

          <button
            type="button"
            onClick={confirmPayout}
            disabled={!account || working !== ""}
            className="focus-ring mt-3 flex w-full items-center justify-center gap-1.5 rounded-full bg-forest px-4 py-3 text-[12px] font-semibold text-lime disabled:opacity-50"
          >
            {working === "confirm" ? "Creating payout…" : `Cash out ${quote ? cngn(quote.source.amount) : ""} cNGN`}
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </section>
      )}

      {payment && (
        <section className="mt-3 rounded-[28px] bg-white p-4 shadow-[0_10px_30px_-26px_rgba(8,23,15,0.5)]">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ink/40">Deposit cNGN</p>
            <Status status={payment.status} />
          </div>
          <p className="mt-2 text-[22px] font-semibold tracking-[-0.03em]">
            {cngn(payment.source?.amount ?? quote?.source.amount ?? "0")} cNGN
          </p>
          <p className="mt-1 text-[11px] text-ink/45">
            sends ₦{ngn(payment.destination_amount?.amount ?? quote?.destination.amount ?? "0")} to the bank
          </p>

          {deposit?.address ? (
            <div className="mt-3 rounded-2xl bg-ink/[0.03] p-3">
              <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-ink/35">
                {deposit.network ?? "celo"} deposit address
              </p>
              <p className="mt-1 break-all font-mono text-[11px] text-ink/70">{deposit.address}</p>
              <button
                type="button"
                onClick={copyAddress}
                className="mt-2 rounded-full bg-white px-3 py-1.5 text-[10px] font-semibold text-ink/60 ring-1 ring-black/[0.04]"
              >
                {copied ? "Copied" : "Copy address"}
              </button>
            </div>
          ) : (
            <p className="mt-3 rounded-2xl bg-ink/[0.03] p-3 text-[11px] text-ink/45">
              Waiting for the provider&apos;s deposit address.
            </p>
          )}

          <p className="mt-2 text-[10px] leading-relaxed text-ink/40">
            Send exactly this amount of cNGN on Celo. Keep this page open; the status refreshes every 12 seconds.
          </p>
          <button
            type="button"
            onClick={checkPayment}
            disabled={working !== ""}
            className="focus-ring mt-3 w-full rounded-full bg-ink/[0.05] px-4 py-2.5 text-[11px] font-semibold text-ink/60 disabled:opacity-50"
          >
            {working === "poll" ? "Checking…" : "Check status now"}
          </button>
          {payment.failure_reason && (
            <p className="mt-2 rounded-2xl bg-[#FBEEDB] px-3 py-2 text-[10px] leading-relaxed text-[#7A4E12]">
              {payment.failure_reason}
            </p>
          )}
        </section>
      )}

      <section className="mt-3 rounded-[28px] bg-mint/60 p-4">
        <h2 className="text-[12px] font-semibold text-[#1F6B4A]">Small balances</h2>
        <p className="mt-1 text-[10px] leading-relaxed text-[#1F6B4A]/75">
          The embedded payout starts at 1,000 cNGN. Bright&apos;s 30 cNGN is below it, so his live path stays Textile&apos;s
          hosted Withdraw.
        </p>
        <a
          href="https://app.textilecredit.com/s/sell?chainId=42220"
          target="_blank"
          rel="noreferrer"
          className="mt-2 inline-flex items-center gap-1 rounded-full bg-white px-3.5 py-2 text-[10px] font-semibold text-[#1F6B4A]"
        >
          Textile Withdraw <ArrowUpRight className="h-3 w-3" />
        </a>
      </section>

      <Link
        href="/payday"
        className="focus-ring mt-3 flex items-center justify-between gap-3 rounded-[24px] bg-white p-4 shadow-[0_10px_30px_-26px_rgba(8,23,15,0.5)]"
      >
        <div>
          <p className="text-[13px] font-semibold">Vessel payday</p>
          <p className="mt-0.5 text-[11px] text-ink/45">Move the contractor&apos;s cNGN out of the Vessel first.</p>
        </div>
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-forest text-lime">
          <ChevronRight className="!h-4 !w-4" />
        </span>
      </Link>

      <p className="mt-4 px-2 text-center text-[10px] leading-relaxed text-ink/30">
        Onstacks and its licensed provider handle the Naira payout. Vessel never holds the bank details.
      </p>
    </AppShell>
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
