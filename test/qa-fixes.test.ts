import { describe, expect, it } from "vitest";
import { loadReport, type CheckDeps } from "@/lib/checks/run";
import { displayAmount, plainReadError, readableUtc } from "@/lib/format";

describe("QA fixes", () => {
  it("rejects the zero address before any read", async () => {
    const fail = () => {
      throw new Error("no read should happen");
    };
    const deps = new Proxy({}, { get: () => fail }) as unknown as CheckDeps;
    const result = await loadReport("0x0000000000000000000000000000000000000000", deps);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toMatch(/zero address/);
  });

  it("turns raw HTTP errors into plain words", () => {
    expect(plainReadError("HTTP 429")).toMatch(/rate limiting/);
    expect(plainReadError("HTTP 502")).toMatch(/server error \(HTTP 502\)/);
    expect(plainReadError("The operation was aborted")).toMatch(/too long/);
    expect(plainReadError(undefined)).toBe("");
  });

  it("shortens long amounts for the page only", () => {
    expect(displayAmount("25.879543369228084593")).toBe("about 25.8795");
    expect(displayAmount("3.5")).toBe("3.5");
    expect(displayAmount("12")).toBe("12");
    expect(displayAmount("0.000001")).toBe("less than 0.0001");
    expect(displayAmount("7.00001")).toBe("about 7");
  });

  it("prints a readable UTC time", () => {
    expect(readableUtc("2026-11-30T06:22:37.434Z")).toBe("30 Nov 2026, 06:22 UTC");
    expect(readableUtc("nope")).toBe("nope");
  });
});
