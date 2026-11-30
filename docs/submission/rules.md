# Rules to Proof

Read 30 Nov 2026, 07:20 WAT, from https://www.loops.house/agents-open-for-business (page text and its embedded track data; the Altana track section is quoted from the page source). The submission form itself sits behind a login and was not read.

Status words: **Met** (proof exists today), **Pending Oh-Jay** (needs his passkey, money or signature), **Pending build** (needs work or real users), **Unknown** (could not be checked).

## Event Rules

| Rule (quoted) | Status | Proof or what is missing |
|---|---|---|
| "Celo mainnet only (testnet references in your repo are fine)." | Met for code; Pending Oh-Jay for transactions | Every read asserts chain 42220 (`lib/chain/reader.ts`, `assertChain`). No Preflight transaction exists yet, because the agent wallet doesn't exist yet |
| "Every entry registers its agent on ERC-8004" and "register its ERC-8004 identity from that wallet, before the deadline." | Pending Oh-Jay | Built: setup page step 4, `client.registerAgentIdentity` in `components/setup/SetupFlow.tsx`. Needs the wallet created, funded and granted first (`docs/oh-jay-todo.md` steps 1 to 4) |
| "Public GitHub repo at registration that still resolves at judging." | Met | https://github.com/ohjay-official/preflight, visibility PUBLIC (`gh repo view --json visibility`, 30 Nov) |
| "An attribution tag in every transaction you want counted; x402 sellers also register their PayTo address." | Met in code; Pending Oh-Jay for PayTo | Tag `celo_29a9febc9640` is live in production (`/api/agent` returns `attributionCode`). The agent refuses to send without it (`lib/altana/agent.ts`, "refusing to send an untagged transaction"). Altana grant and revoke transactions carry no tag (Altana SDK behaviour, `docs/test-results.md` test 2), so they won't count. Whether the ERC-8004 registration through Altana's relay carries the tag is **unverified**. PayTo = the agent wallet, entered on Loops House (todo step 5) |
| "Code is written during the hackathon, from 20 Nov." | Met | First commit `b083722`, 27 Nov 2026 07:40 WAT (06:40 UTC). Check: `git log --reverse --format='%h %ad %s' --date=iso \| head -3` |
| "Enter as many tracks as you want; a project can win in up to two tracks" | Met | Altana track only, per the approved brief (`docs/brief.md`) |
| "Sponsored gas is not a builder contribution." | Describe in submission | Altana's relay sends the agent's transactions; the wallet pays the relay fee in USDC (`docs/oh-jay-todo.md` step 2). The FAQ says: "describe this architecture in your submission." Draft line is in `form.md` |
| "Follow @Celo and @CeloDevs on X" | Unknown | Oh-Jay to confirm he follows both |
| FAQ: "Register, add your attribution tag, and register your PayTo address before sending anything you want counted." | Pending Oh-Jay | Enrollment done (tag issued). PayTo not yet registered because the wallet doesn't exist |

## Altana Track Requirements

Quoted from the track section: "Requirements: Agent acts from an Altana wallet on Celo mainnet; At least one session key with a spend cap, contract allowlist, or expiry, shown in the demo; The demo shows a revoke transaction and the agent being stopped; ERC-8004 identity." And: "a project that misses one is not scored in that track."

| Requirement | Status | Proof or what is missing |
|---|---|---|
| Agent acts from an Altana wallet on Celo mainnet | Pending Oh-Jay | Built: passkey wallet (`createPasskeyWallet`), session grant (`grantSession`), agent action = ERC-8004 `giveFeedback` receipt via `execute` (`lib/altana/agent.ts`). Production `/api/agent` reads "The agent's session is not set up yet" |
| Session key with a spend cap, contract allowlist, or expiry, shown in the demo | Built, Pending Oh-Jay | Policy in production `/api/agent`: one call, `giveFeedback(...)` on `0x8004BAa17C55a88189AE136b182e5fdA19dE9b63`; USDC cap 0.25 a day; expiry 1797289200 (14 Dec 2026 23:00 UTC = 15 Dec 00:00 WAT). All three, not just one |
| Demo shows a revoke transaction and the agent being stopped | Built, Pending filming | Revoke button on `/setup` (`revokeSession`). After it: `/api/v1/check` answers 503 "Preflight's agent is stopped ... You have not been charged" before asking for payment, and since PR #9 the public report on the agent wallet reads "The agent is stopped" and **Don't pay** (verified live on a mainnet wallet with an expired agent key, 30 Nov) |
| ERC-8004 identity | Pending Oh-Jay | Same as the event rule above |

Product reviews (optional XP): need a wallet, funding and session key first, then a post in Altana's Telegram. Not started; posting is Oh-Jay's call.

## How It Is Judged (Altana, 25% each)

| Criterion (quoted) | Status | Gap |
|---|---|---|
| "Quality of execution: It works on Celo mainnet end to end, the repo is clear, and a judge can follow the README to reproduce the core flow." | Partly met | Free check works end to end on mainnet today. The paid check and receipt are untested until the wallet is funded |
| "Clear value proposition: ... what the agent does, for whom, and why that beats how it is done today." | Draft ready | `form.md` |
| "Initial traction with tagged onchain activity: Tagged transactions and x402 payments to registered PayTo addresses, from independent users ... Repeat use weighs more than one-off volume." | **Not met** | Zero paid checks and zero tagged transactions so far. Needs the wallet live, the buy listing filed (needs his yes) and outside agents paying |
| "A named user and a real job done: names a person or business, the job the agent does for them, and what it saves them in time or money." | **Not met** | No named user yet. Brief target: one builder quoted with permission by Sun 6 Dec |

## Submission Fields and Demo

| Item | Status | Note |
|---|---|---|
| Form fields | Unknown | Behind login. Read-only way to list them: `npx loopshouse project fields -e agents-open-for-business` after an email-code login. Known from the page: agent wallet, PayTo address, the Altana wallet address for XP ("include that address in your submission"), optional review link, repo |
| Video | Unknown format | No length or host rule on the public page. The track requires things "shown in the demo", so a demo video is needed in practice. Script: `demo-script.md` |
| AskBots round 1 | Read | Issue #4, 7.8/10, one next step: tags and PayTo. Round 2 is Fri 4 Dec |
| Deadline | Known | Mon 7 Dec 2026, 09:00 GMT = 10:00 WAT |
