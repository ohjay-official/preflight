import { getAddress } from "viem";
import { describe, expect, it } from "vitest";
import type { ChainReader } from "@/lib/chain/reader";
import { isContractCode, loadReport, type CheckDeps } from "@/lib/checks/run";
import { acquireSlot, requestWithBackoff } from "@/lib/http";

const NOW = 1_800_000_000;
const target = getAddress("0x8004A169FB4a3325136EB29fA0ceB6D2e539a432");

function deps(code: string, chain: Partial<ChainReader> = {}, indexComplete = true): CheckDeps {
  return {
    chain: {
      getIdentityBalance: async () => 0n,
      readIdentities: async () => ({ records: [], truncated: false }),
      readKeys: async () => ({ keys: [], truncated: false, revokedRead: true }),
      getCode: async () => code as `0x${string}`,
      ...chain,
    },
    activity: {
      label: "fake",
      getAccountActivity: async () => ({ transactions: [], tokenTransfers: [], internalTransactions: [], truncated: false, internalRead: true }),
      getIdentityTokenIds: async () => ({ tokenIds: [], truncated: false }),
    },
    now: () => new Date(NOW * 1000),
    hackathonMode: false,
    readName: async () => null,
    findAgentIds: async () => ({ ids: [], complete: indexComplete }),
  };
}

describe("contract addresses", () => {
  it("tells contract code from wallets and EIP-7702 delegations", () => {
    expect(isContractCode("0x")).toBe(false);
    expect(isContractCode(null)).toBe(false);
    expect(isContractCode(`0xef0100${"ab".repeat(20)}`)).toBe(false);
    expect(isContractCode("0x6080604052")).toBe(true);
  });

  it("says plainly that a contract is a contract", async () => {
    const result = await loadReport(target, deps("0x6080604052"));
    if (!result.ok) throw new Error(result.error);
    const identity = result.report.checks.find((check) => check.id === "identity");
    expect(identity?.status).toBe("Not found");
    expect(identity?.summary).toContain("smart contract, not an agent wallet");
    expect(result.report.verdict).toBe("Don't pay");
    expect(result.report.reason).toContain("smart contract");
    expect(result.report.reason).not.toContain("could not be read");
  });

  it("still says contract when the wallet index is incomplete, and stays Unread", async () => {
    const result = await loadReport(target, deps("0x6080604052", {}, false));
    if (!result.ok) throw new Error(result.error);
    const identity = result.report.checks.find((check) => check.id === "identity");
    expect(identity?.status).toBe("Unread");
    expect(identity?.summary).toContain("smart contract");
    expect(result.report.verdict).toBe("Don't pay");
  });

  it("treats an EIP-7702 wallet as a wallet", async () => {
    const result = await loadReport(target, deps(`0xef0100${"ab".repeat(20)}`));
    if (!result.ok) throw new Error(result.error);
    expect(result.report.reason).not.toContain("smart contract");
  });

  it("falls back to the normal path if getCode fails", async () => {
    const result = await loadReport(target, deps("0x", { getCode: async () => { throw new Error("rpc down"); } }));
    if (!result.ok) throw new Error(result.error);
    expect(result.report.reason).not.toContain("smart contract");
  });
});

describe("per-host request queue", () => {
  it("never runs more than the limit at once", async () => {
    let active = 0;
    let peak = 0;
    const fetchImpl = (async () => {
      active += 1;
      peak = Math.max(peak, active);
      await new Promise((resolve) => setTimeout(resolve, 20));
      active -= 1;
      return new Response("ok", { status: 200 });
    }) as unknown as typeof fetch;
    await Promise.all(
      Array.from({ length: 12 }, () => requestWithBackoff("https://queue-a.test/x", 2000, { fetchImpl, backoffMs: [0] })),
    );
    expect(peak).toBe(4);
  });

  it("fails safe with a TimeoutError when the queue wait runs out", async () => {
    const releases = await Promise.all(Array.from({ length: 4 }, () => acquireSlot("queue-b.test", 1000)));
    await expect(acquireSlot("queue-b.test", 30)).rejects.toMatchObject({ name: "TimeoutError" });
    releases.forEach((release) => release());
    const next = await acquireSlot("queue-b.test", 30);
    next();
  });
});
