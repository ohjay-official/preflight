# Claims to Proof

Every claim in the form text, demo script, X post and README, with the proof that backs it. Checked 30 Nov 2026 on https://preflights.vercel.app. **Proven** = works on production today. **Built, not live** = in code, waits on the agent wallet. **Not yet** = nothing to show.

| Claim | Where it appears | Status | Proof |
|---|---|---|---|
| Reads Celo mainnet only | Form, README | Proven | `lib/chain/reader.ts` asserts chain id 42220 before any read |
| Finds the ERC-8004 identity from the owner or the agent wallet | Form, README | Proven | Home example 2 (`0xbfFc...FA7F`, agent wallet for identity 166, not the NFT owner) resolves on `/report/0xbfFcCa1F539455d3FF8A181f6598767d074fFA7F`; `test/wallet-index.test.ts` |
| Shows Altana keys as live, revoked or expired | Form, README, film | Proven | Example 3 (`0xa8dc...Ff7D`) shows a live root key and a live agent key. `0x887eaf32db5328bd3f442747089985da72474bb8` shows an agent key from a KeyRevoked event, now expired. `test/revoked-keys.test.ts` |
| Includes revoked keys the KeyStore list drops | Form, README | Proven | `lib/chain/revoked.ts` reads `KeyRevoked(user, keyId)`; PR #9 |
| "The agent is stopped" when every agent key is revoked or expired | Form, film, post | Proven on a third-party wallet; Pending on Preflight's own wallet | `/api/check?address=0x887eaf32db5328bd3f442747089985da72474bb8` returns Don't pay with "The agent is stopped". Own-wallet proof comes from the revoke on 5 Dec |
| 30 days of payments, distinct payers, one-hop funding link | Form, README, film | Proven | Example 3 lists 4 payments from 2 payers and a funding link with its transaction (read 30 Nov) |
| Wording is "No funding link found", never "independent" | README | Proven | `test/checks.test.ts` asserts the report never contains "independent" |
| Fixed rules, no model decides | Form, README | Proven | `lib/checks/verdict.ts`; home page "How the verdict is chosen" |
| Agents get JSON at `/api/check` | Form, README, home | Proven | `curl 'https://preflights.vercel.app/api/check?address=0xa8dcf6a0304D27cb306830b9503F8cFcf38EFf7D'` |
| Paid route at $0.02 over x402 | Form, film, post | Built, not live | `/api/v1/check` answers 503 "Paid checks open once Preflight's agent wallet is set up" until `PAYTO_ADDRESS` and `X402_API_KEY` are set (todo steps 3 and 3b) |
| Refuses before asking for payment when the agent is stopped | Form, film, post | Built, not live | `app/api/v1/check/route.ts` step 2 (503 before the 402 quote). Untested on mainnet until the wallet exists |
| Preflight's agent runs from an Altana wallet; passkey admin | Form, film | Built, not live | `components/setup/SetupFlow.tsx` (`createPasskeyWallet`, `grantSession`, `revokeSession`); `/api/agent` currently reads "not set up yet" |
| Session key: one call, 0.25 USDC a day, expires 14 Dec 23:00 UTC | Form, film | Built, not live | `/api/agent` `grantPolicy` on production shows exactly these values |
| Every agent transaction carries tag `celo_29a9febc9640` | Form | Built, not live | `lib/altana/agent.ts` refuses to send without `ATTRIBUTION_CODE`; production `/api/agent` shows the tag. No transaction yet |
| ERC-8004 identity registered from the agent wallet | Form | Not yet | Todo step 4 |
| Outside agents paid | Form | Not yet | TBD-post-build |
| Named user | Form | Not yet | TBD-post-build |
| A first check takes about 10 seconds | Loading screen | Proven | Cold reads on 30 Nov took 7 to 11 s on production (`docs/submission/qa.md`) |
