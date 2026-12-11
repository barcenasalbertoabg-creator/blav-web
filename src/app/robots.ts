import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/studio", "/api/"] }],
    sitemap: "https://blav.com.mx/sitemap.xml",
    host: "https://blav.com.mx",
  };
}
