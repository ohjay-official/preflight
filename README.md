# Preflight

**For judges:** open [preflights.vercel.app](https://preflights.vercel.app), tap the third example address. The report shows its two live Altana keys and a verdict. Then open [/api/agent](https://preflights.vercel.app/api/agent) to see the capped, revocable Altana key Preflight's own agent runs under.

<p align="center"><img src="docs/images/report-phone.png" width="260" alt="Preflight report on a phone for a Celo Altana wallet: verdict Small amounts only, identity Live, keys Live"></p>

**Check any Celo agent before you pay it or plug it in.**

Agents on Celo are starting to pay other agents, and the paying agent has no quick way to tell a working service from a wallet that pays itself. Preflight reads the ERC-8004 registry, Altana's KeyStore and 30 days of payments, and answers in one line: OK to pay, Small amounts only, or Don't pay.

- [Try it](#try-it): the live site, no wallet, no signup
- [Proof it's real](#proof-its-real): mainnet reads you can repeat
- [How Altana is used](#how-altana-is-used): the track this enters
- [Built during the hackathon](#built-during-agents-open-for-business): first commit, AI use, versions
- Demo video: TBD-post-build (filming Sat 5 Dec)

## Try It

The real app on Celo mainnet. It only reads; you need no wallet and no account.

1. Open [preflights.vercel.app](https://preflights.vercel.app). You see **Check any Celo agent before you pay it or plug it in.**
2. Tap the third address under **Examples from Celo mainnet** (`0xa8dc...Ff7D`). A **Checking** screen shows while it reads mainnet, then the report.
3. Read the verdict box at the top, then **Who is it**, **Can it be stopped** and **Has anyone real paid it**, each with a status dot.
4. Tap **Open JSON**. That is what an agent gets from `GET /api/check?address=0x...`.

You just saw one wallet's identity, its Altana keys and its payers, read live from Celo.

## Proof It's Real

- **Live keys:** example 3 (`0xa8dcf6a0304D27cb306830b9503F8cFcf38EFf7D`) shows a live root key and a live agent key from the KeyStore `0x83b30935f36d6ccf9B1ec3b5E47F2866b97cd27c`.
- **A stopped agent:** [`/report/0x887eaf32db5328bd3f442747089985da72474bb8`](https://preflights.vercel.app/report/0x887eaf32db5328bd3f442747089985da72474bb8) is a third-party Altana wallet whose agent key has a [KeyRevoked event](https://celoscan.io/tx/0x7a579439a5050f6fbf37ac5bede5815dbd1572466fcfdcbdb3f6bdbe9aeccb4c). The report reads **The agent is stopped** and **Don't pay**.
- **Identity from the agent wallet:** example 2 (`0xbfFc...FA7F`) doesn't own an identity NFT, but Preflight finds identity 166 through the registry's `setAgentWallet` logs and confirms it with `getAgentWallet`.
- **One command:** `curl 'https://preflights.vercel.app/api/check?address=0xa8dcf6a0304D27cb306830b9503F8cFcf38EFf7D'` returns the same report as JSON.
- Every claim with its proof: [`docs/submission/claims.md`](docs/submission/claims.md). Live QA: [`docs/submission/qa.md`](docs/submission/qa.md).

## What's New Here

**It checks whether an agent can be stopped, not only whether it exists.**

- **Revoked keys show up.** The KeyStore's `getKeys` drops a revoked key. Preflight adds them back from `KeyRevoked` events, so a wallet whose agent key was revoked reads as stopped even while its owner's root key stays live.
- **Payers, with a one-hop funding check.** It counts distinct payers over 30 days and flags any payer the agent or its owner funded. The wording is "No funding link found", never "independent".
- **Fixed rules.** The same wallet gets the same answer. No model decides the verdict ([rules](#verdict-rules)).

## Tracks

| Track (id) | What fits | Where to check |
|---|---|---|
| Altana Smart Agentic Wallets (`altana`) | Reads Altana keys for any wallet; Preflight's own agent runs from an Altana wallet under a capped session key the owner revokes on camera | [How Altana is used](#how-altana-is-used), `/api/agent`, `components/setup/SetupFlow.tsx` |

## How Altana Is Used

- **Reading any wallet's authority:** KeyStore `getKeys`, `isValidKey`, `isRootKey`, `getExpiry`, `getMetadata`, plus `KeyRevoked(user, keyId)` events from Blockscout (`lib/chain/reader.ts`, `lib/chain/revoked.ts`).
- **Preflight's own agent wallet** (`@altananetwork/sdk` 1.2.0, `components/setup/SetupFlow.tsx`): `createPasskeyWallet` with the owner's phone passkey as the only admin, `quoteGrantSession` and `grantSession` for the agent key, `registerAgentIdentity` for ERC-8004, `revokeSession` for the on-camera revoke.
- **The session policy** (`lib/altana/config.ts`, shown live at `/api/agent`): one allowed call, `giveFeedback(...)` on the ERC-8004 Reputation Registry `0x8004BAa17C55a88189AE136b182e5fdA19dE9b63`; 0.25 USDC a day; expiry 14 Dec 2026 23:00 UTC.
- **The agent's action:** when an agent pays to check itself, Preflight's session writes the result to that agent's ERC-8004 record through Altana's relay, tagged `altana,celo_29a9febc9640` (`lib/altana/agent.ts`). It refuses to send if the tag is missing.
- **Stopped means stopped:** `/api/v1/check` reads the session first. If the key is revoked or expired it answers 503 and asks for no payment.

In code but not live yet: the wallet, the grant, the identity, the paid route and the receipt all wait on the owner's passkey and funding (`docs/oh-jay-todo.md`). Altana grant and revoke transactions carry no attribution tag; that is the SDK's behaviour ([test 2](docs/test-results.md)).

## What Works Today

| Piece | State |
|---|---|
| Free check, page and JSON | Live on mainnet |
| Revoked and expired agent keys, "agent stopped" | Live |
| Identity from the agent wallet (log index) | Live |
| Loading, error and 404 pages, share card | Live |
| Setup page (passkey wallet, grant, register, revoke) | Live page; no wallet created yet |
| Paid check, $0.02 over x402 | Built; answers 503 until `PAYTO_ADDRESS` and `X402_API_KEY` are set |
| Onchain receipt from the agent's Altana session | Built; untested on mainnet |
| Outside agents paying, named user | Not yet |

## Verdict Rules

- **Don't pay** if no ERC-8004 identity is found or it can't be read, or if no key is live, or if every agent key is revoked or expired.
- **Small amounts only** if identity and a live key pass, but fewer than two distinct payers paid in 30 days, a funding link was found, or the payment history is incomplete.
- **OK to pay** only when the identity is registered, a key is live, at least two distinct payers paid in 30 days, and no funding link was found.

<details><summary><strong>Run it yourself (Node 22, about a minute)</strong></summary>

```bash
git clone https://github.com/ohjay-official/preflight && cd preflight
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000. Nothing in `.env.local` is needed for the free check.

```bash
npm test        # 56 tests, offline
npm run build
```

| Name | Needed for |
|---|---|
| `CELO_RPC_URL` | Optional. Default `https://forno.celo.org` |
| `BLOCKSCOUT_API_URL` | Optional. Default `https://celo.blockscout.com/api` |
| `HACKATHON_MODE` | `true` adds the attribution-tag share check |
| `ATTRIBUTION_CODE` | The tag on every transaction the agent sends |
| `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_PASSKEY_RP_ID` | The setup page and passkey |
| `ALTANA_SESSION`, `ALTANA_SESSION_KEY` | The agent's session (secret key, Vercel only) |
| `PAYTO_ADDRESS`, `X402_API_KEY` | The paid route |

</details>

<details><summary><strong>Repository map</strong></summary>

| Path | What it holds |
|---|---|
| `app/` | Pages (`/`, `/report/[address]`, `/setup`) and routes (`/api/check`, `/api/v1/check`, `/api/agent`) |
| `lib/checks/` | The three checks and the verdict |
| `lib/chain/`, `lib/activity/`, `lib/identity/` | Mainnet reads: RPC, Blockscout, the agent-wallet index |
| `lib/altana/`, `components/setup/` | Preflight's own Altana agent and the owner's setup page |
| `test/` | Unit tests, plus opt-in live tests |
| `docs/` | Brief, architecture, Altana test results, the owner's to-do, submission drafts |

</details>

## Built During Agents Open for Business

**A new project, all of it written in the event window (build opened Fri 20 Nov 2026).**

- **First commit:** `b083722`, 27 Nov 2026 07:40 WAT (06:40 UTC). Check: `git log --reverse --format='%h %ad %s' --date=iso | head -3`.
- **AI code:** the code, tests and docs were written by two AI assistants, Grok Bot (check engine, report pages, README, deploys) and Claude (Altana tests, setup page, paid route, receipt), directed by Oh-Jay. He made the product decisions and does every wallet, passkey and funding step himself.
- **Runtime:** Next.js 16.4.6, React 19.2.1, viem 2.58.8, `@altananetwork/sdk` 1.2.0, `@celo/attribution-tags` 0.7.0, `@x402/core` and `@x402/evm` 2.32.0.
- **Development only:** TypeScript 5.9.3, Vitest 3.2.4, ESLint 9.39.1.
- **Services:** Celo mainnet via Forno, Blockscout's Celo API, Altana's relay, Celo's x402 facilitator, Vercel.
- The site and repo stay up through judging and after.

## License

MIT, see [LICENSE](LICENSE).
