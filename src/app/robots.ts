import type { MetadataRoute } from "next";
import { abs } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/yonetim", "/*/bayi-paneli", "/*/dealer-portal", "/*/teklif-listesi", "/*/quote-list"] }],
    sitemap: abs("/sitemap.xml"),
  };
}
