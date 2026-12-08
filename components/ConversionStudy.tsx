"use client";

import { useId, useState } from "react";
import { pick, type Lang } from "@/lib/content";

const averageOrder = 120;
const baselineRate = 1.4;
const scenarios = [
  { rate: 2, en: "Small change", ka: "მცირე ცვლილება" },
  { rate: 3, en: "Moderate change", ka: "საშუალო ცვლილება" },
  { rate: 3.9, en: "Larger change", ka: "მეტი ცვლილება" },
];

export default function ConversionStudy({ lang }: { lang: Lang }) {
  const [visits, setVisits] = useState(1000);
  const [index, setIndex] = useState(2);
  const id = useId();
  const t = (en: string, ka: string) => pick(lang, en, ka);
  const rate = scenarios[index].rate;
  const before = Math.round(visits * baselineRate / 100);
  const after = Math.round(visits * rate / 100);
  const number = (value: number) =>
    String(value).replace(/\B(?=(\d{3})+(?!\d))/g, lang === "ka" ? "\u00a0" : ",");

  return (
    <div id="conversion-study" className="conversion-study">
      <div className="conversion-inputs">
        <p className="study-caption"><i />{t("Illustrative simulation", "საილუსტრაციო სიმულაცია")}</p>
        <h3>{t("What could a better conversion rate change?", "რას ცვლის უკეთესი კონვერსია?")}</h3>
        <div className="conversion-visit">
          <label htmlFor={id}>{t("Site visits", "ვიზიტები")}</label>
          <output htmlFor={id}>{number(visits)}</output>
        </div>
        <input id={id} type="range" min={500} max={5000} step={100} value={visits}
          aria-valuetext={number(visits)}
          onChange={event => setVisits(event.currentTarget.valueAsNumber)} />
        <div className="conversion-presets" role="group" aria-label={t("Example traffic", "ვიზიტების მაგალითები")}>
          {[500, 1000, 5000].map(count => (
            <button key={count} type="button" aria-pressed={visits === count} onClick={() => setVisits(count)}>
              {number(count)}
            </button>
          ))}
        </div>
        <label htmlFor={id + "-scenario"}>{t("Conversion scenario", "კონვერსიის სცენარი")}</label>
        <select id={id + "-scenario"} value={index} onChange={event => setIndex(Number(event.target.value))}>
          {scenarios.map((scenario, i) => (
            <option key={scenario.rate} value={i}>{scenario[lang]} · {scenario.rate.toFixed(1)}%</option>
          ))}
        </select>
      </div>
      <div className="conversion-results">
        <div className="comparison-rate">
          <div><span>{t("Before", "მანამდე")}</span><strong>{baselineRate.toFixed(1)}%</strong></div>
          <div><span>{t("After", "ახლა")}</span><strong>{rate.toFixed(1)}%</strong></div>
        </div>
        <div className="comparison-bars" aria-hidden="true">
          <div><i style={{ width: baselineRate * 20 + "%" }} /></div>
          <div><i style={{ width: rate * 20 + "%" }} /></div>
        </div>
        <dl aria-live="polite" aria-atomic="true">
          <div><dt>{t("Estimated orders", "სავარაუდო შეკვეთები")}</dt><dd>{number(before)} <span>→</span> {number(after)}</dd></div>
          <div><dt>{t("Estimated sales value", "გაყიდვების სავარაუდო ღირებულება")}</dt><dd>₾{number(before * averageOrder)} <span>→</span> ₾{number(after * averageOrder)}</dd></div>
        </dl>
        <p>{t("Assumes a ₾120 average order. Figures are hypothetical.", "შეკვეთის საშუალო ღირებულება პირობითად ₾120-ია. მონაცემები გამოთვლილი მაგალითია.")}</p>
        <a className="conversion-contact" href={"/" + lang + "/contact?service=sales-growth"}>
          {t("Discuss sales growth", "განვიხილოთ გაყიდვების ზრდა")}
        </a>
      </div>
    </div>
  );
}
