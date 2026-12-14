import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const base = process.env.PUBLIC_URL || "http://localhost:3000";
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/grimorio/", "/painel/"],
    },
    sitemap: `${base}/sitemap.xml`,
  };
}
