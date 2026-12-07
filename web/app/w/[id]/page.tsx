import Link from "next/link";
import { notFound } from "next/navigation";
import { getAddress } from "viem";
import BalanceCard, { CardAction } from "@/components/balance-card";
import { ChevronRight, ShieldIcon } from "@/components/icons";
import { getState } from "@/lib/chain";
import { readFactoryWorkspace } from "@/lib/factory";

export const dynamic = "force-dynamic";

export default async function SharedWorkspacePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const record = await readFactoryWorkspace(id);
  if (!record) notFound();

  let state: Awaited<ReturnType<typeof getState>> | null = null;
  try {
    state = await getState(getAddress(record.vault));
  } catch {
    state = null;
  }

  const activity = state?.activity ?? [];
  const income = activity
    .filter((item) => item.kind === "funding")
    .reduce((sum, item) => sum + Number(item.amount ?? 0), 0);
  const contractor = record.seats.find((seat) => seat.id === 3)?.name ?? "the contractor";
  const vendorLabel =
    state?.vendor?.toLowerCase() === "0x46e907cf4695797f3e41300aa9505f797d5ce962"
      ? "Domain & tools"
      : "Allowlisted vendor";

  return (
    <div className="studio min-h-dvh">
      <main className="mx-auto w-full max-w-[560px] bg-paper px-5 pb-16 pt-5 shadow-[0_0_90px_-34px_rgba(8,23,15,0.45)]">
        <div className="flex items-center justify-between">
          <Link href="/" className="text-[15px] font-semibold tracking-[-0.02em]">
            Vessel
          </Link>
          <span className="rounded-full border border-ink/10 bg-white/60 px-3 py-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-ink/45">
            read-only workspace
          </span>
        </div>

        <div className="pt-8">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-ink/40">Shared workspace</p>
          <h1 className="mt-2 text-[38px] font-semibold leading-[1.02] tracking-[-0.045em]">{record.name}</h1>
          <p className="mt-3 max-w-sm text-[13px] leading-relaxed text-ink/50">
            One Vessel, one team, one set of rules. This page reads the workspace directly from Celo and
            sends no transactions.
          </p>
        </div>

        <div className="mt-6">
          <BalanceCard
            total={{
              value: state ? Number(state.balance).toFixed(2) : "0.00",
              caption: state ? "Team balance · live on Celo" : "Reading the Vessel…",
            }}
            income={{ value: income.toFixed(2), caption: "Funded into the Vessel" }}
            viewHref={`https://celoscan.io/address/${record.vault}`}
            actions={
              <>
                <CardAction href="/judge">Open demo</CardAction>
                <CardAction href="/create" variant="ghost">
                  Create
                </CardAction>
                <CardAction href={`https://celoscan.io/address/${record.vault}`} variant="ghost">
                  CeloScan
                </CardAction>
              </>
            }
          />
        </div>

        <div className="mt-2 flex items-center justify-between gap-3 px-1">
          <p className="break-all font-mono text-[9px] text-ink/30">{record.vault}</p>
          <a
            href={`https://celoscan.io/address/${record.vault}`}
            target="_blank"
            rel="noreferrer"
            className="shrink-0 text-[10px] font-semibold uppercase tracking-[0.12em] text-ink/40"
          >
            CeloScan
          </a>
        </div>

        <section className="mt-3 grid grid-cols-3 gap-2">
          {[
            ["Seats", String(record.seats.length)],
            ["Card cap", state?.card.cap ?? "—"],
            ["Payday cap", state?.payday.cap ?? "—"],
          ].map(([label, value]) => (
            <div key={label} className="rounded-[22px] bg-white p-3.5">
              <p className="text-[10px] text-ink/40">{label}</p>
              <p className="mt-1 truncate text-[15px] font-semibold tracking-[-0.02em]">{value}</p>
            </div>
          ))}
        </section>

        <section className="mt-3 rounded-[28px] bg-white p-4 shadow-[0_10px_30px_-26px_rgba(8,23,15,0.5)]">
          <div className="flex items-baseline justify-between">
            <h2 className="text-[15px] font-semibold tracking-[-0.02em]">Team</h2>
            <span className="text-[10px] uppercase tracking-[0.14em] text-ink/35">onchain seats</span>
          </div>
          <div className="mt-1">
            {record.seats.map((seat, index) => (
              <div key={seat.id} className={`flex items-center gap-3 py-2.5 ${index ? "border-t border-line" : ""}`}>
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-mint text-[11px] font-semibold text-[#1F6B4A]">
                  {initials(seat.name)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-semibold">{seat.name}</p>
                  <p className="text-[10px] text-ink/40">{seat.role}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-3 rounded-[28px] bg-white p-4 shadow-[0_10px_30px_-26px_rgba(8,23,15,0.5)]">
          <div className="flex items-baseline justify-between">
            <h2 className="text-[15px] font-semibold tracking-[-0.02em]">Policy</h2>
            <span className="text-[10px] uppercase tracking-[0.14em] text-ink/35">enforced onchain</span>
          </div>
          {state ? (
            <>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <div className="rounded-2xl bg-ink/[0.03] p-3">
                  <p className="text-[10px] text-ink/40">Card remaining</p>
                  <p className="tabular mt-1 text-[18px] font-semibold">{state.card.remaining}</p>
                </div>
                <div className="rounded-2xl bg-ink/[0.03] p-3">
                  <p className="text-[10px] text-ink/40">Card spent</p>
                  <p className="tabular mt-1 text-[18px] font-semibold">{state.card.spent}</p>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between rounded-2xl bg-mint/60 px-3 py-2.5">
                <div>
                  <p className="text-[11px] font-semibold text-[#20513A]">{vendorLabel}</p>
                  <p className="text-[10px] text-[#20513A]/60">the only vendor this card can pay</p>
                </div>
                <span className="rounded-full bg-white/70 px-2 py-1 text-[9px] font-semibold text-[#20513A]">
                  {state.card.allowed ? "allowlisted" : "not allowed"}
                </span>
              </div>
              <div className="mt-2 flex items-center justify-between rounded-2xl bg-ink/[0.03] px-3 py-2.5">
                <div>
                  <p className="text-[11px] font-semibold">Payday</p>
                  <p className="text-[10px] text-ink/40">
                    cap {state.payday.cap} · paid {state.payday.spent} · to {contractor}
                  </p>
                </div>
                <span className="rounded-full bg-white px-2 py-1 text-[9px] font-semibold text-ink/55">
                  {state.payday.payeeAllowed ? "payee allowed" : "no payee"}
                </span>
              </div>
            </>
          ) : (
            <p className="py-3 text-[12px] text-ink/40">Live policy state is unavailable right now.</p>
          )}
        </section>

        <section className="mt-3 rounded-[28px] bg-white p-4 shadow-[0_10px_30px_-26px_rgba(8,23,15,0.5)]">
          <div className="flex items-baseline justify-between">
            <h2 className="text-[15px] font-semibold tracking-[-0.02em]">Activity</h2>
            <a
              href={`https://celoscan.io/address/${record.vault}`}
              target="_blank"
              rel="noreferrer"
              className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink/40"
            >
              CeloScan
            </a>
          </div>
          <div className="mt-1">
            {activity.length === 0 ? (
              <p className="py-3 text-[12px] text-ink/40">No Vessel activity yet.</p>
            ) : (
              activity.slice(0, 6).map((a, index) => (
                <a
                  key={a.id}
                  href={`https://celoscan.io/tx/${a.txHash}`}
                  target="_blank"
                  rel="noreferrer"
                  className={`flex items-center justify-between gap-3 py-2.5 ${
                    index ? "border-t border-line" : ""
                  }`}
                >
                  <div className="min-w-0">
                    <p className="truncate text-[12px] font-semibold">{a.title}</p>
                    <p className="truncate text-[10px] text-ink/40">{a.detail || a.actor}</p>
                  </div>
                  <p className="shrink-0 text-[12px] font-semibold">
                    {a.amount ? `${a.amount} cNGN` : ""}
                  </p>
                </a>
              ))
            )}
          </div>
        </section>

        <div className="mt-4 flex items-start gap-2.5 rounded-[22px] bg-mint/70 p-4 text-[11px] leading-relaxed text-[#1F6B4A]">
          <ShieldIcon className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            Read-only. This page connects no wallet and sends no transaction. The owner and the agent are
            the only addresses that can move money from this Vessel.
          </p>
        </div>

        <Link
          href="/create"
          className="focus-ring mt-4 flex items-center justify-between gap-3 rounded-[24px] bg-forest px-4 py-3.5 text-lime"
        >
          <div>
            <p className="text-[13px] font-semibold">Create your own workspace</p>
            <p className="mt-0.5 text-[11px] text-lime/55">A Vessel owned by your wallet, deployed on Celo.</p>
          </div>
          <ChevronRight className="h-4 w-4 shrink-0" />
        </Link>

        <p className="mt-4 text-center text-[10px] text-ink/30">
          Vessel · shared workspace · Celo
        </p>
      </main>
    </div>
  );
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
