import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { SITE_TAGLINE, SITE_URL } from "@/lib/site";


export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Preflight",
  description: SITE_TAGLINE,
  openGraph: {
    title: "Preflight",
    description: SITE_TAGLINE,
    url: SITE_URL,
    siteName: "Preflight",
    type: "website",
  },
  twitter: { card: "summary_large_image", title: "Preflight", description: SITE_TAGLINE },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="wrap">
          <p className="wordmark">
            <Link href="/">Preflight</Link>
          </p>
          {children}
          <footer>Celo mainnet, chain 42220. Checks are read only. Preflight&apos;s own agent writes receipts from its Altana wallet, under a capped key its owner can revoke.</footer>
        </div>
      </body>
    </html>
  );
}
