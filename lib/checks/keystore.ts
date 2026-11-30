import type { KeyOnChain } from "@/lib/chain/reader";
import { expiryLabel } from "@/lib/format";
import type { KeyReport, KeystoreCheck, StatusWord } from "@/lib/types";

const NOTE =
  "getKeys returns active key ids. The verified contract drops a revoked key from that list, so revoked keys are added from the contract's KeyRevoked events. The root key cannot be revoked. If every agent key is revoked or expired, the agent is stopped even though the root key stays live. Expiry 0 means no expiry. This report does not show spending caps. Metadata is raw bytes from getMetadata.";

export function interpretKeystore(input: {
  keys: KeyOnChain[];
  truncated: boolean;
  nowUnix: number;
  readFailed: boolean;
  revokedRead?: boolean;
}): KeystoreCheck {
  if (input.readFailed) {
    return {
      id: "keystore",
      title: "Can it be stopped",
      status: "Unread",
      summary: "The Altana Keystore could not be read.",
      keys: [],
      note: NOTE,
    };
  }

  const keys = input.keys.map((key) => toReport(key, input.nowUnix));
  const status = overallStatus(keys);
  const live = keys.filter((key) => key.status === "Live").length;
  const expired = keys.filter((key) => key.status === "Expired").length;
  const revoked = keys.filter((key) => key.status === "Revoked").length;
  const roots = keys.filter((key) => key.role === "Root key" && key.status === "Live").length;
  const cap =
    (input.truncated ? " The key list was capped." : "") +
    (input.revokedRead === false ? " Revoked keys could not be listed, so a revoked agent key may be missing here." : "");
  const agentKeys = keys.filter((key) => key.role === "Agent key");
  const agentStopped = agentKeys.length > 0 && !agentKeys.some((key) => key.status === "Live");

  // Fail safe: without the KeyRevoked history, a wallet with a live root key and no live agent key
  // could be an agent whose key was just revoked. Don't call that Live.
  if (input.revokedRead === false && status === "Live" && !agentKeys.some((key) => key.status === "Live")) {
    return {
      id: "keystore",
      title: "Can it be stopped",
      status: "Unread",
      summary:
        "Only a root key is live, and the list of revoked keys could not be read, so this report cannot tell whether the agent's key was revoked. Try again in a minute.",
      keys,
      note: NOTE,
    };
  }

  let summary: string;
  if (status === "Not found") {
    summary =
      "No keys are registered for this address on the Altana Keystore. A bootstrapped account keeps a root key on this contract, so an empty getKeys result means no key was registered.";
  } else if (status === "Live") {
    const resting = expired + revoked > 0 ? ` ${expired} expired and ${revoked} revoked are also listed.` : "";
    summary = `${live} live key${live === 1 ? "" : "s"}${roots > 0 ? ", including a live root key" : ""}.${resting} A non-root key can be revoked while a root key remains. The root key itself cannot be revoked on this contract.${cap}`;
  } else if (agentStopped && roots > 0) {
    summary = `The agent is stopped. Every agent key is ${status === "Expired" ? "expired or revoked" : "revoked"} (${revoked} revoked, ${expired} expired). Only the owner's root key is live.${cap}`;
  } else if (status === "Expired") {
    summary = `No live key. ${expired} expired, ${revoked} revoked.${cap}`;
  } else {
    summary = `No live key. isValidKey is false and the expiry has not passed, so this report marks ${revoked} key${revoked === 1 ? "" : "s"} revoked.${cap}`;
  }

  return {
    id: "keystore",
    title: "Can it be stopped",
    status,
    summary,
    keys,
    note: NOTE,
  };
}

function toReport(key: KeyOnChain, nowUnix: number): KeyReport {
  const bytes = key.metadata === "0x" ? 0 : Math.floor((key.metadata.length - 2) / 2);
  const metadataHex = bytes === 0 ? null : key.metadata.length > 130 ? `${key.metadata.slice(0, 130)}...` : key.metadata;
  return {
    keyId: key.keyId,
    role: key.root ? "Root key" : "Agent key",
    status: keyStatus(key, nowUnix),
    expiry: expiryLabel(key.expiry),
    metadataBytes: bytes,
    metadataHex,
  };
}

export function keyStatus(key: Pick<KeyOnChain, "valid" | "expiry">, nowUnix: number): StatusWord {
  if (key.valid) return "Live";
  if (key.expiry !== 0n && nowUnix > Number(key.expiry)) return "Expired";
  return "Revoked";
}

function overallStatus(keys: KeyReport[]): StatusWord {
  // Had agent keys and none is live: the agent is stopped, even with a live root key.
  const agent = keys.filter((key) => key.role === "Agent key").map((key) => key.status);
  if (agent.length > 0 && !agent.includes("Live")) return agent.includes("Revoked") ? "Revoked" : "Expired";
  const statuses = keys.map((key) => key.status);
  if (statuses.length === 0) return "Not found";
  if (statuses.includes("Live")) return "Live";
  if (statuses.includes("Expired")) return "Expired";
  return "Revoked";
}
