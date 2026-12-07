import type { Metadata } from "next";
import { type Lang } from "./content";
export const origin =
  process.env.SITE_URL || process.env.URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? "https://" + process.env.VERCEL_PROJECT_PRODUCTION_URL
    : "http://localhost:3000");
export function pageMetadata(
  lang: Lang,
  path: string,
  title: string,
  description: string,
): Metadata {
  const url = "/" + lang + path;
  const social = lang === "ka" ? "/social.webp" : "/social-en.webp";
  return {
    metadataBase: new URL(origin),
    title,
    description,
    alternates: {
      canonical: url,
      languages: {
        en: "/en" + path,
        ka: "/ka" + path,
        "x-default": "/en" + path,
      },
    },
    openGraph: {
      type: "website",
      siteName: "IMPRESSION",
      title,
      description,
      url,
      locale: lang === "ka" ? "ka_GE" : "en_US",
      images: [
        { url: social, width: 1200, height: 630, alt: "IMPRESSION" },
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
