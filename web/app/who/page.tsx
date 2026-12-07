"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Avatar } from "@/components/avatar";
import { ChevronLeft, ChevronRight, PlusIcon } from "@/components/icons";
import { Persona, PersonaId, demoPersonas, personasFor, writePersonaId } from "@/lib/personas";
import {
  DEMO_WORKSPACE,
  Workspace,
  getActiveWorkspace,
  readWorkspaces,
  shortAddress,
  writeActiveWorkspaceId,
} from "@/lib/workspaces";

export default function WhoPage() {
  const router = useRouter();
  const [workspace, setWorkspace] = useState<Workspace>(DEMO_WORKSPACE);
  const [workspaces, setWorkspaces] = useState<Workspace[]>([DEMO_WORKSPACE]);
  const [personas, setPersonas] = useState<Persona[]>(() => demoPersonas());

  useEffect(() => {
    const all = readWorkspaces();
    const active = getActiveWorkspace();
    setWorkspaces(all);
    setWorkspace(active);
    setPersonas(personasFor(active));
  }, []);

  function switchWorkspace(next: Workspace) {
    writeActiveWorkspaceId(next.id);
    setWorkspace(next);
    setPersonas(personasFor(next));
  }

  function choose(id: PersonaId) {
    writePersonaId(id);
    router.push("/app");
  }

  return (
    <div className="studio min-h-dvh">
      <div className="mx-auto flex min-h-dvh w-full max-w-[460px] flex-col bg-paper pb-28">
        <div className="flex items-center justify-between px-5 pt-5">
          <Link
            href="/"
            className="focus-ring flex h-11 w-11 items-center justify-center rounded-full bg-white/80 text-ink/70 shadow-sm"
            aria-label="Back"
          >
            <ChevronLeft className="h-5 w-5" />
          </Link>
          <span className="rounded-full border border-ink/10 bg-white/60 px-3 py-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-ink/45">
            {workspace.demo ? "demo workspace" : "preview workspace"}
          </span>
        </div>

        <div className="px-5 pt-6">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-ink/40">
            {workspace.demo ? "Vessel Studio" : workspace.name}
          </p>
          <h1 className="mt-2 text-[34px] font-semibold leading-[1.02] tracking-[-0.045em]">
            Who do you want
            <br />
            to be?
          </h1>
          <p className="mt-3 max-w-xs text-[13px] leading-relaxed text-ink/50">
            {workspace.demo
              ? "Four seats, one Vessel. Each seat sees a different side of the same money."
              : `${workspace.name} is ready. Pick a seat to step into the preview.`}
          </p>
        </div>

        <div className="no-scrollbar mt-5 flex gap-2 overflow-x-auto px-4 pb-1">
          {workspaces.map((ws) => {
            const active = ws.id === workspace.id;
            return (
              <button
                key={ws.id}
                type="button"
                onClick={() => switchWorkspace(ws)}
                className={`focus-ring flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-[11px] font-semibold transition ${
                  active
                    ? "bg-forest text-lime"
                    : "bg-white/80 text-ink/60 ring-1 ring-black/[0.05] hover:text-ink"
                }`}
              >
                {ws.name}
                <span
                  className={`text-[8px] font-semibold uppercase tracking-[0.12em] ${
                    active ? "text-lime/60" : "text-ink/30"
                  }`}
                >
                  {ws.demo ? "demo" : "preview"}
                </span>
              </button>
            );
          })}
          <Link
            href="/create"
            className="focus-ring flex shrink-0 items-center gap-1 rounded-full bg-white/80 px-3.5 py-2 text-[11px] font-semibold text-ink/60 ring-1 ring-black/[0.05] transition hover:text-ink"
          >
            <PlusIcon className="!h-3.5 !w-3.5" /> New
          </Link>
        </div>

        <div className="mt-4 flex flex-col gap-2.5 px-4">
          {personas.map((persona, index) => (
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

        <Link
          href="/create"
          className="focus-ring mx-4 mt-3 flex items-center justify-between gap-3 rounded-[24px] border border-dashed border-ink/15 px-4 py-3.5 transition hover:border-ink/30 hover:bg-white/50"
        >
          <div>
            <p className="text-[13px] font-semibold tracking-[-0.01em]">Create a workspace</p>
            <p className="mt-0.5 text-[11px] text-ink/45">
              The owner adds the team. Every seat picks itself.
            </p>
          </div>
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-forest text-lime">
            <PlusIcon className="!h-4 !w-4" />
          </span>
        </Link>

        <div className="mt-auto px-6 pt-8 text-center">
          {workspace.demo ? (
            <p className="text-[10px] font-medium text-ink/35">
              Tobi spends · Amara approves · Kofi runs payday · Ines gets paid
            </p>
          ) : (
            <p className="text-[10px] font-medium text-ink/35">
              {workspace.name} · {workspace.seats.length} seats
              {workspace.ownerAddress ? ` · ${shortAddress(workspace.ownerAddress)}` : ""}
            </p>
          )}
          <p className="mt-1 text-[9px] uppercase tracking-[0.18em] text-ink/25">
            {workspace.demo ? "celo mainnet · small real amounts" : "preview · no funds move"}
          </p>
        </div>
      </div>
    </div>
  );
}
