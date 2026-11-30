import Link from "next/link";

export default function NotFound() {
  return (
    <main>
      <h1>Page not found</h1>
      <p className="lede">There is nothing at this address. To check an agent, paste its wallet address on the home page.</p>
      <p className="links">
        <Link href="/">Check an agent</Link>
      </p>
    </main>
  );
}
