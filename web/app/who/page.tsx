"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Avatar } from "@/components/avatar";
import { ChevronLeft, ChevronRight } from "@/components/icons";
import { PERSONAS, writePersonaId } from "@/lib/personas";

export default function WhoPage() {
  const router = useRouter();

  function choose(id: (typeof PERSONAS)[number]["id"]) {
    writePersonaId(id);
    router.push("/app");
  }

  return (
    <div className="studio min-h-dvh">
      <div className="mx-auto flex min-h-dvh w-full max-w-[460px] flex-col bg-paper pb-10">
        <div className="flex items-center justify-between px-5 pt-5">
          <Link
            href="/"
            className="focus-ring flex h-11 w-11 items-center justify-center rounded-full bg-white/80 text-ink/70 shadow-sm"
            aria-label="Back"
          >
            <ChevronLeft className="h-5 w-5" />
          </Link>
          <span className="rounded-full border border-ink/10 bg-white/60 px-3 py-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-ink/45">
            demo workspace
          </span>
        </div>

        <div className="px-5 pt-6">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-ink/40">Vessel Studio</p>
          <h1 className="mt-2 text-[34px] font-semibold leading-[1.02] tracking-[-0.045em]">
            Who do you want
            <br />
            to be?
          </h1>
          <p className="mt-3 max-w-xs text-[13px] leading-relaxed text-ink/50">
            Four people, one pot. Each seat sees a different side of the same money.
          </p>
        </div>

        <div className="mt-6 flex flex-col gap-2.5 px-4">
          {PERSONAS.map((persona, index) => (
            <button
              key={persona.id}
              onClick={() => choose(persona.id)}
              className="focus-ring group flex w-full animate-rise items-center gap-3 rounded-[26px] bg-white/85 p-4 text-left shadow-[0_10px_30px_-24px_rgba(8,23,15,0.5)] ring-1 ring-black/[0.04] transition hover:bg-white active:scale-[0.99]"
              style={{ animationDelay: `${index * 55}ms` }}
            >
              <Avatar persona={persona} size={52} />
              <div className="min-w-0 flex-1">
                <p className="text-[16px] font-semibold tracking-[-0.02em]">{persona.name}</p>
                <p className="text-[11px] font-medium text-ink/40">{persona.role}</p>
                <p className="mt-1.5 text-[12px] leading-snug text-ink/55">{persona.blurb}</p>
              </div>
              <ChevronRight className="h-4 w-4 shrink-0 text-ink/25 transition group-hover:translate-x-0.5 group-hover:text-ink/45" />
            </button>
          ))}
        </div>

        <div className="mt-auto px-6 pt-8 text-center">
          <p className="text-[10px] font-medium text-ink/35">
            Sam spends · Ava approves · Jordan runs payday · Mateo gets paid
          </p>
          <p className="mt-1 text-[9px] uppercase tracking-[0.18em] text-ink/25">celo mainnet · small real amounts</p>
        </div>
      </div>
    </div>
  );
}
