import type { MetadataRoute } from "next";
import { EXAMPLE_ADDRESSES } from "@/lib/examples";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE_URL}/`, changeFrequency: "weekly", priority: 1 },
    ...EXAMPLE_ADDRESSES.map((example) => ({
      url: `${SITE_URL}/report/${example.address}`,
      changeFrequency: "daily" as const,
      priority: 0.5,
    })),
  ];
}
