import type { MetadataRoute } from "next";
import { locales, projects } from "@/lib/content";
import { origin } from "@/lib/metadata";
export default function sitemap(): MetadataRoute.Sitemap {
  return locales.flatMap((lang) =>
    ["", "/contact", "/privacy", ...projects.map((s) => "/work/" + s)].map((path) => ({
      url: origin + "/" + lang + path,
      alternates: {
        languages: { en: origin + "/en" + path, ka: origin + "/ka" + path, "x-default": origin + "/ka" + path },
      },
    })),
  );
}
