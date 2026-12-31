import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

// Written once, when the site is built.
export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
