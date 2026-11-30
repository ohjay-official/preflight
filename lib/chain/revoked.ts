import { getAddress, pad, type Address, type Hex } from "viem";
import { blockscoutApiUrl, KEYSTORE } from "@/lib/config";
import { requestWithBackoff } from "@/lib/http";

/** keccak256("KeyRevoked(address,bytes32)"), from the Blockscout verified KeyStore ABI. */
export const KEY_REVOKED_TOPIC: Hex = "0xa97703d8de1d538ac2ccf4453e57ec2aa4ab8b29c9a57f2a6e70a9d0e268f802";

/**
 * Key ids revoked for one user on the Altana KeyStore.
 * getKeys drops a revoked key, so the only way to show it is the KeyRevoked event.
 * Reads Blockscout's classic logs API, filtered on topic0 and topic1 = user.
 */
export async function fetchRevokedKeyIds(
  user: Address,
  fetchImpl?: typeof fetch,
): Promise<Hex[]> {
  const params = new URLSearchParams({
    module: "logs",
    action: "getLogs",
    fromBlock: "0",
    toBlock: "latest",
    address: KEYSTORE,
    topic0: KEY_REVOKED_TOPIC,
    topic1: pad(getAddress(user).toLowerCase() as Hex, { size: 32 }),
    topic0_1_opr: "and",
  });
  const response = await requestWithBackoff(`${blockscoutApiUrl()}?${params}`, 6_000, fetchImpl ? { fetchImpl } : {});
  const body = (await response.json()) as { status?: string; message?: string; result?: unknown };
  if (!Array.isArray(body.result)) {
    if (body.message && /no logs found|no records found/i.test(body.message)) return [];
    throw new Error("KeyRevoked logs came back in an unexpected shape.");
  }
  const ids: Hex[] = [];
  for (const row of body.result as Array<{ topics?: Array<string | null> }>) {
    const keyId = row.topics?.[2];
    if (typeof keyId === "string" && /^0x[0-9a-fA-F]{64}$/.test(keyId) && !ids.includes(keyId.toLowerCase() as Hex)) {
      ids.push(keyId.toLowerCase() as Hex);
    }
  }
  return ids;
}
