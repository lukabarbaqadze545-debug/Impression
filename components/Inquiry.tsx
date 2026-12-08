"use client";
import ContactVerification from "./ContactVerification";
import Link from "next/link";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { getServices, pick, type Lang } from "@/lib/content";
import { budgetLabel, budgetOptions, defaultBudget, goals, goalLabel, minDescriptionLength } from "@/lib/inquiry";
import { inquiryAccepted } from "@/lib/analytics";
export default function Inquiry({ lang, compact = false, sendingEnabled: initialSending, siteKey: initialSiteKey, contactEmail }: {
  lang: Lang;
  compact?: boolean;
  sendingEnabled: boolean;
  siteKey?: string;
  contactEmail?: string;
}) {
  const t = (en: string, ka: string) => pick(lang, en, ka);
  const budgetField = t("Estimated budget (GEL)", "სავარაუდო ბიუჯეტი (ლარი)");
  const deliveryNoteId = useId();
  const privacyNoteId = useId();
  const [status, setStatus] = useState("");
  const [delivery, setDelivery] = useState<{ enabled: boolean; siteKey?: string }>();
  const formRef = useRef<HTMLFormElement>(null);
  const checking = !initialSending && delivery === undefined;
  const sendingEnabled = delivery?.enabled ?? initialSending;
  const siteKey = delivery?.siteKey ?? initialSiteKey;
  const busy = useRef(false);
  const identity = useRef({ key: "", id: "" });
  const select = useRef<HTMLSelectElement>(null);
  const goal = useRef<HTMLSelectElement>(null);
  const services = getServices(lang);
  useEffect(() => {
    if (initialSending || !formRef.current) return;
    const controller = new AbortController();
    async function checkDelivery() {
      try {
        const response = await fetch("/api/inquiry", {
          cache: "no-store",
          signal: AbortSignal.any([controller.signal, AbortSignal.timeout(4000)]),
        });
        const value = response.ok ? await response.json() : null;
        if (!controller.signal.aborted) setDelivery({
          enabled: value?.enabled !== false,
          siteKey: typeof value?.siteKey === "string" ? value.siteKey : undefined,
        });
      } catch {
        if (!controller.signal.aborted) setDelivery({ enabled: true });
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      void checkDelivery();
    }, { rootMargin: "160px" });
    observer.observe(formRef.current);
    return () => { observer.disconnect(); controller.abort(); };
  }, [initialSending]);
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const value = params.get("service");
    const objective = params.get("goal");
    if (objective && goal.current && goalLabel(objective, lang))
      goal.current.value = objective;
    if (
      value &&
      select.current &&
      Array.from(select.current.options).some((o) => o.value === value)
    )
      select.current.value = value;
  }, [lang]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current || checking) return;
    const form = event.currentTarget;
    if (!sendingEnabled) {
      openEmail(form);
      return;
    }
    const fields = Object.fromEntries(new FormData(form));
    const verification = String(fields["cf-turnstile-response"] ?? "");
    delete fields["cf-turnstile-response"];
    if (siteKey && !verification) {
      setStatus("verification");
      return;
    }
    const key = JSON.stringify(fields);
    if (identity.current.key !== key)
      identity.current = { key, id: crypto.randomUUID() };
    busy.current = true;
    setStatus("sending");
    try {
      const r = await fetch("/api/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...fields,
          verification,
          lang,
          submissionId: identity.current.id,
        }),
      });
      const result = await r.json();
      if (r.ok && result.code === "accepted") {
        form.reset();
        identity.current = { key: "", id: "" };
        setStatus("accepted");
        window.dispatchEvent(new Event(inquiryAccepted));
      } else
        setStatus(
          ["invalid", "limited", "unconfigured", "verification", "retry"].includes(result.code)
            ? result.code
            : "failed",
        );
    } catch {
      setStatus("failed");
    } finally {
      busy.current = false;
      if (siteKey) form.dispatchEvent(new Event("contact-verification-reset"));
    }
  }
  function inquirySummary(form: HTMLFormElement) {
    const fields = new FormData(form);
    const value = (name: string) => String(fields.get(name) ?? "").trim();
    const summary = [
      t("IMPRESSION — Project brief", "შთაბეჭდილება — პროექტის განაცხადი"),
      "",
      [t("Full name", "სახელი და გვარი"), value("name")],
      [t("Company", "კომპანია"), value("company")],
      [t("Email", "ელფოსტა"), value("email")],
      [t("Company website", "კომპანიის ვებსაიტი"), value("companyWebsite")],
      [t("Service", "სერვისი"), services.find(s => s.id === value("service"))?.title],
      [t("Main goal", "მთავარი მიზანი"), goalLabel(value("goal"), lang)],
      [budgetField, budgetLabel(value("budget"), lang)],
      [t("Desired deadline", "სასურველი ვადა"), value("deadline")],
      "",
      t("Project description", "პროექტის აღწერა"),
      value("description"),
    ].map(line => Array.isArray(line) ? line[0] + ": " + (line[1] || "—") : line);
    return summary.join("\n");
  }

  function downloadBrief(form: HTMLFormElement) {
    if (!form.reportValidity()) return;
    const url = URL.createObjectURL(new Blob([inquirySummary(form)], {type:"text/plain;charset=utf-8"}));
    const link = document.createElement("a");
    link.href = url;
    link.download = "impression-project-brief.txt";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function openEmail(form: HTMLFormElement) {
    if (!contactEmail || !form.reportValidity()) return;
    const subject = encodeURIComponent(t("IMPRESSION inquiry", "განაცხადი — შთაბეჭდილება"));
    const body = encodeURIComponent(inquirySummary(form));
    if (body.length > 1800) {
      setStatus("emailLong");
      return;
    }
    window.location.assign(`mailto:${contactEmail}?subject=${subject}&body=${body}`);
  }

  const offerEmail = Boolean(contactEmail) && (
    !sendingEnabled || ["unconfigured", "failed", "verification", "limited", "emailLong"].includes(status)
  );
  const messages: Record<string, string> = {
    emailLong: t(
      "Download your brief and attach it to an email so the full text reaches us.",
      "ტექსტის სრულად გამოსაგზავნად ჩამოტვირთეთ განაცხადი და მიამაგრეთ ელფოსტას.",
    ),
    sending: t("Sending…", "იგზავნება…"),
    accepted: t(
      "Your inquiry was accepted for email delivery. Thank you.",
      "ელფოსტის სერვისმა თქვენი განაცხადი გასაგზავნად მიიღო. გმადლობთ.",
    ),
    verification: t(
      "Complete the security check before sending. Reload the page if it does not appear.",
      "გაგზავნამდე გაიარეთ უსაფრთხოების შემოწმება. თუ ის არ გამოჩნდა, განაახლეთ გვერდი.",
    ),
    invalid: t(
      "Please check the details and try again.",
      "გადაამოწმეთ შევსებული ველები და კვლავ სცადეთ.",
    ),
    limited: t(
      "Too many attempts. Your entries are still here. Please try again shortly.",
      "მცდელობების რაოდენობა ამოიწურა. შევსებული ველები შენარჩუნებულია. სცადეთ ცოტა ხანში.",
    ),
    retry: t(
      "This inquiry is still being processed. Wait a moment and retry to check its status.",
      "განაცხადი ჯერ მუშავდება. ცოტა ხანს დაელოდეთ და სტატუსის შესამოწმებლად კვლავ სცადეთ.",
    ),
    unconfigured: t(
      "Email delivery is not configured yet. Your inquiry has not been sent.",
      "ელფოსტის სერვისი ჯერ არ არის გამართული. თქვენი განაცხადი არ გაგზავნილა.",
    ),
    failed: t(
      "We could not confirm delivery. Your details are still here so you can retry.",
      "გაგზავნა ვერ დადასტურდა. შევსებული ველები შენარჩუნებულია და შეგიძლიათ კვლავ სცადოთ.",
    ),
  };
  return (
    <form ref={formRef} method="post" onSubmit={submit} className="inquiry-form" aria-describedby={sendingEnabled || checking ? privacyNoteId : `${deliveryNoteId} ${privacyNoteId}`}>
      {!sendingEnabled && !checking && (
        <p className="delivery-note wide" id={deliveryNoteId}>
          {contactEmail
            ? t("Send your inquiry from your email app. We’ll prepare the draft for you.", "განაცხადი ელფოსტის აპიდან გამოგვიგზავნეთ. წერილის ტექსტს ფორმა თავად მოამზადებს.")
            : t("Online inquiries are temporarily unavailable. You can save a copy of your brief below.", "განაცხადის გაგზავნა დროებით მიუწვდომელია. შევსებული განაცხადის ასლი შეგიძლიათ ჩამოტვირთოთ.")}
        </p>
      )}
      <label>
        {t("Full name", "სახელი და გვარი")} *
        <input
          required
          name="name"
          autoComplete="name"
          minLength={2}
          maxLength={100}
        />
      </label>
      <label>
        {t("Company name", "კომპანიის დასახელება")}
        <input name="company" autoComplete="organization" maxLength={150} />
      </label>
      <label className="wide">
        {t("Email", "ელფოსტა")} *
        <input
          required
          name="email"
          type="email"
          autoComplete="email"
          maxLength={254}
        />
      </label>
      {compact && <label className="wide">
        {t("Company website (optional)", "კომპანიის ვებსაიტი (არასავალდებულო)")}
        <input name="companyWebsite" type="url" inputMode="url" autoComplete="url" maxLength={500} />
      </label>}
      <label className={compact ? "wide" : undefined}>
        {compact ? t("Area of interest", "დაინტერესების მიმართულება") : t("Service", "სერვისი")}
        <select name="service" ref={select} defaultValue="">
          <option value="">
            {t("Not decided yet", "ჯერ არ გადამიწყვეტია")}
          </option>
          {services.map((s) => (
            <option key={s.id} value={s.id}>
              {s.title}
            </option>
          ))}
        </select>
      </label>
      <label className={compact ? "wide" : undefined}>
        {budgetField}
        <select name="budget" defaultValue={defaultBudget}>
          {budgetOptions.map(option => (
            <option value={option.value} key={option.value}>
              {option[lang]}
            </option>
          ))}
        </select>
      </label>
      {compact ? <>
        <input type="hidden" name="goal" value="" />
        <input type="hidden" name="deadline" value="" />
      </> : <>
      <label className="wide">
        {t("Main goal", "მთავარი მიზანი")}
        <select name="goal" ref={goal} defaultValue="">
          <option value="">{t("Choose a goal", "აირჩიეთ მიზანი")}</option>
          {Object.keys(goals).map(id => <option key={id} value={id}>{goalLabel(id, lang)}</option>)}
        </select>
      </label>
      <label className="wide">
        {t("Desired deadline", "სასურველი ვადა")}
        <input name="deadline" type="date" />
      </label>
      </>}
      <label className="wide">
        {t("Project description", "პროექტის აღწერა")} *
        <textarea
          required
          name="description"
          rows={4}
          minLength={minDescriptionLength}
          maxLength={4000}
          placeholder={t(
            "What would you like to improve?",
            "რის გაუმჯობესებას გეგმავთ?",
          )}
        />
      </label>
      <label hidden aria-hidden="true">
        Website
        <input name="website" tabIndex={-1} autoComplete="off" />
      </label>
      {sendingEnabled && siteKey && <ContactVerification siteKey={siteKey} lang={lang} />}
      <p className="privacy-note wide" id={privacyNoteId}>
        {sendingEnabled || checking
          ? t("We use your details to respond. Resend handles email delivery.", "მონაცემებს თქვენს განაცხადზე საპასუხოდ ვიყენებთ. წერილს Resend აგზავნის.")
          : t("Your entries stay on this page until you download the brief or send it from your email app.", "მონაცემები ამ გვერდზე რჩება, სანამ განაცხადს ჩამოტვირთავთ ან ელფოსტის აპიდან გააგზავნით.")}{" "}
        <Link href={`/${lang}/privacy`}>{t("Privacy policy", "კონფიდენციალურობის პოლიტიკა")}</Link>
      </p>
      <div className="form-bottom wide">
        {(sendingEnabled || checking) && <button
          className="btn primary"
          disabled={status === "sending" || checking}
          type="submit"
        >
          {checking
            ? t("Checking availability…", "მოწმდება გაგზავნის მდგომარეობა…")
            : status === "sending"
            ? messages.sending
            : t("Send inquiry", "განაცხადის გაგზავნა")}{" "}
          <span aria-hidden="true">+</span>
        </button>}
        {!sendingEnabled && !checking && offerEmail && (
          <button className="btn primary" type="submit" data-analytics-contact>
            {t("Open inquiry in email app", "განაცხადის ელფოსტაში გახსნა")}
          </button>
        )}
        <button className="btn brief-download" type="button" onClick={event => {
          const form = event.currentTarget.form;
          if (form) downloadBrief(form);
        }}>{t("Download brief", "განაცხადის ჩამოტვირთვა")}</button>
        <small>{t("* Required fields", "* აუცილებელი ველები")}</small>
      </div>
      {offerEmail && (sendingEnabled || status === "emailLong") && (
        <div className="form-bottom wide">
          {status === "emailLong" ? (
            <a className="btn brief-download" href={"mailto:" + contactEmail}>
              {t("Open email app", "ელფოსტის გახსნა")}
            </a>
          ) : (
            <button className="btn brief-download" type="button" data-analytics-contact onClick={event => {
              const form = event.currentTarget.form;
              if (form) openEmail(form);
            }}>{t("Open inquiry in email app", "განაცხადის ელფოსტაში გახსნა")}</button>
          )}
        </div>
      )}
      <p className="form-message wide" role="status" aria-live="polite">
        {messages[status]}
      </p>
    </form>
  );
}
