# Demo Script (Sat 5 Dec, 60 to 90 Seconds)

Narrated by Oh-Jay in his own voice. Real screens only, recorded on his phone. Product on screen in the first 10 seconds. About 2.4 words a second, so each block's words fit its time.

**Before recording**
- Agent wallet created, funded, granted and registered (`docs/oh-jay-todo.md` steps 1 to 4). `/api/agent` shows the session **Live**.
- Pick one outside Altana agent wallet that reads **Live** today (the third example on the home page did on 30 Nov). Re-check it that morning.
- Open these tabs in order: the home page, the report for the outside wallet, `/setup`, the report for Preflight's own agent wallet, `/api/v1/check?address=<any wallet>`.
- Turn on Do Not Disturb. Nothing secret on screen: never open Vercel's environment variables while recording.

| Time | On screen | Voice |
|---|---|---|
| 0 to 10 s | Home page. Paste the outside agent's wallet, tap **Run check**. The report opens with its verdict | "Before my agent pays another agent, it asks Preflight. One wallet in, one answer out." |
| 10 to 25 s | Scroll the report: **Who is it**, **Can it be stopped**, **Has anyone real paid it**, each with its status dot | "Is it registered on ERC-8004. Can its Altana key be stopped. And did real wallets pay it, or only wallets it funded itself." |
| 25 to 40 s | `/setup`: the agent's key with its limits: one allowed call, 0.25 USDC a day, expiry 14 Dec. Then the report for Preflight's own wallet: agent key **Live** | "Preflight runs on Altana too. My passkey is the admin. The agent's key can do one thing, under a daily cap, and it expires." |
| 40 to 60 s | On `/setup`, tap **Revoke** and approve with the passkey. Show the transaction on Celoscan. Refresh Preflight's report on its own wallet: **The agent is stopped**, **Don't pay** | "Now I revoke it. One transaction, signed with my passkey. Preflight checks itself: stopped, don't pay." |
| 60 to 72 s | Open `/api/v1/check?...`: the 503 reply, "Preflight's agent is stopped ... You have not been charged." | "A new paid request comes in. The agent refuses before asking for money. Nobody is charged." |
| 72 to 85 s | Back to the home page, URL visible | "Two cents a check over x402, or free on the page. Preflight: check any Celo agent before you pay it." |

**After recording:** grant a new session (todo step 3 again) and update the two Vercel values, so Preflight stays live through judging.

**Backup take:** record one take on Fri 4 Dec of the first 40 seconds only, in case filming day breaks.

**Check before using the cut:** the verdict for the outside wallet in the film matches what the live page shows that day; the revoke hash in the film is the one in `form.md`.
