type Entry = { at: number; value: unknown };

const store = new Map<string, Entry>();
const inflight = new Map<string, Promise<unknown>>();

/**
 * Small process-local cache with in-flight de-duplication.
 *
 * Reading Vessel means a round trip per getter plus an event walk. None of
 * that changes between two page views a second apart, and a cold serverless
 * function should not pay for it twice. A failed refresh falls back to the
 * last good value instead of blanking the screen.
 */
export async function cached<T>(key: string, ttlMs: number, load: () => Promise<T>): Promise<T> {
  const hit = store.get(key);
  if (hit && Date.now() - hit.at < ttlMs) return hit.value as T;

  const running = inflight.get(key);
  if (running) return running as Promise<T>;

  const p = load()
    .then((value) => {
      store.set(key, { at: Date.now(), value });
      inflight.delete(key);
      return value;
    })
    .catch((err) => {
      inflight.delete(key);
      if (hit) return hit.value as T;
      throw err;
    });

  inflight.set(key, p);
  return p;
}

export function dropCache(key?: string) {
  if (key) store.delete(key);
  else store.clear();
}
