import type { MetadataRoute } from "next";
import { getAppUrl } from "@/lib/config";
export default function robots(): MetadataRoute.Robots {
  const base = getAppUrl();
  return { rules: [{ userAgent: "*", allow: "/", disallow: ["/app", "/api"] }], sitemap: `${base}/sitemap.xml`, host: base };
}
