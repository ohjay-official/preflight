import { formatUnits } from "viem";

export function errorMessage(error: unknown): string {
  if (error instanceof Error && error.message) {
    return error.message.replace(/[\u2014\u2013]/g, "-").slice(0, 300);
  }
  return "The read failed.";
}

/** Turns a raw read error into words a person can act on. Keeps the HTTP code for debugging. */
export function plainReadError(raw: string | null | undefined): string {
  const text = (raw ?? "").trim();
  if (!text) return "";
  if (/HTTP 429/.test(text)) return "The history source is rate limiting requests (HTTP 429). Try again in a minute.";
  const server = text.match(/HTTP (5\d\d)/);
  if (server) return `The history source returned a server error (HTTP ${server[1]}). Try again in a minute.`;
  if (/abort|timeout|timed out/i.test(text)) return "The history source took too long to answer. Try again in a minute.";
  return "The history source did not answer as expected. Try again in a minute.";
}

/** Short amount for the page. The JSON keeps the exact value. */
export function displayAmount(amount: string, maxDecimals = 4): string {
  const [whole, frac] = amount.split(".");
  if (!frac || frac.length <= maxDecimals) return amount;
  const cut = frac.slice(0, maxDecimals).replace(/0+$/, "");
  if (!cut && whole === "0") return `less than 0.${"0".repeat(maxDecimals - 1)}1`;
  return cut ? `about ${whole}.${cut}` : `about ${whole}`;
}

/** "30 Nov 2026, 06:22 UTC" from an ISO timestamp. */
export function readableUtc(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getUTCDate()} ${months[date.getUTCMonth()]} ${date.getUTCFullYear()}, ${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())} UTC`;
}

export function formatAmount(value: bigint, decimals: number): string {
  const raw = formatUnits(value, decimals);
  if (!raw.includes(".")) return raw;
  const trimmed = raw.replace(/0+$/, "").replace(/\.$/, "");
  return trimmed === "" ? "0" : trimmed;
}

export function sameAddress(left: string | null | undefined, right: string | null | undefined): boolean {
  if (!left || !right) return false;
  return left.toLowerCase() === right.toLowerCase();
}

export function expiryLabel(expiry: bigint): string {
  if (expiry === 0n) return "No expiry";
  const date = new Date(Number(expiry) * 1000);
  if (Number.isNaN(date.getTime())) return "Unreadable expiry";
  return date.toISOString().replace(".000Z", " UTC");
}

export function cleanName(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const cleaned = value
    .replace(/[\u0000-\u001F]/g, " ")
    .replace(/[\u2014\u2013]/g, "-")
    .replace(/\s+/g, " ")
    .trim();
  if (!cleaned) return null;
  return cleaned.slice(0, 80);
}

export function shortList<T>(items: T[], limit: number): { shown: T[]; extra: number } {
  if (items.length <= limit) return { shown: items, extra: 0 };
  return { shown: items.slice(0, limit), extra: items.length - limit };
}
