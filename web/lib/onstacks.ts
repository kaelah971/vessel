const BASE = "https://api.onstacks.io";

export type RampEnvironment = "sandbox" | "live";

export function rampEnvironment(): RampEnvironment {
  return process.env.ONSTACKS_ENV === "live" ? "live" : "sandbox";
}

export function rampConfigured() {
  return Boolean(process.env.ONSTACKS_API_KEY);
}

export class OnstacksError extends Error {
  status: number;
  code: string;
  details?: unknown;

  constructor(message: string, status: number, code: string, details?: unknown) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

type RampRequest = {
  method?: "GET" | "POST";
  body?: unknown;
  query?: URLSearchParams;
};

export async function onstacks(path: string, init: RampRequest = {}) {
  const key = process.env.ONSTACKS_API_KEY;
  if (!key) {
    throw new OnstacksError("Onstacks is not configured on this deployment.", 503, "not_configured");
  }

  const url = new URL(`${BASE}/${path.replace(/^\/+/, "")}`);
  url.searchParams.set("environment", rampEnvironment());
  init.query?.forEach((value, param) => {
    if (param !== "environment" && value) url.searchParams.set(param, value);
  });

  const res = await fetch(url, {
    method: init.method ?? "GET",
    headers: {
      authorization: `Bearer ${key}`,
      ...(init.body !== undefined ? { "content-type": "application/json" } : {}),
    },
    body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
    cache: "no-store",
  });

  const payload = await res.json().catch(() => null);
  if (!res.ok || payload?.error) {
    const error = payload?.error;
    throw new OnstacksError(
      error?.message || "Onstacks request failed.",
      res.status,
      error?.code || "onstacks_error",
      error?.details,
    );
  }
  return payload;
}
