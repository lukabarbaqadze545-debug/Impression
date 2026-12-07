"use client";
import { useId, useState } from "react";
import Sculpture from "./Sculpture";
import { pick, type Lang } from "@/lib/content";

const modes = ["signal", "object", "dashboard", "route", "interface"] as const;
const stops = [
  { en: "Tbilisi", ka: "თბილისი", p: [95, 165], geo: [41.715, 44.827] },
  { en: "Mtskheta", ka: "მცხეთა", p: [173, 123], geo: [41.842, 44.718] },
  { en: "Gudauri", ka: "გუდაური", p: [272, 80], geo: [42.477, 44.478] },
  { en: "Kazbegi", ka: "ყაზბეგი", p: [387, 48], geo: [42.659, 44.644] },
];
function distance(a: number[], b: number[]) {
  const rad = Math.PI / 180;
  const h =
    Math.sin(((b[0] - a[0]) * rad) / 2) ** 2 +
    Math.cos(a[0] * rad) *
      Math.cos(b[0] * rad) *
      Math.sin(((b[1] - a[1]) * rad) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}
export default function Lab({ lang }: { lang: Lang }) {
  const t = (en: string, ka: string) => pick(lang, en, ka);
  const [mode, setMode] = useState<(typeof modes)[number]>("signal");
  const [signal, setSignal] = useState(3);
  const [angle, setAngle] = useState(0);
  const [team, setTeam] = useState(4);
  const [waypoints, setWaypoints] = useState([1, 2]);
  const [density, setDensity] = useState(16);
  const chartId = useId();
  const names = [
    t("Signal plot", "სიგნალის გრაფიკი"),
    t("Object viewer", "3D ობიექტი"),
    t("Capacity dashboard", "გუნდის დატვირთვა"),
    t("Route builder", "მარშრუტი"),
    t("Interface spacing", "ინტერფეისის დაშორებები"),
  ];
  const titles = [
    t("Shape a waveform.", "შეცვალეთ ტალღის ფორმა."),
    t("Turn the trefoil.", "შემოაბრუნეთ ტრეფოილი."),
    t("Model a working week.", "დაგეგმეთ სამუშაო კვირა."),
    t("Connect the stops.", "დააკავშირეთ გაჩერებები."),
    t("Tune an interface.", "შეცვალეთ ინტერფეისი."),
  ];
  const index = modes.indexOf(mode);
  const points = [0, ...waypoints, 3].map((i) => stops[i]);
  const km = Math.round(
    points
      .slice(1)
      .reduce((sum, s, i) => sum + distance(s.geo, points[i].geo), 0),
  );
  const values = [signal, angle, team, 0, density];
  const labels = [
    t("Frequency", "სიხშირე"),
    t("Rotation", "ბრუნვა"),
    t("Team members", "გუნდის წევრები"),
    "",
    t("Spacing", "დაშორება"),
  ];
  const units = [" Hz", "°", "", "", " px"];
  return (
    <div className="lab-console">
      <div
        className="lab-select"
        role="group"
        aria-label={t("Experiments", "ექსპერიმენტები")}
      >
        {modes.map((m, i) => (
          <button key={m} aria-pressed={m === mode} onClick={() => setMode(m)}>
            <i aria-hidden="true" />
            {names[i]}
          </button>
        ))}
      </div>
      <div className="experiment">
        <div className="exp-controls">
          <p className="eyebrow">{names[index]}</p>
          <h3>{titles[index]}</h3>
          {mode === "route" ? (
            <fieldset>
              <legend>{t("Intermediate stops", "შუალედური გაჩერებები")}</legend>
              {[1, 2].map((i) => (
                <label key={i}>
                  <input
                    type="checkbox"
                    checked={waypoints.includes(i)}
                    onChange={() =>
                      setWaypoints((prev) =>
                        prev.includes(i)
                          ? prev.filter((n) => n !== i)
                          : [...prev, i].sort(),
                      )
                    }
                  />
                  {stops[i][lang]}
                </label>
              ))}
            </fieldset>
          ) : (
            <label className="slider-label">
              {labels[index]}{" "}
              <output>
                {values[index]}
                {units[index]}
              </output>
              <input
                type="range"
                value={values[index]}
                min={[1, 0, 1, 0, 6][index]}
                max={[8, 360, 12, 0, 26][index]}
                onChange={(e) => {
                  const n = Number(e.target.value);
                  if (mode === "signal") setSignal(n);
                  if (mode === "object") setAngle(n);
                  if (mode === "dashboard") setTeam(n);
                  if (mode === "interface") setDensity(n);
                }}
              />
            </label>
          )}
        </div>
        <div className={"experiment-view view-" + mode}>
          {mode === "signal" && (
            <>
              <svg
                viewBox="0 0 500 220"
                role="img"
                aria-label={
                  t("Sine wave frequency", "სინუსოიდის სიხშირე") +
                  " " +
                  signal +
                  " Hz"
                }
              >
                <defs>
                  <pattern
                    id={chartId}
                    width="25"
                    height="25"
                    patternUnits="userSpaceOnUse"
                  >
                    <path
                      d="M25 0H0V25"
                      fill="none"
                      stroke="#717673"
                      strokeOpacity=".25"
                    />
                  </pattern>
                </defs>
                <rect width="500" height="220" fill={"url(#" + chartId + ")"} />
                <path d="M0 110h500" stroke="#686e6c" strokeDasharray="3 5" />
                {[0, 1, 2].map((k) => (
                  <polyline
                    key={k}
                    fill="none"
                    stroke={k === 0 ? "#64dcff" : "#767f7b"}
                    strokeWidth={k === 0 ? 2.5 : 1}
                    opacity={k === 0 ? 1 : 0.48}
                    points={Array.from(
                      { length: 301 },
                      (_, i) =>
                        (i * 5) / 3 +
                        "," +
                        (110 +
                          (65 - k * 12) *
                            Math.sin(
                              (i / 300) * Math.PI * 2 * signal + k * 0.4,
                            )),
                    ).join(" ")}
                  />
                ))}
              </svg>
              <div className="view-caption">
                <span>0 s</span>
                <span>1 s</span>
              </div>
            </>
          )}
          {mode === "object" && (
            <div className="lab-object">
              <Sculpture rotation={angle} interactive={false} />
            </div>
          )}
          {mode === "dashboard" && (
            <div className="dash">
              <span className="eyebrow">
                {t("Simulated capacity", "მოდელირებული დატვირთვა")}
              </span>
              <strong>
                {team * 30} <small>{t("hours / week", "სთ / კვირა")}</small>
              </strong>
              <div className="bars">
                {[0.5, 0.7, 0.85, 0.6, 0.95].map((n, i) => (
                  <div key={i}>
                    <i style={{ height: (team * 4 + 26) * n + "px" }} />
                    <span>
                      {
                        (lang === "en"
                          ? ["M", "T", "W", "T", "F"]
                          : ["ორ", "სა", "ოთ", "ხუ", "პა"])[i]
                      }
                    </span>
                  </div>
                ))}
              </div>
              <p>
                {t(
                  "Based on 30 available hours per person.",
                  "გათვლა თითო წევრზე კვირაში 30 საათს ითვალისწინებს.",
                )}
              </p>
            </div>
          )}
          {mode === "route" && (
            <>
              <svg
                viewBox="0 0 500 220"
                role="img"
                aria-label={points.map((p) => p[lang]).join(" – ")}
              >
                <polyline
                  points={points.map((p) => p.p.join(",")).join(" ")}
                  fill="none"
                  stroke="#64dcff"
                  strokeWidth="3"
                />
                {points.map((s) => (
                  <g key={s.en}>
                    <circle
                      cx={s.p[0]}
                      cy={s.p[1]}
                      r="5"
                      fill="#64dcff"
                      stroke="#fff"
                    />
                    <text
                      x={s.p[0]}
                      y={s.p[1] + 22}
                      textAnchor="middle"
                      fill="white"
                      fontSize="13"
                    >
                      {s[lang]}
                    </text>
                  </g>
                ))}
              </svg>
              <div className="view-caption">
                {t("Straight-line distance", "პირდაპირი მონაკვეთების ჯამი")}{" "}
                <strong>
                  {km} {t("km", "კმ")}
                </strong>
              </div>
            </>
          )}
          {mode === "interface" && (
            <div
              className="sample-ui"
              style={{ padding: density, gap: density }}
            >
              <b>{t("Project files", "პროექტის ფაილები")}</b>
              {[
                t("Design brief", "დიზაინის დავალება"),
                t("Interface study", "ინტერფეისის კვლევა"),
                t("Delivery notes", "ჩაბარების ჩანაწერები"),
              ].map((label) => (
                <div key={label} style={{ paddingBlock: density / 3 }}>
                  <i />
                  {label}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
