export default function Loading() {
  return (
    <main aria-busy="true">
      <h1>Check any Celo agent before you pay it or plug it in.</h1>
      <article className="card" role="status">
        <p className="kicker">Checking</p>
        <p>Reading Celo mainnet: the ERC-8004 registry, the Altana Keystore and 30 days of payments.</p>
        <p className="muted">A first check can take about 10 seconds.</p>
      </article>
    </main>
  );
}
