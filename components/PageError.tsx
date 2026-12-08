import Link from "next/link";
import { pick, type Lang } from "@/lib/content";

export default function PageError({ lang, retry }: { lang: Lang; retry?: () => void }) {
  const t = (en: string, ka: string) => pick(lang, en, ka);
  return (
    <main id="main" className="wrap section-pad page-error">
      <p className="eyebrow">{retry ? "500" : "404"}</p>
      <h1>{retry ? t("This page couldn’t load.", "გვერდი ვერ ჩაიტვირთა.") : t("Page not found.", "გვერდი ვერ მოიძებნა.")}</h1>
      <div className="consent-actions">
        {retry && <button className="btn primary" type="button" onClick={retry}>{t("Try again", "ხელახლა ცდა")}</button>}
        <Link className="btn secondary" href={`/${lang}`}>{t("Home", "მთავარი გვერდი")}</Link>
        <Link className="btn secondary" href={`/${lang}/contact`}>{t("Contact", "კონტაქტი")}</Link>
      </div>
    </main>
  );
}
