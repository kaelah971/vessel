export type PersonaId = "sam" | "ava" | "jordan" | "mateo";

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

export const PERSONAS: Persona[] = [
  {
    id: "sam",
    name: "Sam Okafor",
    role: "Designer",
    blurb: "Spend from the team's budget, inside the card.",
    initials: "SO",
    tint: "bg-lav",
    ink: "text-[#3B2E63]",
    center: { label: "Spend", action: "spend" },
    homeTitle: "Designer",
  },
  {
    id: "ava",
    name: "Ava Chen",
    role: "Design lead",
    blurb: "Approve requests and set the team's rules.",
    initials: "AC",
    tint: "bg-mint",
    ink: "text-[#20513A]",
    center: { label: "Review", href: `/approve/${PENDING_REQUEST}` },
    homeTitle: "Owner",
  },
  {
    id: "jordan",
    name: "Jordan Lee",
    role: "Finance",
    blurb: "Fund the pot and run payday.",
    initials: "JL",
    tint: "bg-butter",
    ink: "text-[#5C521C]",
    center: { label: "Payday", href: "/payday" },
    homeTitle: "Finance",
  },
  {
    id: "mateo",
    name: "Mateo Ruiz",
    role: "Contractor",
    blurb: "Send an invoice and get paid in seconds.",
    initials: "MR",
    tint: "bg-[#CFE2F9]",
    ink: "text-[#1F3E5F]",
    center: { label: "Get paid", href: "/payday" },
    homeTitle: "Contractor",
  },
];

const KEY = "vessel.persona";

export function isPersonaId(value: unknown): value is PersonaId {
  return value === "sam" || value === "ava" || value === "jordan" || value === "mateo";
}

export function getPersona(id: PersonaId): Persona {
  return PERSONAS.find((p) => p.id === id) ?? PERSONAS[0];
}

export function readPersonaId(): PersonaId | null {
  if (typeof window === "undefined") return null;
  const stored = window.localStorage.getItem(KEY);
  return isPersonaId(stored) ? stored : null;
}

export function writePersonaId(id: PersonaId) {
  window.localStorage.setItem(KEY, id);
}
