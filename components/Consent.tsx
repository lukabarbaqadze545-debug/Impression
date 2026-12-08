"use client";

import { useRef, useSyncExternalStore } from "react";
import Link from "next/link";
import { analyticsEnabled, consentChange, consentCookie, readChoice } from "@/lib/analytics";
import { pick, type Lang } from "@/lib/content";

function subscribe(listener: () => void) {
  window.addEventListener(consentChange, listener);
  return () => window.removeEventListener(consentChange, listener);
}

export function ConsentSettingsButton({ lang }: { lang: Lang }) {
  const ready = useSyncExternalStore(subscribe, () => true, () => false);
  return <button type="button" aria-haspopup="dialog" aria-controls="consent-dialog" disabled={!ready}
    onClick={() => document.querySelector<HTMLDialogElement>("#consent-dialog")?.showModal()}>
    {pick(lang, "Cookie settings", "Cookie-ების პარამეტრები")}
  </button>;
}

export default function Consent({ lang }: { lang: Lang }) {
  const t = (en: string, ka: string) => pick(lang, en, ka);
  const choice = useSyncExternalStore(subscribe, () => readChoice(document.cookie), () => "loading" as const);
  const dialog = useRef<HTMLDialogElement>(null);

  function save(value: "granted" | "denied") {
    const secure = location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${consentCookie}=${value}; Path=/; Max-Age=15552000; SameSite=Lax${secure}`;
    if (value === "denied") {
      try { sessionStorage.removeItem("impression_campaign"); } catch {}
    }
    window.dispatchEvent(new Event(consentChange));
    dialog.current?.close();
  }

  const accept = t("Accept all", "ყველას მიღება");
  const reject = t("Reject optional", "არასავალდებულოს უარყოფა");
  const settings = t("Settings", "პარამეტრები");
  const privacy = <Link href={`/${lang}/privacy`}>{t("Privacy policy", "კონფიდენციალურობის პოლიტიკა")}</Link>;
  return <>
    {analyticsEnabled && choice === null && (
      <section className="consent-banner" aria-label={t("Cookies and analytics", "Cookie-ები და ანალიტიკა")}>
        <div className="wrap consent-inner">
          <p>{t("Allow optional analytics to help us improve the site. You can change your choice at any time.", "სურვილის შემთხვევაში ჩართეთ ანალიტიკა, რომ საიტის გაუმჯობესებაში დაგვეხმაროთ. არჩევანის შეცვლა ნებისმიერ დროს შეგიძლიათ.")}</p>
          <div className="consent-actions">
            <button type="button" className="btn primary" onClick={() => save("granted")}>{accept}</button>
            <button type="button" className="btn secondary" onClick={() => save("denied")}>{reject}</button>
            <button type="button" className="btn secondary" onClick={() => dialog.current?.showModal()}>{settings}</button>
          </div>
        </div>
      </section>
    )}
    <dialog id="consent-dialog" className="consent-dialog" ref={dialog} aria-labelledby="consent-title">
      <h2 id="consent-title">{t("Privacy preferences", "კონფიდენციალურობის პარამეტრები")}</h2>
      <p>{analyticsEnabled
        ? t("Optional analytics counts visits and actions. Your name, email and inquiry contents are excluded.", "არასავალდებულო ანალიტიკა ითვლის ვიზიტებსა და მოქმედებებს. სახელი, ელფოსტა და განაცხადის შინაარსი ანალიტიკაში არ იგზავნება.")
        : t("Optional analytics and advertising trackers are off.", "არასავალდებულო ანალიტიკა და სარეკლამო ტრეკერები გამორთულია.")}</p>
      {analyticsEnabled && <p role="status">{choice === "granted"
        ? t("Analytics is allowed.", "ანალიტიკა დაშვებულია.")
        : t("Analytics is off.", "ანალიტიკა გამორთულია.")}</p>}
      <p>{privacy}</p>
      <div className="consent-actions">
        {analyticsEnabled && <>
          <button type="button" className="btn primary" onClick={() => save("granted")}>{accept}</button>
          <button type="button" className="btn secondary" onClick={() => save("denied")}>{reject}</button>
        </>}
        <button type="button" className="btn secondary" onClick={() => dialog.current?.close()}>{t("Close", "დახურვა")}</button>
      </div>
    </dialog>
  </>;
}
