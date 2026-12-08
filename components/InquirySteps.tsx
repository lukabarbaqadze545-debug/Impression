import { pick, type Lang } from "@/lib/content";

export default function InquirySteps({ lang }: { lang: Lang }) {
  const t = (en: string, ka: string) => pick(lang, en, ka);
  return (
    <div className="inquiry-steps">
      <h3>{t("What happens after you get in touch", "როგორ წარიმართება თანამშრომლობა")}</h3>
      <ol>
        <li>{t("You tell us what you want to improve.", "გვიყვებით, რისი გაუმჯობესება გსურთ.")}</li>
        <li>{t("Together we clarify the scope and priorities.", "ერთად ვაზუსტებთ სამუშაოს ფარგლებსა და პრიორიტეტებს.")}</li>
        <li>{t("You receive a proposal with a timeline and price.", "იღებთ შეთავაზებას ვადებითა და ღირებულებით.")}</li>
      </ol>
    </div>
  );
}
