export type SeatId = "sam" | "ava" | "jordan" | "mateo";

export type WorkspaceSeat = {
  id: SeatId;
  name: string;
  role: string;
};

export type Workspace = {
  id: string;
  name: string;
  demo: boolean;
  createdAt: number;
  ownerAddress?: string;
  seats: WorkspaceSeat[];
};

export const SEAT_ORDER: SeatId[] = ["ava", "sam", "jordan", "mateo"];

export const DEMO_WORKSPACE: Workspace = {
  id: "demo",
  name: "Vessel Studio",
  demo: true,
  createdAt: 0,
  seats: [
    { id: "ava", name: "Amara Eze", role: "Founder" },
    { id: "sam", name: "Tobi Adeyemi", role: "Product lead" },
    { id: "jordan", name: "Kofi Mensah", role: "Treasury lead" },
    { id: "mateo", name: "Ines Duarte", role: "Copywriter" },
  ],
};

const WORKSPACES_KEY = "vessel.workspaces.v1";
const ACTIVE_KEY = "vessel.workspace.v1";

function hasStorage() {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function isSeat(value: unknown): value is WorkspaceSeat {
  if (!value || typeof value !== "object") return false;
  const seat = value as Partial<WorkspaceSeat>;
  return (
    (seat.id === "ava" || seat.id === "sam" || seat.id === "jordan" || seat.id === "mateo") &&
    typeof seat.name === "string" &&
    typeof seat.role === "string"
  );
}

function isWorkspace(value: unknown): value is Workspace {
  if (!value || typeof value !== "object") return false;
  const ws = value as Partial<Workspace>;
  return (
    typeof ws.id === "string" &&
    typeof ws.name === "string" &&
    typeof ws.demo === "boolean" &&
    typeof ws.createdAt === "number" &&
    Array.isArray(ws.seats) &&
    ws.seats.length > 0 &&
    ws.seats.every(isSeat)
  );
}

function readStored(): Workspace[] {
  if (!hasStorage()) return [];
  try {
    const raw = JSON.parse(window.localStorage.getItem(WORKSPACES_KEY) || "[]");
    if (!Array.isArray(raw)) return [];
    return raw.filter(isWorkspace).filter((ws) => !ws.demo);
  } catch {
    return [];
  }
}

export function readWorkspaces(): Workspace[] {
  return [DEMO_WORKSPACE, ...readStored()];
}

export function readActiveWorkspaceId(): string {
  if (!hasStorage()) return DEMO_WORKSPACE.id;
  try {
    return window.localStorage.getItem(ACTIVE_KEY) || DEMO_WORKSPACE.id;
  } catch {
    return DEMO_WORKSPACE.id;
  }
}

export function writeActiveWorkspaceId(id: string) {
  if (!hasStorage()) return;
  window.localStorage.setItem(ACTIVE_KEY, id);
}

export function getActiveWorkspace(): Workspace {
  const id = readActiveWorkspaceId();
  return readWorkspaces().find((ws) => ws.id === id) ?? DEMO_WORKSPACE;
}

export function readWorkspace(id: string): Workspace | null {
  return readWorkspaces().find((ws) => ws.id === id) ?? null;
}

function store(list: Workspace[]) {
  if (!hasStorage()) return;
  window.localStorage.setItem(WORKSPACES_KEY, JSON.stringify(list.filter((ws) => !ws.demo)));
}

export function saveWorkspace(workspace: Workspace) {
  const custom = readStored().filter((ws) => ws.id !== workspace.id);
  store([workspace, ...custom]);
}

export function createWorkspace(input: {
  name: string;
  employer: { name: string; role: string };
  workers: Array<{ id: Exclude<SeatId, "ava">; name: string; role: string }>;
  ownerAddress?: string;
}): Workspace {
  const name = input.name.trim().slice(0, 42);
  const employerName = input.employer.name.trim().slice(0, 42);
  const seats: WorkspaceSeat[] = [
    {
      id: "ava",
      name: employerName,
      role: input.employer.role.trim().slice(0, 32) || "Founder",
    },
  ];

  for (const seatId of ["sam", "jordan", "mateo"] as const) {
    const worker = input.workers.find((w) => w.id === seatId);
    if (!worker || !worker.name.trim()) continue;
    seats.push({
      id: seatId,
      name: worker.name.trim().slice(0, 42),
      role: worker.role.trim().slice(0, 32) || defaultRole(seatId),
    });
  }

  const workspace: Workspace = {
    id: `ws_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`,
    name: name || "Untitled workspace",
    demo: false,
    createdAt: Date.now(),
    ownerAddress: input.ownerAddress,
    seats,
  };

  saveWorkspace(workspace);
  writeActiveWorkspaceId(workspace.id);
  return workspace;
}

function defaultRole(id: Exclude<SeatId, "ava">) {
  if (id === "sam") return "Product lead";
  if (id === "jordan") return "Treasury lead";
  return "Copywriter";
}

export function shortAddress(address?: string) {
  if (!address) return "";
  return address.length > 12 ? `${address.slice(0, 6)}…${address.slice(-4)}` : address;
}
