/** Public origin of the site, for metadata, robots and the sitemap. */
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, "") || "https://preflights.vercel.app";

export const SITE_TAGLINE = "Check any Celo agent before you pay it or plug it in.";
