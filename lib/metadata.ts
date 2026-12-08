import type { Metadata } from "next";
import { type Lang } from "./content";
export const origin = new URL(
  process.env.SITE_URL || process.env.URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? "https://" + process.env.VERCEL_PROJECT_PRODUCTION_URL
    : "https://impression.impression-studio.workers.dev"),
).origin;
export function pageMetadata(
  lang: Lang,
  path: string,
  title: string,
  description: string,
): Metadata {
  const url = "/" + lang + path;
  const social = lang === "ka" ? "/social-ka.jpg" : "/social-en.jpg";
  return {
    metadataBase: new URL(origin),
    title,
    description,
    alternates: {
      canonical: url,
      languages: {
        en: "/en" + path,
        ka: "/ka" + path,
        "x-default": "/ka" + path,
      },
    },
    openGraph: {
      type: "website",
      siteName: "IMPRESSION",
      title,
      description,
      url,
      locale: lang === "ka" ? "ka_GE" : "en_US",
      alternateLocale: [lang === "ka" ? "en_US" : "ka_GE"],
      images: [
        { url: social, width: 1200, height: 630, type: "image/jpeg", alt: lang === "ka" ? "შთაბეჭდილება — IMPRESSION" : "IMPRESSION studio" },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [social],
    },
  };
}
