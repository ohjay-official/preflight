import Link from "next/link";
import { AddressForm } from "@/components/AddressForm";
import { EXAMPLE_ADDRESSES } from "@/lib/examples";

export default function HomePage() {
  return (
    <main>
      <h1>Check any Celo agent before you pay it or plug it in.</h1>
      <p className="lede">
        Paste an agent wallet address. Preflight reads Celo mainnet and returns one verdict: OK to
        pay, Small amounts only, or Don&apos;t pay. The checks are fixed rules. There is no score out of
        100.
      </p>
      <AddressForm />
      <section className="examples" aria-labelledby="examples-heading">
        <h2 id="examples-heading">Examples from Celo mainnet</h2>
        <p>These three addresses were read on 27 Nov 2026. The report checks them again.</p>
        <ul>
          {EXAMPLE_ADDRESSES.map((example) => (
            <li key={example.address}>
              <Link href={`/report/${example.address}`}>{example.address}</Link>
              <p>{example.label}</p>
            </li>
          ))}
        </ul>
      </section>
      <section className="card" aria-labelledby="agents-heading">
        <h2 id="agents-heading">For agents</h2>
        <p>The same report is JSON at one URL. No key, no signup.</p>
        <p className="mono">GET /api/check?address=0x...</p>
        <p className="muted">
          A paid route at $0.02 per check over x402 is built and opens once Preflight&apos;s own Altana wallet is set up.
          Its live state is at <a href="/api/agent">/api/agent</a>.
        </p>
      </section>
      <section className="rules" id="rules">
        <h2>How the verdict is chosen</h2>
        <p>Don&apos;t pay if no ERC-8004 identity is found, or if the keystore has no live key.</p>
        <p>
          Small amounts only if those two pass, but fewer than two distinct payers paid in 30 days, a
          funding link was found, or the payment history is missing or incomplete.
        </p>
        <p>
          OK to pay only when the identity is registered, a key is live, at least two distinct payers
          paid in the last 30 days, and no funding link was found.
        </p>
        <p>A missing funding link is reported as &quot;No funding link found.&quot;</p>
      </section>
    </main>
  );
}
