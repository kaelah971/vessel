"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, ChevronDown } from "./icons";

type ViewKey = "total" | "income";
type View = { value: string; caption: string };

function splitAmount(value: string) {
  const [whole, cents = "00"] = value.split(".");
  return { whole, cents: cents.padEnd(2, "0").slice(0, 2) };
}

export default function BalanceCard({
  total,
  income,
  actions,
  viewHref = "/app/activity",
}: {
  total: View;
  income: View;
  actions: React.ReactNode;
  viewHref?: string;
}) {
  const [view, setView] = useState<ViewKey>("total");
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) setOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const options: Array<{ key: ViewKey; label: string; view: View }> = [
    { key: "total", label: "Total", view: total },
    { key: "income", label: "Income", view: income },
  ];
  const active = view === "total" ? total : income;
  const { whole, cents } = splitAmount(active.value);

  return (
    <section className="relative animate-rise pt-8">
      {/* The card behind: just enough of it peeks out to read as a stack. */}
      <div
        aria-hidden
        className="absolute inset-x-5 top-0 flex h-28 items-start justify-between rounded-t-[30px] bg-[#D5EDDA] px-5 pt-3 text-[#1D4E38]"
      >
        <span className="text-[9px] font-semibold uppercase tracking-[0.18em] text-[#1D4E38]/55">
          Vessel
        </span>
        <span className="rounded-full bg-white/60 px-2 py-0.5 text-[8px] font-semibold uppercase tracking-[0.12em] text-[#1D4E38]/65">
          Celo
        </span>
      </div>

      <div className="relative rounded-[30px] bg-[linear-gradient(150deg,#2E7A57_0%,#134B35_48%,#06291D_100%)] px-5 pb-5 pt-4 text-white shadow-card">
        <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden rounded-[30px]">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_16%_0%,rgba(201,248,106,0.20),transparent_48%)]" />
          <svg
            viewBox="0 0 400 300"
            preserveAspectRatio="none"
            fill="none"
            className="absolute inset-0 h-full w-full"
          >
            <g stroke="white" strokeOpacity="0.12" strokeWidth="1">
              <circle cx="338" cy="232" r="52" />
              <circle cx="338" cy="232" r="98" />
              <circle cx="338" cy="232" r="144" />
              <circle cx="338" cy="232" r="190" />
            </g>
          </svg>
        </div>

        <div className="relative flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-lime text-[17px] font-semibold leading-none text-forest">
              ₦
            </span>
            <div>
              <p className="text-[15px] font-semibold leading-none tracking-[-0.02em]">cNGN</p>
              <p className="mt-1 text-[10px] text-white/50">Celo Naira</p>
            </div>
          </div>
          <Link
            href={viewHref}
            className="focus-ring flex items-center gap-1 rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-semibold text-white/80 ring-1 ring-inset ring-white/10 transition hover:bg-white/15"
          >
            View <ArrowUpRight className="h-3 w-3 opacity-60" />
          </Link>
        </div>

        <div className="relative mt-7 flex items-center justify-between">
          <p className="text-[11px] font-medium text-white/55">Balance</p>
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-haspopup="menu"
              aria-expanded={open}
              className="focus-ring flex items-center gap-1 rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-semibold text-white/85 ring-1 ring-inset ring-white/15 transition hover:bg-white/15"
            >
              {view === "total" ? "Total" : "Income"}
              <ChevronDown className={`h-3.5 w-3.5 transition ${open ? "rotate-180" : ""}`} />
            </button>

            {open && (
              <div
                role="menu"
                aria-label="Balance view"
                className="animate-fade absolute right-0 top-full z-30 mt-2 w-56 rounded-2xl bg-white p-1.5 text-ink shadow-[0_24px_50px_-18px_rgba(8,23,15,0.45)] ring-1 ring-black/[0.06]"
              >
                {options.map((option) => (
                  <button
                    key={option.key}
                    type="button"
                    role="menuitemradio"
                    aria-checked={view === option.key}
                    onClick={() => {
                      setView(option.key);
                      setOpen(false);
                    }}
                    className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left text-[11px] font-semibold transition ${
                      view === option.key
                        ? "bg-mint text-[#1F6B4A]"
                        : "text-ink/65 hover:bg-ink/[0.04]"
                    }`}
                  >
                    <span>{option.label}</span>
                    <span className="tabular text-[10px] font-medium opacity-65">
                      {option.view.value} cNGN
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div key={view} className="relative animate-rise">
          <div className="mt-1.5 flex items-baseline gap-1">
            <span className="tabular text-[54px] font-semibold leading-[0.92] tracking-[-0.055em]">
              {whole}
            </span>
            <span className="tabular mt-1 text-[22px] font-medium text-white/35">.{cents}</span>
            <span className="ml-1 text-[12px] font-semibold text-white/45">cNGN</span>
          </div>
          <div className="mt-2 flex items-center justify-between gap-3 text-[11px] text-white/45">
            <span className="truncate">{active.caption}</span>
            <span className="flex shrink-0 items-center gap-1.5">
              <span className="h-1 w-1 rounded-full bg-lime/80" />
              Mainnet
            </span>
          </div>
        </div>
      </div>

      <div className="relative mt-3 flex gap-2">{actions}</div>
    </section>
  );
}

export function CardAction({
  children,
  variant = "primary",
  onClick,
  href,
}: {
  children: React.ReactNode;
  variant?: "primary" | "ghost";
  onClick?: () => void;
  href?: string;
}) {
  const cls =
    variant === "primary"
      ? "bg-forest text-lime"
      : "bg-white text-ink/70 ring-1 ring-inset ring-black/[0.06]";
  const inner = (
    <span
      className={`flex w-full items-center justify-center gap-1.5 rounded-full px-4 py-3 text-[12px] font-semibold transition ${cls}`}
    >
      {children}
      <ArrowUpRight className="h-3.5 w-3.5 opacity-60" />
    </span>
  );
  if (href) {
    return (
      <Link href={href} className="focus-ring flex-1 rounded-full">
        {inner}
      </Link>
    );
  }
  return (
    <button type="button" onClick={onClick} className="focus-ring flex-1 rounded-full">
      {inner}
    </button>
  );
}
