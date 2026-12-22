import type { MetadataRoute } from "next";
import { indexable, site } from "@/config/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: indexable ? { userAgent: "*", allow: "/", disallow: ["/api/", "/admin"] } : { userAgent: "*", disallow: "/" },
    sitemap: `${site.url}/sitemap.xml`,
  };
}
