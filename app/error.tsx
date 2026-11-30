"use client";

import Link from "next/link";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main>
      <h1>The check could not finish</h1>
      <p className="lede">
        One of the Celo data sources failed while this page loaded. Nothing was paid and nothing was sent. Try again in a
        minute.
      </p>
      <div className="form-row">
        <button type="button" onClick={() => reset()}>
          Try again
        </button>
      </div>
      <p className="links">
        <Link href="/">Back to the home page</Link>
      </p>
    </main>
  );
}
