export type RetryOptions = {
  attempts?: number;
  backoffMs?: number[];
  fetchImpl?: typeof fetch;
};

const DEFAULT_BACKOFF = [250, 750];

/** Most requests in flight to one host at a time. Extra requests wait in a queue. */
export const MAX_CONCURRENT_PER_HOST = 4;

type Slot = { active: number; queue: Array<() => void> };
const hosts = new Map<string, Slot>();

function hostOf(url: string): string {
  try {
    return new URL(url).host;
  } catch {
    return "unknown";
  }
}

/**
 * Waits for a free slot for this host. If none frees up within waitMs, it throws a TimeoutError,
 * which callers already treat as a failed read (the report marks that data unread or incomplete).
 */
export async function acquireSlot(host: string, waitMs: number, limit = MAX_CONCURRENT_PER_HOST): Promise<() => void> {
  let slot = hosts.get(host);
  if (!slot) {
    slot = { active: 0, queue: [] };
    hosts.set(host, slot);
  }
  const s = slot;
  let released = false;
  const release = () => {
    if (released) return;
    released = true;
    s.active -= 1;
    const next = s.queue.shift();
    if (next) next();
  };
  if (s.active < limit) {
    s.active += 1;
    return release;
  }
  return new Promise((resolve, reject) => {
    const grant = () => {
      clearTimeout(timer);
      s.active += 1;
      resolve(release);
    };
    const timer = setTimeout(() => {
      const index = s.queue.indexOf(grant);
      if (index >= 0) s.queue.splice(index, 1);
      const error = new Error("Queued too long waiting for the history source.");
      error.name = "TimeoutError";
      reject(error);
    }, waitMs);
    s.queue.push(grant);
  });
}

/**
 * Fetch with a timeout and a short backoff on 429, 5xx, and network errors.
 * Timeouts are not retried, so one slow call cannot run three times.
 */
export async function requestWithBackoff(url: string, timeoutMs: number, options: RetryOptions = {}): Promise<Response> {
  const attempts = options.attempts ?? 3;
  const backoffMs = options.backoffMs ?? DEFAULT_BACKOFF;
  const fetchImpl = options.fetchImpl ?? fetch;
  let lastError: Error | null = null;

  const host = hostOf(url);

  for (let attempt = 0; attempt < attempts; attempt += 1) {
    let release: (() => void) | null = null;
    try {
      release = await acquireSlot(host, timeoutMs);
      const response = await fetchImpl(url, {
        cache: "no-store",
        signal: AbortSignal.timeout(timeoutMs),
        headers: { accept: "application/json", "user-agent": "Preflight" },
      });
      if (response.ok) return response;
      const retryable = response.status === 429 || response.status >= 500;
      lastError = new Error(`HTTP ${response.status}`);
      if (!retryable || attempt === attempts - 1) throw lastError;
    } catch (error) {
      const asError = error instanceof Error ? error : new Error("Request failed.");
      if (asError.name === "TimeoutError" || asError.name === "AbortError") throw asError;
      if (asError.message.startsWith("HTTP ") && attempt === attempts - 1) throw asError;
      if (asError.message.startsWith("HTTP ") && !asError.message.includes("HTTP 429") && !/HTTP 5\d\d/.test(asError.message)) {
        throw asError;
      }
      lastError = asError;
      if (attempt === attempts - 1) throw asError;
    } finally {
      release?.();
    }
    const base = backoffMs[attempt] ?? backoffMs[backoffMs.length - 1] ?? 0;
    // Jitter spreads retries so a burst of 429s does not retry in lockstep.
    const wait = base > 0 ? Math.round(base * (0.75 + Math.random() * 0.5)) : 0;
    if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait));
  }

  throw lastError ?? new Error("Request failed.");
}
