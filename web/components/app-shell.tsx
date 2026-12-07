"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getPersona, Persona, readPersonaId } from "@/lib/personas";
import { Workspace, getActiveWorkspace } from "@/lib/workspaces";
import { Avatar } from "./avatar";
import BottomNav from "./bottom-nav";
import { ChevronLeft, HelpIcon } from "./icons";

export default function AppShell({
  title,
  children,
  backHref,
  kicker,
}: {
  title?: string;
  children: React.ReactNode;
  backHref?: string;
  kicker?: string;
}) {
  const router = useRouter();
  const [persona, setPersona] = useState<Persona | null>(null);
  const [workspace, setWorkspace] = useState<Workspace | null>(null);

  useEffect(() => {
    const id = readPersonaId();
    if (!id) {
      router.replace("/who");
      return;
    }
    setWorkspace(getActiveWorkspace());
    setPersona(getPersona(id));
  }, [router]);

  return (
    <div className="studio min-h-dvh">
      <div className="mx-auto flex min-h-dvh w-full max-w-[460px] flex-col bg-paper shadow-[0_0_90px_-34px_rgba(8,23,15,0.45)]">
        <div className="flex items-center justify-between gap-3 bg-[#E7EDE7] px-5 py-2 text-[10px] font-semibold text-ink/55">
          <span className="truncate">
            {workspace && !workspace.demo
              ? `${workspace.name} · ${workspace.onchain ? "onchain workspace" : "preview workspace"} · Celo`
              : "Demo workspace · Vessel Studio · Celo mainnet"}
          </span>
          <Link href="/who" className="shrink-0 text-ink underline decoration-ink/25 underline-offset-2">
            Your workspace
          </Link>
        </div>

        <header className="flex items-center gap-3 px-5 pb-2 pt-5">
          {backHref ? (
            <Link
              href={backHref}
              aria-label="Back"
              className="focus-ring flex h-11 w-11 items-center justify-center rounded-full bg-white/80 text-ink/70 shadow-sm"
            >
              <ChevronLeft className="h-5 w-5" />
            </Link>
          ) : persona ? (
            <Avatar persona={persona} />
          ) : (
            <div className="h-11 w-11 animate-pulse rounded-full bg-ink/5" />
          )}

          <div className="min-w-0 flex-1">
            <p className="truncate text-[10px] font-semibold uppercase tracking-[0.18em] text-ink/40">
              {kicker ?? (persona ? persona.name : "Vessel Studio")}
            </p>
            <h1 className="truncate text-[24px] font-semibold leading-tight tracking-[-0.035em]">
              {title ?? persona?.homeTitle ?? ""}
            </h1>
          </div>

          <Link
            href="/app/rules"
            aria-label="Rules and help"
            className="focus-ring flex h-10 w-10 items-center justify-center rounded-full bg-white/80 text-ink/60 shadow-sm"
          >
            <HelpIcon className="h-5 w-5" />
          </Link>
        </header>

        <main className="flex-1 px-4 pb-32 pt-2">{children}</main>

        {persona && (
          <>
            <div
              aria-hidden
              className="pointer-events-none fixed bottom-0 left-1/2 z-30 h-28 w-full max-w-[460px] -translate-x-1/2 bg-gradient-to-t from-paper via-paper/85 to-transparent"
            />
            <BottomNav persona={persona} />
          </>
        )}
      </div>
    </div>
  );
}
