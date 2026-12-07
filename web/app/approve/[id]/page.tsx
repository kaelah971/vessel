import { notFound } from "next/navigation";
import AppShell from "@/components/app-shell";
import ApproveButton from "@/components/approve-button";
import { CheckIcon, ClockIcon } from "@/components/icons";
import { getRequest } from "@/lib/chain";

export const dynamic = "force-dynamic";

export default async function ApprovePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const req = await getRequest(id);
  if (!req) notFound();

  return (
    <AppShell title="Approval" backHref="/app" kicker="Vessel Studio">
      <section className="rounded-[30px] bg-[#FBEEDB] p-5">
        <div className="flex items-center justify-between">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#9A6118]/70">Waiting on you</p>
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/60 text-[#9A6118]">
            <ClockIcon className="h-4 w-4" />
          </span>
        </div>
        <p className="mt-2 text-[34px] font-semibold leading-none tracking-[-0.045em] text-[#6F450E]">
          {req.amount}
          <span className="ml-1 text-[12px] font-medium text-[#9A6118]/70">cNGN</span>
        </p>
        <p className="mt-2 text-[13px] font-semibold text-[#7A4C10]">Refused onchain · {req.reason}</p>
        <p className="mt-1 text-[11px] leading-relaxed text-[#7A4C10]/70">
          {req.amount} cNGN is over Tobi&apos;s {req.remaining} cNGN remaining. Nothing moved. Approving
          lets the agent retry once.
        </p>
      </section>

      <section className="mt-3 rounded-[30px] bg-white p-5 shadow-[0_14px_40px_-30px_rgba(8,23,15,0.55)]">
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ink/40">Request</p>
        <div className="mt-2 space-y-2 text-[11px]">
          <Row k="Who" v={`Tobi · ${short(req.member)}`} />
          <Row k="To" v={`Domain & tools · ${short(req.to)}`} />
          <Row k="Memo" v={req.memo} />
          <Row k="Status" v={req.executed ? "paid" : req.approved ? "approved · waiting for agent" : "waiting for owner"} />
        </div>
        <p className="mt-3 truncate font-mono text-[9px] text-ink/25">{req.id}</p>

        {!req.executed && <ApproveButton id={req.id} />}
      </section>

      {req.executed && (
        <section className="mt-3 flex items-start gap-3 rounded-[26px] bg-mint p-4 text-[#1F6B4A]">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/60">
            <CheckIcon className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <p className="text-[13px] font-semibold">Paid once.</p>
            <p className="text-[11px] opacity-70">The retry is the only payment. The ledger names Amara.</p>
            {req.payoutHash && (
              <a href={`https://celoscan.io/tx/${req.payoutHash}`} target="_blank" className="mt-1 block truncate font-mono text-[9px] underline underline-offset-2">
                {req.payoutHash}
              </a>
            )}
          </div>
        </section>
      )}

      <section className="mt-3 rounded-[30px] bg-white p-5 shadow-[0_14px_40px_-30px_rgba(8,23,15,0.55)]">
        <h2 className="text-[15px] font-semibold tracking-[-0.02em]">Request trail</h2>
        <div className="mt-2">
          {req.activity.length === 0 ? (
            <p className="py-3 text-[12px] text-ink/40">No events yet.</p>
          ) : (
            req.activity.map((a: any, i: number) => (
              <a
                key={a.id}
                href={`https://celoscan.io/tx/${a.txHash}`}
                target="_blank"
                className={`block py-3 ${i === req.activity.length - 1 ? "" : "border-b border-line"}`}
              >
                <p className="text-[13px] font-semibold">{a.title}</p>
                <p className="text-[11px] text-ink/40">{a.actor}</p>
                <p className="mt-1 truncate font-mono text-[9px] text-ink/25">{a.txHash}</p>
              </a>
            ))
          )}
        </div>
      </section>
    </AppShell>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-ink/40">{k}</span>
      <span className="truncate font-medium text-ink/75">{v}</span>
    </div>
  );
}

function short(value: string) {
  return value.length > 16 ? `${value.slice(0, 6)}…${value.slice(-4)}` : value;
}
