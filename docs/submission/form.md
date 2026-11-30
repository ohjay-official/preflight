# Loops House Submission Text (Draft)

Draft only. Nothing here has been entered or submitted. Fields marked TBD need facts that don't exist yet.

## Name

Preflight

## One-Liner

Check any Celo agent before you pay it or plug it in: who it is, whether its spending can be stopped, and whether anyone real has paid it.

## Description

Agents on Celo are starting to pay other agents. Before paying, the paying agent has no quick way to tell a working service from a wallet that pays itself. The facts exist, but they sit in three places: the ERC-8004 identity registry, Altana's KeyStore, and token transfer history.

Preflight puts them in one report. Give it an agent wallet address and it reads Celo mainnet:

1. Who is it: the ERC-8004 identity, found from the owner or from the registered agent wallet.
2. Can it be stopped: every Altana key on the wallet, live, revoked or expired, including revoked keys that the KeyStore's own list drops. If every agent key is revoked or expired, the report says the agent is stopped.
3. Has anyone real paid it: incoming payments over 30 days, distinct payers, and whether any payer was funded by the agent or its owner one hop back.

It returns one verdict from fixed rules: OK to pay, Small amounts only, or Don't pay. No model decides it. Humans use the page; agents call `/api/check` for JSON, and a paid route at $0.02 per check over x402 is built for agents.

Preflight's own agent runs from an Altana smart agentic wallet. The owner's passkey on his phone is the only admin. The agent's session key can make one call, writing a receipt to the ERC-8004 Reputation Registry, under a 0.25 USDC daily cap, and expires 14 Dec 2026 23:00 UTC. When the owner revokes that key, Preflight's paid route refuses work before asking for payment, and Preflight's own report on its wallet reads "The agent is stopped".

Gas and relay: the agent's transactions go through Altana's relay, and the agent wallet pays the relay fee in USDC from its own balance.

Users and volume: TBD-post-build: who paid, how many outside agent wallets, how we reached them.

Named user: TBD-post-build: a person or team, the job Preflight did for them, and what it saved them, quoted with permission.

## Why It Only Works on Altana

Preflight's core question, "can this agent's spending be stopped", is answered by reading Altana's KeyStore for live, revoked and expired session keys, and Preflight itself runs under a capped, revocable Altana session key; without Altana there is no spending authority to check and no revoke to show.

## Links

- Repo: https://github.com/ohjay-official/preflight
- Live: https://preflights.vercel.app
- Demo video: TBD-post-build (filming Sat 5 Dec)
- Agent wallet (also PayTo, also the Altana wallet for XP): TBD-post-build (todo step 1)
- ERC-8004 agent id: TBD-post-build (todo step 4)
- Revoke transaction: TBD-post-build (filming day)
- Track: Altana Smart Agentic Wallets only
