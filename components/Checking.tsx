export function Checking() {
  return (
    <article className="card" role="status" aria-busy="true">
      <p className="kicker">Checking</p>
      <p>Reading Celo mainnet: the ERC-8004 registry, the Altana Keystore and 30 days of payments.</p>
      <p className="muted">A first check can take about 10 seconds.</p>
    </article>
  );
}
