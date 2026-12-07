// The factory stores a workspace name and its seats at creation time and has
// no rename function. Early workspaces were created with placeholder names;
// the app maps those factory ids to the team's current names so the product
// shows one company instead of the test records.

export type WorkspaceAlias = {
  name: string;
  seats: Array<{
    id: "ava" | "sam" | "jordan" | "mateo";
    name: string;
    role: string;
  }>;
};

export const WORKSPACE_ALIASES: Record<string, WorkspaceAlias> = {
  // Meridian Studio · first workspace
  "0x9ea4915ce7afc2f461e0203bee32810197657b9b70c1c2f4f490e6d603deafc1": {
    name: "Meridian Studio",
    seats: [
      { id: "ava", name: "Amara Eze", role: "Founder" },
      { id: "sam", name: "Tobi Adeyemi", role: "Product lead" },
      { id: "jordan", name: "Kofi Mensah", role: "Treasury lead" },
      { id: "mateo", name: "Ines Duarte", role: "Copywriter" },
    ],
  },
  // Meridian Studio · design workspace
  "0x7eced53cdae6c18b083d3c1dddf6bdd7389df02d619848cc51e5372b6d2e9b50": {
    name: "Meridian Studio · Design",
    seats: [
      { id: "ava", name: "Amara Eze", role: "Founder" },
      { id: "sam", name: "Nia Okonkwo", role: "Product lead" },
    ],
  },
  // Meridian Studio · operations workspace
  "0x963c2fc5d00b5afb6a7cdfa8f5d8b82892d632c490beb6c1bcf584860a58c97b": {
    name: "Meridian Studio · Operations",
    seats: [
      { id: "ava", name: "Amara Eze", role: "Founder" },
      { id: "sam", name: "Tobi Adeyemi", role: "Product lead" },
    ],
  },
};

export function workspaceAlias(factoryId?: string) {
  return factoryId ? WORKSPACE_ALIASES[factoryId.toLowerCase()] : undefined;
}
