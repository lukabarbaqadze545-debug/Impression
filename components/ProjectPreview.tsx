"use client";

import { useState } from "react";
import { pick, type Lang, type Project } from "@/lib/content";
import ProjectArt from "./ProjectArt";

export default function ProjectPreview({ lang, project }: { lang: Lang; project: Project }) {
  const [phone, setPhone] = useState(false);
  const t = (en: string, ka: string) => pick(lang, en, ka);
  return (
    <div className="project-preview">
      <div className="project-preview-toolbar">
        <p className="study-caption"><i />{t("Interface study", "ინტერფეისის დემო")}</p>
        <div className="preview-switch" role="group" aria-label={t("Preview device", "მოწყობილობის არჩევა")}>
          <button type="button" aria-pressed={!phone} onClick={() => setPhone(false)}>{t("Desktop", "დესკტოპი")}</button>
          <button type="button" aria-pressed={phone} onClick={() => setPhone(true)}>{t("Mobile", "მობილური")}</button>
        </div>
      </div>
      <div className="project-preview-stage">
        <div className={phone ? "project-device is-phone" : "project-device"}>
          <div className="project-device-bar" aria-hidden="true"><i /><i /><i /></div>
          <div className="case-art"><ProjectArt project={project} lang={lang} sizes={phone ? "(max-width: 400px) 82vw, 320px" : "(max-width: 1770px) 89vw, 1530px"} /></div>
          {phone && (
            <div className="phone-preview-meta">
              {project === "georoute" ? (
                <>
                  <p>{t("Mountain itinerary", "მთის მარშრუტი")}</p>
                  <ol>
                    <li>{t("Gudauri", "გუდაური")}</li>
                    <li>{t("Kobi", "კობი")}</li>
                    <li>{t("Kazbegi", "ყაზბეგი")}</li>
                  </ol>
                </>
              ) : (
                <>
                  <p>PARTISANO</p>
                  <span>{t("Local AI · In development", "ლოკალური AI · მუშავდება")}</span>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
