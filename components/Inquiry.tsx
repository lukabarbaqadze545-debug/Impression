"use client";
import ContactVerification from "./ContactVerification";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { getServices, pick, type Lang } from "@/lib/content";
import { budgetValues, budgetLabels, goals, goalLabel } from "@/lib/inquiry";
export default function Inquiry({ lang, compact = false, siteKey }: {
  lang: Lang;
  compact?: boolean;
  siteKey?: string;
}) {
  const t = (en: string, ka: string) => pick(lang, en, ka);
  const [status, setStatus] = useState("");
  const busy = useRef(false);
  const identity = useRef({ key: "", id: "" });
  const select = useRef<HTMLSelectElement>(null);
  const goal = useRef<HTMLSelectElement>(null);
  const services = getServices(lang);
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
    if (busy.current) return;
    const form = event.currentTarget;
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
      } else
        setStatus(
          ["invalid", "limited", "unconfigured", "verification"].includes(result.code)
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
  function downloadBrief(form: HTMLFormElement) {
    if (!form.reportValidity()) return;
    const fields = new FormData(form);
    const value = (name: string) => String(fields.get(name) ?? "").trim();
    const budgetIndex = budgetValues.findIndex(option => option === value("budget"));
    const summary = [
      t("IMPRESSION — Project brief", "შთაბეჭდილება — პროექტის განაცხადი"),
      "",
      [t("Full name", "სახელი და გვარი"), value("name")],
      [t("Company", "კომპანია"), value("company")],
      [t("Email", "ელფოსტა"), value("email")],
      [t("Company website", "კომპანიის ვებსაიტი"), value("companyWebsite")],
      [t("Service", "სერვისი"), services.find(s => s.id === value("service"))?.title],
      [t("Main goal", "მთავარი მიზანი"), goalLabel(value("goal"), lang)],
      [t("Estimated budget (USD)", "სავარაუდო ბიუჯეტი (USD)"),
        form.querySelector<HTMLSelectElement>("[name=budget]")?.options[budgetIndex]?.text],
      [t("Desired deadline", "სასურველი ვადა"), value("deadline")],
      "",
      t("Project description", "პროექტის აღწერა"),
      value("description"),
    ].map(line => Array.isArray(line) ? line[0] + ": " + (line[1] || "—") : line);
    const url = URL.createObjectURL(new Blob([summary.join("\n")], {type:"text/plain;charset=utf-8"}));
    const link = document.createElement("a");
    link.href = url;
    link.download = "impression-project-brief.txt";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const messages: Record<string, string> = {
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
      "Too many attempts. Please try again in 15 minutes.",
      "მცდელობების რაოდენობა ამოიწურა. სცადეთ 15 წუთში.",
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
    <form onSubmit={submit} className="inquiry-form">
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
        {t("Company name", "კომპანიის დასახელება")}{compact ? " *" : ""}
        <input required={compact} name="company" autoComplete="organization" maxLength={150} />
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
        <input name="companyWebsite" type="url" autoComplete="url" maxLength={500} placeholder="https://" />
      </label>}
      <label className={compact ? "wide" : undefined}>
        {compact ? t("Area of interest", "დაინტერესების მიმართულება") : t("Service", "სერვისი")} *
        <select name="service" ref={select} defaultValue="" required>
          <option value="" disabled>
            {t("Select a service", "აირჩიეთ სერვისი")}
          </option>
          {services.map((s) => (
            <option key={s.id} value={s.id}>
              {s.title}
            </option>
          ))}
        </select>
      </label>
      {compact ? <>
        <input type="hidden" name="budget" value="undecided" />
        <input type="hidden" name="goal" value="" />
        <input type="hidden" name="deadline" value="" />
      </> : <>
      <label>
        {t("Estimated budget (USD)", "სავარაუდო ბიუჯეტი (USD)")}
        <select name="budget" defaultValue="undecided">
          {budgetValues.map((v, i) => (
            <option value={v} key={v}>
              {i === 0 && lang === "ka"
                ? "შევათანხმებთ"
                : lang === "ka" && i === 1
                  ? "$5,000-მდე"
                  : budgetLabels[i]}
            </option>
          ))}
        </select>
      </label>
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
          minLength={20}
          maxLength={4000}
          placeholder={t(
            "What would you like to build? (20 characters minimum)",
            "რის შექმნას გეგმავთ? (მინიმუმ 20 სიმბოლო)",
          )}
        />
      </label>
      <label hidden aria-hidden="true">
        Website
        <input name="website" tabIndex={-1} autoComplete="off" />
      </label>
      {siteKey && <ContactVerification siteKey={siteKey} lang={lang} />}
      <p className="privacy-note wide">
        {t("Your details are sent through our email provider so we can reply.", "თქვენი მონაცემები საპასუხო კომუნიკაციისთვის ელფოსტის სერვისით იგზავნება.")}
      </p>
      <div className="form-bottom wide">
        <button
          className="btn primary"
          disabled={status === "sending"}
          type="submit"
        >
          {status === "sending"
            ? messages.sending
            : t("Send inquiry", "განაცხადის გაგზავნა")}{" "}
          <span aria-hidden="true">+</span>
        </button>
        <button className="btn brief-download" type="button" onClick={event => {
          const form = event.currentTarget.form;
          if (form) downloadBrief(form);
        }}>{t("Download brief", "განაცხადის ჩამოტვირთვა")}</button>
        <small>{t("* Required fields", "* აუცილებელი ველები")}</small>
      </div>
      <p className="form-message wide" role="status" aria-live="polite">
        {messages[status]}
      </p>
    </form>
  );
}
