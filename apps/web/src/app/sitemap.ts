import { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.PUBLIC_URL || "http://localhost:3000";
  return [
    { url: base, lastModified: new Date(), changeFrequency: "daily", priority: 1 },
    { url: `${base}/blog`, lastModified: new Date(), changeFrequency: "daily", priority: 0.8 },
    { url: `${base}/oraculos/mapa-astral`, lastModified: new Date(), priority: 0.7 },
    { url: `${base}/oraculos/taro`, lastModified: new Date(), priority: 0.7 },
    { url: `${base}/oraculos/numerologia`, lastModified: new Date(), priority: 0.7 },
    { url: `${base}/oraculos/lua`, lastModified: new Date(), priority: 0.7 },
    { url: `${base}/feed`, lastModified: new Date(), priority: 0.6 },
  ];
}
