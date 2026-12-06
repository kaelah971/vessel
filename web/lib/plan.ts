// Task vocabulary the agent understands today.
// Kept import-free so both the policy layer and the signer can use it.

export const UNIT = 1_000_000n;

export type Action = "domain" | "design" | "payday";

export type TaskDef = {
  action: Action;
  label: string;
  detail: string;
  kind: "spend" | "pay";
  toKey: "vendor" | "payee";
  amount: bigint;
  memo: string;
};

export const TASKS: Record<Action, TaskDef> = {
  domain: {
    action: "domain",
    label: "Renew the domain",
    detail: "the domain registrar",
    kind: "spend",
    toKey: "vendor",
    amount: 20n * UNIT,
    memo: "domain-renewal",
  },
  design: {
    action: "design",
    label: "Renew the design tool",
    detail: "the design tool",
    kind: "spend",
    toKey: "vendor",
    amount: 90n * UNIT,
    memo: "design-tool",
  },
  payday: {
    action: "payday",
    label: "Run payday",
    detail: "the contractor",
    kind: "pay",
    toKey: "payee",
    amount: 30n * UNIT,
    memo: "contractor-payday",
  },
};

const WORDS: Array<[Action, RegExp]> = [
  ["payday", /\b(payday|payroll|contractor|salary|wages|pay the team)\b/],
  ["design", /\b(design|tool|subscription|figma|licen[cs]e)\b/],
  ["domain", /\b(domain|registrar|hosting|site|website)\b/],
];

export function parseTask(input: unknown): TaskDef | null {
  if (typeof input !== "string") return null;
  const text = input.trim().toLowerCase();
  if (!text) return null;
  if (text in TASKS) return TASKS[text as Action];
  for (const [action, re] of WORDS) if (re.test(text)) return TASKS[action];
  return null;
}

export const SUPPORTED = Object.keys(TASKS) as Action[];
