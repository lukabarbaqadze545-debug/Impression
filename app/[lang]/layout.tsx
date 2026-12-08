import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import Header from "@/components/Header";
import Brand from "@/components/Brand";
import Link from "next/link";
import Motion from "@/components/Motion";
import Consent, { ConsentSettingsButton } from "@/components/Consent";
import SiteAnalytics from "@/components/SiteAnalytics";
import { analyticsEnabled } from "@/lib/analytics";
import { locales, pick } from "@/lib/content";
import "../globals.css";
export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}
export const dynamicParams = false;
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};
export const metadata: Metadata = {
  icons: {
    icon: { url: "/impression-icon.png", sizes: "96x96", type: "image/png" },
  },
};
export default async function Layout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (lang !== "en" && lang !== "ka") notFound();
  return (
    <html lang={lang}>
      <body>
        <a className="skip" href="#main">
          {pick(lang, "Skip to content", "ძირითად შინაარსზე გადასვლა")}
        </a>
        <Header lang={lang} />
        <Consent lang={lang} />
        {children}
        <footer>
          <div className="wrap footer-inner">
            <Brand lang={lang} />
            <Link href={"/" + lang + "/contact"}>{pick(lang, "Contact", "კონტაქტი")}</Link>
            <Link href={"/" + lang + "/privacy"}>{pick(lang, "Privacy policy", "კონფიდენციალურობის პოლიტიკა")}</Link>
            <ConsentSettingsButton lang={lang} />
            <a href="#main">
              {pick(lang, "Back to top", "დასაწყისში დაბრუნება")} ↑
            </a>
          </div>
        </footer>
        <Motion />
        {analyticsEnabled && <SiteAnalytics />}
      </body>
    </html>
  );
}
