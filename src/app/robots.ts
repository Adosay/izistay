import type { MetadataRoute } from "next";
import { getCanonicalSiteUrl } from "@/lib/siteUrl";

export default function robots(): MetadataRoute.Robots {
  const base = getCanonicalSiteUrl();
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/stay/"],
        disallow: ["/admin", "/dashboard", "/api/"],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
