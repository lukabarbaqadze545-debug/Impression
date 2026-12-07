"use client";
import { useRef, useState } from "react";
import Sculpture from "./Sculpture";
import { pick, type Lang } from "@/lib/content";
export function Cross() {
  return <span className="cross" aria-hidden="true" />;
}
export function Asterisk() {
  return (
    <svg
      aria-hidden="true"
      width="16"
      height="16"
      viewBox="0 0 20 20"
      fill="none"
    >
      <path
        d="M10 0v20M0 10h20M3 3l14 14M3 17 17 3"
        stroke="currentColor"
        strokeWidth="2.4"
      />
    </svg>
  );
}
export default function Hero({ lang }: { lang: Lang }) {
  const [rotation, setRotation] = useState(0);
  const [viewing, setViewing] = useState(false);
  const viewer = useRef<HTMLDialogElement>(null);
  const t = (en: string, ka: string) => pick(lang, en, ka);
  return (
    <section className="hero">
      <div className="wrap hero-main">
        <div className="hero-copy">
          <p className="eyebrow">
            <span className="accent">
              <Asterisk />
            </span>
            {t("Websites and digital products for business", "ვებსაიტები და ციფრული პროდუქტები ბიზნესისთვის")}
          </p>
          <h1>
            {lang === "ka" ? <>ინტერესიდან <em>მოქმედებამდე<span>.</span></em></> :
              <>From interest <em>to action<span>.</span></em></>}
          </h1>
          <p className="intro">
            {t(
              "Give people a clear view of what you offer, a reason to trust you and an easy way to take the next step.",
              "აჩვენეთ, რა გამოგარჩევთ. მომხმარებელს გაუმარტივეთ არჩევა, დაკავშირება და შეძენა.",
            )}
          </p>
          <div className="hero-actions">
            <a className="btn primary" href="#work">
              <i className="squares" aria-hidden="true" />
              {t("Explore our work", "ნახეთ პროექტები")}
            </a>
            <a className="btn secondary" href={"/" + lang + "/contact"}>
              {t("Discuss your project", "განვიხილოთ თქვენი პროექტი")}
              <span aria-hidden="true">+</span>
            </a>
          </div>
        </div>
        <div className="stage">
          <div className="stage-field" aria-hidden="true" />
          <div className="stage-corners" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </div>
          <div className="stage-edge top">
            <span>
              <i className="accent-line" /> {t("Form study", "ფორმის კვლევა")}
            </span>
            <button className="rotate stage-expand" onClick={() => {
              viewer.current?.showModal();
              setViewing(true);
            }}>
              <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M2 6V2h4m4 0h4v4m0 4v4h-4m-4 0H2v-4" stroke="currentColor" strokeWidth="1.4"/>
              </svg>
              {t("Studio view", "სტუდიის ხედი")}
            </button>
          </div>
          <div className="sculpture-slot">
            <Sculpture rotation={rotation} />
          </div>
          <div className="stage-edge bottom">
            <span className="material">
              <i className="material-dot" />
              {t("Chromium / Trefoil", "ქრომი / ტრეფოილი")}
            </span>
            <button
              className="rotate"
              aria-label={
                t("Rotate sculpture", "ობიექტის შემობრუნება") +
                " · " +
                rotation +
                "°"
              }
              onClick={() => setRotation((v) => (v + 45) % 360)}
            >
              <svg
                viewBox="0 0 22 22"
                width="17"
                height="17"
                fill="none"
                aria-hidden="true"
              >
                <ellipse cx="11" cy="12" rx="8" ry="4" stroke="currentColor" />
                <path d="m10 6 3 2-3 2" stroke="currentColor" />
              </svg>
              <span>{rotation}°</span>
            </button>
          </div>
        </div>
      </div>
      <dialog ref={viewer} className="studio-view" aria-labelledby="studio-view-title" onClose={() => setViewing(false)}>
        <div className="studio-toolbar">
          <h2 id="studio-view-title">{t("Chromium / Trefoil", "ქრომი / ტრეფოილი")}</h2>
          <button className="rotate" type="button" onClick={() => viewer.current?.close()}>
            {t("Close studio view", "ხედის დახურვა")} <span aria-hidden="true">×</span>
          </button>
        </div>
        <div className="studio-object">
          <div className="stage-field" aria-hidden="true"/>
          {viewing && <Sculpture rotation={rotation}/>}
        </div>
        <button className="rotate studio-rotate" type="button" onClick={() => setRotation(v => (v + 45) % 360)}>
          {t("Rotate sculpture", "ობიექტის შემობრუნება")} · {rotation}°
        </button>
      </dialog>
      <div className="wrap hero-rail">
        <a href="#work">
          <i className="scroll-glyph" aria-hidden="true" />
          {t("Scroll to explore", "გადაახვიეთ ქვემოთ")}
        </a>
        <span className="rail-mid" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <a className="rail-end" href="#outcomes">
          <span className="small-plus" aria-hidden="true">
            +
          </span>
          {t("See the difference", "ნახეთ განსხვავება")}
        </a>
      </div>
    </section>
  );
}
