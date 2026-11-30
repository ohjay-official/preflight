import { getAddress } from "viem";
import { describe, expect, it } from "vitest";
import type { ChainReader, KeyOnChain } from "@/lib/chain/reader";
import { fetchRevokedKeyIds, KEY_REVOKED_TOPIC } from "@/lib/chain/revoked";
import { loadReport, type CheckDeps } from "@/lib/checks/run";

const NOW = 1_800_000_000;
const agent = getAddress("0x1111111111111111111111111111111111111111");
const root: KeyOnChain = { keyId: `0x${"aa".repeat(32)}`, valid: true, root: true, expiry: 0n, metadata: "0x" };
const liveAgentKey: KeyOnChain = { keyId: `0x${"bb".repeat(32)}`, valid: true, root: false, expiry: BigInt(NOW + 86_400), metadata: "0x" };
const revokedAgentKey: KeyOnChain = { keyId: `0x${"cc".repeat(32)}`, valid: false, root: false, expiry: BigInt(NOW + 86_400), metadata: "0x" };

function deps(readKeys: ChainReader["readKeys"]): CheckDeps {
  return {
    chain: {
      getIdentityBalance: async () => 1n,
      readIdentities: async () => ({ records: [], truncated: false }),
      readKeys,
    },
    activity: {
      label: "fake",
      getAccountActivity: async () => ({ transactions: [], tokenTransfers: [], internalTransactions: [], truncated: false, internalRead: true }),
      getIdentityTokenIds: async () => ({ tokenIds: [], truncated: false }),
    },
    now: () => new Date(NOW * 1000),
    hackathonMode: false,
    readName: async () => null,
    findAgentIds: async () => ({ ids: [], complete: true }),
  };
}

describe("revoked agent keys", () => {
  it("says the agent is stopped when its only agent key is revoked, even with a live root key", async () => {
    const result = await loadReport(agent, deps(async () => ({ keys: [root, revokedAgentKey], truncated: false, revokedRead: true })));
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const keystore = result.report.checks.find((check) => check.id === "keystore");
    expect(keystore?.status).toBe("Revoked");
    expect(keystore?.summary).toContain("The agent is stopped");
    expect(result.report.verdict).toBe("Don't pay");
    expect(result.report.reason).toContain("revoked");
  });

  it("stays live when a new agent key replaced a revoked one", async () => {
    const result = await loadReport(agent, deps(async () => ({ keys: [root, revokedAgentKey, liveAgentKey], truncated: false, revokedRead: true })));
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const keystore = result.report.checks.find((check) => check.id === "keystore");
    expect(keystore?.status).toBe("Live");
  });

  it("keeps a root-only wallet live, as before", async () => {
    const result = await loadReport(agent, deps(async () => ({ keys: [root], truncated: false, revokedRead: true })));
    if (!result.ok) throw new Error(result.error);
    expect(result.report.checks.find((check) => check.id === "keystore")?.status).toBe("Live");
  });

  it("fails safe when revoked keys could not be listed and only a root key is live", async () => {
    const result = await loadReport(agent, deps(async () => ({ keys: [root], truncated: false, revokedRead: false })));
    if (!result.ok) throw new Error(result.error);
    const keystore = result.report.checks.find((check) => check.id === "keystore");
    expect(keystore?.status).toBe("Unread");
    expect(keystore?.summary).toContain("could not be read");
    expect(result.report.verdict).toBe("Don't pay");
  });

  it("keeps a live agent key live even if revoked keys could not be listed, with a note", async () => {
    const result = await loadReport(agent, deps(async () => ({ keys: [root, liveAgentKey], truncated: false, revokedRead: false })));
    if (!result.ok) throw new Error(result.error);
    const keystore = result.report.checks.find((check) => check.id === "keystore");
    expect(keystore?.status).toBe("Live");
    expect(keystore?.summary).toContain("Revoked keys could not be listed");
  });
});

describe("fetchRevokedKeyIds", () => {
  it("reads key ids from KeyRevoked logs filtered on the user", async () => {
    let calledUrl = "";
    const fake = (async (url: string) => {
      calledUrl = url;
      return new Response(
        JSON.stringify({ status: "1", message: "OK", result: [{ topics: [KEY_REVOKED_TOPIC, "0x00", `0x${"CC".repeat(32)}`, null] }] }),
        { status: 200 },
      );
    }) as unknown as typeof fetch;
    const ids = await fetchRevokedKeyIds(agent, fake);
    expect(ids).toEqual([`0x${"cc".repeat(32)}`]);
    expect(calledUrl).toContain(`topic0=${KEY_REVOKED_TOPIC}`);
    expect(calledUrl).toContain(`topic1=0x000000000000000000000000${agent.slice(2).toLowerCase()}`);
  });

  it("returns an empty list when Blockscout has no logs", async () => {
    const fake = (async () => new Response(JSON.stringify({ status: "0", message: "No logs found", result: null }), { status: 200 })) as unknown as typeof fetch;
    expect(await fetchRevokedKeyIds(agent, fake)).toEqual([]);
  });
});
