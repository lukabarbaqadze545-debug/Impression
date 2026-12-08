import DesignComparison from "./DesignComparison";
import ConversionStudy from "./ConversionStudy";
import { pick, type Lang } from "@/lib/content";

export default function BusinessValue({ lang }: { lang: Lang }) {
  const t = (en: string, ka: string) => pick(lang, en, ka);
  const changes = [
    [t("The offer gets lost in the first screen.", "პირველივე ეკრანზე შეთავაზება იკარგება."),
     t("The visitor understands what you offer.", "ვიზიტორი მაშინვე ხვდება, რას სთავაზობთ.")],
    [t("The visitor has few reasons to trust the offer.", "ვიზიტორს ნდობისთვის საკმარისი საფუძველი არ აქვს."),
     t("Real examples show what the product can do.", "რეალური მაგალითები პროდუქტის შესაძლებლობებს აჩვენებს.")],
    [t("Contact details are hard to find on mobile.", "მობილურიდან საკონტაქტო ინფორმაცია ძნელად ჩანს."),
     t("Email, phone and inquiry are easy to find.", "ელფოსტა, ტელეფონი და მოთხოვნის ფორმა მარტივად საპოვნელია.")],
  ];

  return (
    <section id="outcomes" className="business-value" aria-labelledby="outcomes-heading">
      <div className="wrap section-pad">
        <p className="eyebrow"><i className="tiny-block" />{t("Why IMPRESSION", "რატომ შთაბეჭდილება")}</p>
        <h2 id="outcomes-heading">{t("Make it easier to choose you.", "მომხმარებელს გაუადვილეთ არჩევა.")}</h2>
        <div className="outcomes-comparison">
          {[0, 1].map((side) => <div className={side ? "outcomes-improved" : "outcomes-before"} key={side}>
            <p className="eyebrow"><i />{side ? t("A better experience", "უკეთესი გამოცდილება") : t("Where interest is lost", "სად იკარგება ინტერესი")}</p>
            <ul>{changes.map(change => <li key={change[side]}>{change[side]}</li>)}</ul>
          </div>)}
        </div>
        <DesignComparison lang={lang} />
        <ConversionStudy lang={lang} />
      </div>
    </section>
  );
}
