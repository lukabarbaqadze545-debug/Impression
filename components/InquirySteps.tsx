import { pick, type Lang } from "@/lib/content";

export default function InquirySteps({ lang, heading: Heading = "h3" }: { lang: Lang; heading?: "h2" | "h3" }) {
  const t = (en: string, ka: string) => pick(lang, en, ka);
  return (
    <div className="inquiry-steps">
      <Heading>{t("What happens after you get in touch", "როგორ წარიმართება თანამშრომლობა")}</Heading>
      <ol>
        <li>{t("You tell us what you want to improve.", "გვიყვებით, რისი გაუმჯობესება გსურთ.")}</li>
        <li>{t("Together we clarify the scope and priorities.", "ერთად ვაზუსტებთ სამუშაოს ფარგლებსა და პრიორიტეტებს.")}</li>
        <li>{t("You receive a proposal with a timeline and price.", "იღებთ შეთავაზებას ვადებითა და ღირებულებით.")}</li>
      </ol>
    </div>
  );
}
