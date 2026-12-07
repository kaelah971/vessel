import {
  DEMO_WORKSPACE,
  SEAT_ORDER,
  getActiveWorkspace,
  type SeatId,
  type Workspace,
  type WorkspaceSeat,
} from "./workspaces";

export type PersonaId = SeatId;

export const PENDING_REQUEST = "0x36516fd41f31d690395de6f75de08bffc49079e9ddfbe696adabb345f04dbb70";

export type Persona = {
  id: PersonaId;
  name: string;
  role: string;
  blurb: string;
  initials: string;
  tint: string;
  ink: string;
  /** The floating middle button: what this seat can actually do. */
  center: { label: string; href?: string; action?: "spend" };
  homeTitle: string;
};

const SEAT_META: Record<
  PersonaId,
  {
    blurb: string;
    tint: string;
    ink: string;
    center: { label: string; href?: string; action?: "spend" };
  }
> = {
  ava: {
    blurb: "Approve requests and set the team's rules.",
    tint: "bg-mint",
    ink: "text-[#20513A]",
    center: { label: "Review", href: `/approve/${PENDING_REQUEST}` },
  },
  sam: {
    blurb: "Spend from the team's budget, inside the card.",
    tint: "bg-lav",
    ink: "text-[#3B2E63]",
    center: { label: "Spend", action: "spend" },
  },
  jordan: {
    blurb: "Fund the Vessel and run payday.",
    tint: "bg-butter",
    ink: "text-[#5C521C]",
    center: { label: "Payday", href: "/payday" },
  },
  mateo: {
    blurb: "Send an invoice and get paid in seconds.",
    tint: "bg-[#CFE2F9]",
    ink: "text-[#1F3E5F]",
    center: { label: "Get paid", href: "/payday" },
  },
};

function initialsOf(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function personaFromSeat(seat: WorkspaceSeat, onchain: boolean): Persona {
  const meta = SEAT_META[seat.id];
  return {
    id: seat.id,
    name: seat.name,
    role: seat.role,
    blurb: onchain ? "Seat recorded onchain. The app matches this seat to its wallet." : meta.blurb,
    initials: initialsOf(seat.name),
    tint: meta.tint,
    ink: meta.ink,
    // A workspace deployed by the factory has no per-workspace card or payday
    // policy yet, so the middle button creates another workspace instead of
    // dropping the person into the demo flows.
    center: onchain ? { label: "New workspace", href: "/create" } : meta.center,
    homeTitle: seat.role,
  };
}

export function personasFor(workspace: Workspace): Persona[] {
  const onchain = Boolean(workspace.onchain && workspace.vault);
  return SEAT_ORDER.flatMap((id) => {
    const seat = workspace.seats.find((candidate) => candidate.id === id);
    return seat ? [personaFromSeat(seat, onchain)] : [];
  });
}

export function demoPersonas(): Persona[] {
  return personasFor(DEMO_WORKSPACE);
}

export function getPersona(id: PersonaId): Persona {
  const list = personasFor(getActiveWorkspace());
  return list.find((persona) => persona.id === id) ?? list[0];
}

const KEY = "vessel.persona";

export function isPersonaId(value: unknown): value is PersonaId {
  return value === "sam" || value === "ava" || value === "jordan" || value === "mateo";
}

export function readPersonaId(): PersonaId | null {
  if (typeof window === "undefined") return null;
  const stored = window.localStorage.getItem(KEY);
  return isPersonaId(stored) ? stored : null;
}

export function writePersonaId(id: PersonaId) {
  window.localStorage.setItem(KEY, id);
}
