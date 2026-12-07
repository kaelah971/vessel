import AppShell from "@/components/app-shell";
import PaydayButton from "@/components/payday-button";
import { ArrowDownLeft } from "@/components/icons";
import { getPayday } from "@/lib/chain";

export const dynamic = "force-dynamic";

export default async function PaydayPage() {
  const p = await getPayday();
  const left = Math.max(0, Number(p.cap) - Number(p.spent));

  return (
    <AppShell title="Payday" backHref="/app" kicker="Vessel Studio">
      <section className="rounded-[30px] bg-[#101512] p-5 text-white">
        <div className="flex items-center justify-between">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/40">Friday</p>
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-lime">
            <ArrowDownLeft className="h-4 w-4" />
          </span>
        </div>
        <p className="mt-2 text-[30px] font-semibold leading-none tracking-[-0.045em]">
          {clean(p.amount)}
          <span className="ml-1 text-[12px] font-medium text-white/40">cNGN</span>
        </p>
        <p className="mt-2 text-[12px] text-white/50">to Ines Duarte · Copywriter</p>
        <p className="mt-1 font-mono text-[10px] text-white/25">{p.payee}</p>
        <PaydayButton />
      </section>

      <section className="mt-3 grid grid-cols-3 gap-2">
        {[
          ["Cap", p.cap],
          ["Paid", p.spent],
          ["Left", String(left)],
        ].map(([label, value]) => (
          <div key={label} className="rounded-[22px] bg-white p-3.5">
            <p className="text-[10px] text-ink/40">{label}</p>
            <p className="tabular mt-1 text-[18px] font-semibold tracking-[-0.03em]">{value}</p>
          </div>
        ))}
      </section>

      <section className="mt-3 rounded-[30px] bg-white p-5 shadow-[0_14px_40px_-30px_rgba(8,23,15,0.55)]">
        <div className="flex items-baseline justify-between">
          <h2 className="text-[15px] font-semibold tracking-[-0.02em]">Receipts</h2>
          <span className="text-[10px] text-ink/35">same agent as the card</span>
        </div>
        <div className="mt-2">
          {p.receipts.length === 0 ? (
            <p className="py-3 text-[12px] text-ink/40">No payday has run yet.</p>
          ) : (
            p.receipts.map((a: any, i: number) => (
              <a
                key={a.id}
                href={`https://celoscan.io/tx/${a.txHash}`}
                target="_blank"
                className={`block py-3 ${i === p.receipts.length - 1 ? "" : "border-b border-line"}`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[13px] font-semibold">Copywriter payday</p>
                    <p className="text-[11px] text-ink/40">to Ines Duarte · {a.actor}</p>
                  </div>
                  <p className="tabular text-[13px] font-semibold">{clean(a.amount)} cNGN</p>
                </div>
                <p className="mt-1 truncate font-mono text-[9px] text-ink/30">{a.txHash}</p>
              </a>
            ))
          )}
        </div>
      </section>

      <p className="mt-4 px-2 text-center text-[10px] text-ink/30">
        Payday spends from the same Vessel. The contractor is outside the team.
      </p>
    </AppShell>
  );
}

function clean(value: string | number) {
  const n = Number(value);
  if (!Number.isFinite(n)) return String(value);
  return Number.isInteger(n) ? String(n) : n.toFixed(2);
}
