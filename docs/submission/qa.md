# Live QA: preflights.vercel.app

Run 30 Nov 2026, 07:20 to 08:00 WAT, by Grok Bot, against production `https://preflights.vercel.app` (the domain in `gh repo view --json homepageUrl` and in `/api/agent` `siteUrl`). Tools: curl and headless Chrome (Playwright 1.55.1) at phone width 390 px (iPhone 13 user agent, touch) and desktop 1280 px. Playbook sections 2, 4, 7, 11, 13 and 14 of `build-and-ship-playbook`. Screenshots were taken full page for every row below; the two used in the README are in `docs/images/`.

Times are page load to network idle, so they include a cold mainnet check where one runs. Before = first pass; after = after PRs #8 and #9.

## Pages and Routes

| Viewport | Page | Status before / after | Time before / after (ms) | Sideways scroll | Em dashes | Emoji | Pill shapes | Gradients |
|---|---|---|---|---|---|---|---|---|
| phone | `/` | 200 / 200 | 12701 / 11205 | no | 0 | 0 | 0 | 0 |
| phone | `/setup` | 200 / 200 | 1144 / 1328 | no | 0 | 0 | 0 | 0 |
| phone | `/report/0x4d9E...B1c0` (owns identity 10154) | 200 / 200 | 3086 / 1073 | no | 0 | 0 | 0 | 0 |
| phone | `/report/0xbfFc...FA7F` (agent wallet of identity 166) | 200 / 200 | 977 / 2463 | no | 0 | 0 | 0 | 0 |
| phone | `/report/0xa8dc...Ff7D` (Altana wallet) | 200 / 200 | 2731 / 2747 | no | 0 | 0 | 0 | 0 |
| phone | `/report/notanaddress` | 200 / 404 (PR #11) | 988 / 1025 | no | 0 | 0 | 0 | 0 |
| phone | `/report/0x0000...0000` (zero address) | 200 / 200 | 11465 / 1019 | no | 0 | 0 | 0 | 0 |
| phone | `/report/0x8004...a432` (a contract: the identity registry) | 200 / 200 | 6856 / 6831 | no | 0 | 0 | 0 | 0 |
| phone | `/report/0x1111...1111` (EOA, no history) | 200 / 200 | 2786 / 2606 | no | 0 | 0 | 0 | 0 |
| phone | `/nope` | 404 / 404 | 887 / 1058 | no | 0 | 0 | 0 | 0 |
| desktop | `/` | 200 / 200 | 3458 / 10489 | no | 0 | 0 | 0 | 0 |
| desktop | `/setup` | 200 / 200 | 1140 / 1383 | no | 0 | 0 | 0 | 0 |
| desktop | `/report/0x4d9E...B1c0` | 200 / 200 | 1072 / 2653 | no | 0 | 0 | 0 | 0 |
| desktop | `/report/0xbfFc...FA7F` | 200 / 200 | 2575 / 2439 | no | 0 | 0 | 0 | 0 |
| desktop | `/report/0xa8dc...Ff7D` | 200 / 200 | 2754 / 1173 | no | 0 | 0 | 0 | 0 |
| desktop | `/report/notanaddress` | 200 / 404 (PR #11) | 977 / 1079 | no | 0 | 0 | 0 | 0 |
| desktop | `/report/0x0000...0000` | 200 / 200 | 981 / 1061 | no | 0 | 0 | 0 | 0 |
| desktop | `/report/0x8004...a432` | 200 / 200 | 989 / 5717 | no | 0 | 0 | 0 | 0 |
| desktop | `/report/0x1111...1111` | 200 / 200 | 961 / 2492 | no | 0 | 0 | 0 | 0 |
| desktop | `/nope` | 404 / 404 | 865 / 1102 | no | 0 | 0 | 0 | 0 |

Home "network idle" is long because Next.js prefetches the three example reports in the background. The page itself is usable at about 0.6 s (DOMContentLoaded 585 ms, load 715 ms, measured separately).

## API

| Request | Result | Time |
|---|---|---|
| `GET /api/check?address=<example 1>` | 200 JSON report | 9.4 s cold |
| `GET /api/check?address=bad` | 400 "Enter a Celo address, 0x followed by 40 hex characters." | 0.6 s |
| `GET /api/check` (no address) | 400, same message | 0.4 s |
| `GET /api/check?address=0x000...0` | Before: 200, full 11 s check, "identity could not be read". After: 400 "The zero address can't be an agent wallet." | 11.3 s / under 1 s |
| `GET /api/v1/check?address=<example 1>` | 503 "Paid checks open once Preflight's agent wallet is set up." with `missing: [PAYTO_ADDRESS, X402_API_KEY]` | 0.8 s |
| `GET /api/agent` | 200; session not set up; policy, tag `celo_29a9febc9640`, rp id and site URL all `preflights.vercel.app` | 0.6 s |

## Form

| Input | Result |
|---|---|
| empty, `abc`, `0x123` | Inline error "Enter a Celo address, 0x followed by 40 hex characters." No navigation |
| Pasted address with spaces around it | **Bug:** rejected. `maxLength={42}` cut the pasted text before the trim. Fixed in the docs PR (`maxLength={64}`) |
| Valid new address | Loading screen after 344 ms, report after 2.2 s |

## Launch Basics

| Item | Before | After |
|---|---|---|
| Favicon | 404, no icon link | `app/icon.svg` |
| Share image | none | `/opengraph-image` 1200x630 PNG on home and report pages; twitter `summary_large_image` |
| robots.txt | 404 | Allows `/`, disallows `/setup` and `/api/`, points at the sitemap |
| sitemap.xml | 404 | Home plus the three example reports |
| 404 page | Next.js default | `app/not-found.tsx` in site style with a way back |
| Error state | Next.js default | `app/error.tsx`: says nothing was paid or sent, Try again button |
| Loading state | none; 7 to 11 s blank wait on a cold report | Checking card in a Suspense boundary (`components/Checking.tsx`), first byte about 0.04 s on a local build |

## Bugs Found

| # | Bug | Severity | Status |
|---|---|---|---|
| 1 | Revoked agent keys invisible: `getKeys` drops them, so a wallet with a revoked agent key and a live root key read Live. The film's revoke beat would not have shown on the report | High | Fixed, PR #9, verified on production |
| 2 | No loading state on report pages (7 to 11 s blank wait) | High | Fixed, PR #8 |
| 3 | No favicon, share image, robots, sitemap; default 404 and error pages | Medium | Fixed, PR #8 |
| 4 | Zero address ran a full check and said the identity "could not be read" | Medium | Fixed, PR #8 |
| 5 | Raw "HTTP 429" in the payments summary | Medium | Fixed, PR #8 (plain words, code kept) |
| 6 | Pasted address with surrounding spaces rejected | Medium | Fixed in the docs PR |
| 7 | Footer said the agent "writes receipts" before the agent exists | Medium (claim ahead of build) | Fixed in the docs PR; now links `/api/agent` |
| 8 | Raw ISO time and 18-decimal CELO amounts on the report | Low | Fixed, PR #8 (JSON unchanged) |
| 9 | Placeholder "Report" card on the home page | Low | Replaced with a real "For agents" section, PR #8 |
| 10 | No LICENSE file | Low | MIT added in the docs PR, same as Contri |
| 11 | `/report/notanaddress` answers 200 with an error message, not 404 | Low | Fixed, PR #11: `notFound()` before anything streams, so the status is a real 404. The slow read moved from `loading.tsx` into a Suspense boundary in the page, so the Checking card still shows at once |
| 12 | A contract address (the registry) reads identity "Unread" after about 6 s, so Don't pay says "could not be read" rather than "this is a contract" | Low | Fixed, PR #11: `getCode` runs with the other reads. Contract code (not an EIP-7702 delegation, which Altana wallets carry) gives "This address is a smart contract, not an agent wallet" and that reason on Don't pay. If `getCode` fails, the old path runs |
| 14 | If the KeyRevoked read failed (Blockscout burst), a wallet whose only agent key was revoked read Live from its root key. Seen once on production on 30 Nov | High | Fixed, PR #12: that case now reads Unread and Don't pay, with "try again". A live agent key still reads Live, with a note |
| 13 | Blockscout rate limits (HTTP 429) during bursts leave payment history incomplete | Medium | Mitigated, PR #11: at most 4 requests in flight per host, extra requests queue, retries are jittered. A request that waits longer than its timeout fails as a timeout, which the report already treats as unread or incomplete, so the verdict still never reaches OK to pay on missing data |

## Site Rules

No purple gradients, no pill buttons (one 50% radius: the 9 px status dot), no emoji, no counters, no em dashes on any page in either pass. Hero text says what it does: "Check any Celo agent before you pay it or plug it in." Unslop polish: uppercase tracked labels removed, weights capped at 600.

## Not Run

- Real phones and in-app browsers (X, WhatsApp, Telegram): needs Oh-Jay's phone.
- Passkey flow on `/setup` beyond the first screen: needs his passkey.
- Paid check, receipt and revoke: need the funded wallet.
- Throttled mobile network test.
