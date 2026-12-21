import type { MetadataRoute } from "next";
import { site } from "@/config/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const languages = { uz: `${site.url}/`, ru: `${site.url}/ru`, en: `${site.url}/en` };
  return [
    { url: `${site.url}/`, changeFrequency: "monthly", priority: 1, alternates: { languages } },
    { url: `${site.url}/ru`, changeFrequency: "monthly", priority: 0.9, alternates: { languages } },
    { url: `${site.url}/en`, changeFrequency: "monthly", priority: 0.8, alternates: { languages } },
  ];
}
