import Link from "next/link";
import { ArrowUpRight, CardIcon, CheckIcon, ChevronDown, TrendIcon } from "@/components/icons";

export default function Landing() {
  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden bg-forest text-white">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(900px_520px_at_78%_-10%,rgba(201,248,106,0.20),transparent_60%),radial-gradient(700px_400px_at_10%_110%,rgba(201,248,106,0.10),transparent_60%)]"
      />

      <div className="relative mx-auto flex w-full max-w-6xl flex-1 flex-col px-6 pb-10 pt-6 sm:px-10">
        <header className="flex items-center justify-between">
          <Link href="/" className="focus-ring flex items-center gap-2.5 rounded-full">
            <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-lime text-forest">
              <span className="h-3 w-3 rounded-[3px] bg-forest" />
            </span>
            <span className="text-[17px] font-semibold tracking-[-0.02em]">Vessel</span>
            <span className="ml-1 rounded-full border border-white/15 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.16em] text-white/55">
              demo
            </span>
          </Link>

          <div className="flex items-center gap-4">
            <span className="hidden items-center gap-1.5 text-[11px] text-white/45 sm:flex">
              <span className="h-1.5 w-1.5 rounded-full bg-lime" /> live on Celo
            </span>
            <Link
              href="/judge"
              className="focus-ring hidden text-[12px] font-semibold text-white/60 transition hover:text-white sm:inline-flex"
            >
              For judges
            </Link>
            <Link
              href="/create"
              className="focus-ring hidden rounded-full border border-white/15 px-4 py-2 text-[12px] font-semibold text-white/70 transition hover:border-white/30 hover:text-white sm:inline-flex"
            >
              Create workspace
            </Link>
            <Link
              href="/who"
              className="focus-ring rounded-full bg-lime px-4 py-2 text-[12px] font-semibold text-forest transition hover:bg-[#d7ff85]"
            >
              Enter demo
            </Link>
          </div>
        </header>

        <main className="grid flex-1 items-center gap-12 py-12 md:grid-cols-[1.05fr_0.95fr] md:py-16">
          <section className="max-w-xl">
            <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.24em] text-white/45">
              <span className="h-px w-6 bg-white/25" /> team money, onchain
            </p>

            <h1 className="mt-5 text-[44px] font-semibold leading-[0.98] tracking-[-0.05em] sm:text-[62px]">
              Empower your
              <br />
              team&apos;s <span className="text-lime">money.</span>
            </h1>

            <p className="mt-5 max-w-md text-[15px] leading-relaxed text-white/55">
              One Vessel. One agent. A card for buying, a payday for paying people — inside rules
              the owner sets and the chain enforces.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="/who"
                className="focus-ring group flex items-center gap-2 rounded-full bg-lime px-5 py-3 text-[13px] font-semibold text-forest transition hover:bg-[#d7ff85]"
              >
                Enter demo workspace
                <ArrowUpRight className="h-4 w-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
              <Link
                href="/create"
                className="focus-ring rounded-full border border-white/15 px-5 py-3 text-[13px] font-semibold text-white/70 transition hover:border-white/30 hover:text-white"
              >
                Create a workspace
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-white/35">
              <span>Altana session</span>
              <span className="h-1 w-1 rounded-full bg-white/20" />
              <span>Self agent 267</span>
              <span className="h-1 w-1 rounded-full bg-white/20" />
              <span>x402 · AbaPay</span>
              <span className="h-1 w-1 rounded-full bg-white/20" />
              <span>Textile FX</span>
            </div>
          </section>

          <section className="relative mx-auto w-full max-w-[320px] animate-rise md:max-w-none">
            <PhoneMock />
          </section>
        </main>

        <section className="grid gap-4 border-t border-white/10 pt-6 sm:grid-cols-3">
          {[
            ["01", "Card", "A limit and an allowlist. The agent spends inside them, or the chain refuses."],
            ["02", "Approval", "Over the cap, nothing moves. The owner approves, then the agent retries."],
            ["03", "Payday", "The same agent pays people — and every receipt names who authorised it."],
          ].map(([n, title, body]) => (
            <div key={n} className="flex gap-3">
              <span className="mt-0.5 text-[10px] font-semibold tabular text-lime/70">{n}</span>
              <div>
                <p className="text-[12px] font-semibold text-white/80">{title}</p>
                <p className="mt-1 text-[11px] leading-relaxed text-white/40">{body}</p>
              </div>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}

function PhoneMock() {
  return (
    <div className="relative mx-auto w-[292px] rounded-[46px] border-[7px] border-[#050806] bg-[#050806] shadow-[0_50px_90px_-30px_rgba(0,0,0,0.8)]">
      <div className="relative overflow-hidden rounded-[39px] bg-paper pb-6 text-ink">
        <div className="flex items-center justify-between px-5 pb-1 pt-3 text-[9px] font-semibold text-ink/60">
          <span>9:41</span>
          <span className="flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-ink/30" />
            <span className="h-1.5 w-1.5 rounded-full bg-ink/30" />
            <span className="h-2 w-4 rounded-[2px] border border-ink/30" />
          </span>
        </div>

        <div className="px-3.5 pt-2">
          <div className="relative">
            <div
              aria-hidden
              className="absolute inset-x-4 -top-1.5 h-7 rounded-t-[20px] bg-[#D5EDDA]"
            />
            <div className="relative rounded-[24px] bg-[linear-gradient(150deg,#2E7A57_0%,#134B35_48%,#06291D_100%)] p-4 text-white">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1 text-[7px] font-semibold text-white/70">
                  <span className="flex h-3 w-3 items-center justify-center rounded-full bg-lime text-[6px] font-bold text-forest">
                    ₦
                  </span>
                  cNGN
                </span>
                <span className="flex items-center gap-0.5 rounded-full bg-white/10 px-1.5 py-0.5 text-[7px] font-semibold text-white/80">
                  TOTAL
                  <ChevronDown className="h-2 w-2" />
                </span>
              </div>
              <p className="mt-3 text-[30px] font-semibold leading-none tracking-[-0.05em]">
                60<span className="text-white/30">.00</span>
                <span className="ml-1 text-[8px] font-medium text-white/40">cNGN</span>
              </p>
              <p className="mt-1 text-[7px] text-white/40">Team balance · live on Celo</p>
              <div className="mt-3 flex gap-1.5">
                {["Review", "History", "Rules"].map((label, i) => (
                  <span
                    key={label}
                    className={`rounded-full px-2 py-1 text-[7px] font-semibold ${
                      i === 0 ? "bg-white text-ink" : "bg-white/10 text-white/60"
                    }`}
                  >
                    {label}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-2 grid grid-cols-3 gap-1.5">
            {[
              ["60", "Cash", "bg-mint"],
              ["60", "Card left", "bg-mint"],
              ["40", "Spent", "bg-mint"],
            ].map(([value, label, tint]) => (
              <div key={label} className={`rounded-[14px] ${tint} p-2`}>
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-white/70">
                  <span className="h-1.5 w-1.5 rounded-full bg-ink/40" />
                </span>
                <p className="mt-2 text-[13px] font-semibold tracking-[-0.03em]">{value}</p>
                <p className="text-[6px] font-medium text-ink/45">{label}</p>
              </div>
            ))}
          </div>

          <div className="mt-2 rounded-[18px] bg-white p-3">
            <div className="flex items-center justify-between">
              <p className="text-[9px] font-semibold">Activity</p>
              <span className="text-[6px] font-semibold uppercase tracking-[0.16em] text-ink/30">
                live
              </span>
            </div>
            {[
              ["Paid after approval", "Design tool · 90", "check"],
              ["Card payment", "Domain · 20", "card"],
              ["Payday", "Ines · 30", "check"],
            ].map(([title, sub, glyph]) => (
              <div key={title} className="mt-2 flex items-center gap-2 border-t border-line pt-2 first:border-0 first:pt-0">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-mint text-[#1F6B4A]">
                  {glyph === "check" ? <CheckIcon className="h-2.5 w-2.5" /> : <CardIcon className="h-2.5 w-2.5" />}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[7px] font-semibold">{title}</p>
                  <p className="text-[6px] text-ink/40">{sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="absolute bottom-2 left-1/2 flex h-9 w-[76%] -translate-x-1/2 items-center justify-around rounded-full bg-white/95 shadow-[0_10px_20px_-8px_rgba(0,0,0,0.25)]">
          <span className="h-1.5 w-1.5 rounded-full bg-ink/30" />
          <span className="h-1.5 w-1.5 rounded-full bg-ink/20" />
          <span className="flex h-7 w-7 -translate-y-3 items-center justify-center rounded-full bg-forest text-lime ring-4 ring-paper">
            <TrendIcon className="h-3 w-3" />
          </span>
          <span className="h-1.5 w-1.5 rounded-full bg-ink/20" />
          <span className="h-1.5 w-1.5 rounded-full bg-ink/20" />
        </div>
      </div>
    </div>
  );
}
