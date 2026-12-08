"use client";

import { useState, type PointerEvent } from "react";
import { pick, type Lang } from "@/lib/content";
import ProjectArt from "./ProjectArt";

export default function DesignComparison({ lang }: { lang: Lang }) {
  const [reveal, setReveal] = useState(58);
  const t = (en: string, ka: string) => pick(lang, en, ka);
  const before = t("Before", "მანამდე");
  const after = t("After", "შემდეგ");

  function moveDivider(event: PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const position = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
    setReveal(Math.round((1 - position) * 100));
  }

  return (
    <div className="design-comparison">
      <div className="comparison-heading">
        <div>
          <p className="study-caption"><i />{t("Design study", "დიზაინის მაგალითი")}</p>
          <h3>{t("Same route. A clearer way to explore.", "იგივე მარშრუტი, უფრო გასაგები გზა.")}</h3>
        </div>
        <div className="preview-switch" role="group" aria-label={t("Comparison view", "შედარების ხედი")}>
          <button type="button" aria-pressed={reveal === 0} onClick={() => setReveal(0)}>{before}</button>
          <button type="button" aria-pressed={reveal === 100} onClick={() => setReveal(100)}>{after}</button>
        </div>
      </div>
      <div className="comparison-frame" style={{ "--reveal": reveal + "%" } as React.CSSProperties}>
        <div className="comparison-browser" aria-hidden="true"><i /><i /><i /><span>GeoRoute</span></div>
        <div className="comparison-canvas" aria-hidden="true"
          onPointerDown={event => {
            if (!event.isPrimary || event.button !== 0) return;
            event.currentTarget.setPointerCapture(event.pointerId);
            moveDivider(event);
          }}
          onPointerMove={event => {
            if (event.currentTarget.hasPointerCapture(event.pointerId)) moveDivider(event);
          }}>
          <div className="comparison-old">
            <span>GeoRoute</span>
            <p>{t("Mountain itinerary", "მთის მარშრუტი")}</p>
            <ol><li>{t("Gudauri", "გუდაური")}</li><li>{t("Kobi", "კობი")}</li><li>{t("Kazbegi", "ყაზბეგი")}</li></ol>
          </div>
          <div className="comparison-new"><ProjectArt project="georoute" lang={lang} sizes="(max-width: 760px) 83vw, (max-width: 1770px) 87vw, 1530px" /></div>
          {reveal > 0 && reveal < 100 && <div className="comparison-divider"><span>‹ ›</span></div>}
        </div>
        <input type="range" min="0" max="100" value={reveal}
          aria-label={t("Reveal redesigned website", "გამოაჩინეთ განახლებული დიზაინი")}
          aria-valuetext={reveal === 0 ? before : reveal === 100 ? after : t(`${reveal}% redesigned`, `განახლებული დიზაინის ${reveal}%`)}
          onChange={event => setReveal(event.currentTarget.valueAsNumber)} />
      </div>
      <p className="comparison-caption">{t("A plain itinerary becomes a map that shows how all three stops connect.", "გაჩერებების სია რუკად იქცევა და ჩანს, როგორ უკავშირდება ერთმანეთს სამივე ადგილი.")}</p>
    </div>
  );
}
