import ServiceStudy from "./ServiceStudy";
import { getServices, pick, type Lang } from "@/lib/content";
const paths = [
  "M3 5h18v14H3z M3 9h18 M6 7h1",
  "M3 3h7v7H3z M14 14h7v7h-7z M7 10v7h7",
  "m13 2-8 12h6l-1 8 9-13h-6z",
  "m12 2 9 5v10l-9 5-9-5V7z M3 7l9 5 9-5 M12 12v10",
  "M3 4h18v16H3z M3 9h18 M9 9v11",
  "M3 15c0-7 5-11 12-11h5 M16 1l4 3-4 4 M21 11c0 7-5 10-12 10H4 M7 17l-4 4 4 2",
  "M2 13h5l3-8 4 14 3-8 2 2h3",
  "M3 20h18M5 16l5-5 4 2 6-8m-5 0h5v5",
];
export default function Services({ lang }: { lang: Lang }) {
  return (
    <div className="service-list">
      {getServices(lang).map((s, i) => (
        <details key={s.id} name="studio-services" open={i === 0}>
          <summary>
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              width="25"
              height="25"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
            >
              <path d={paths[i]} />
            </svg>
            <span>{s.title}</span>
            <i aria-hidden="true" />
          </summary>
          <div className="service-detail">
            <ServiceStudy id={s.id} />
            <div>
              <p>{s.detail}</p>
              <div className="service-links">
                <a href={"?service=" + s.id + "#inquiry"}>
                  {pick(lang, "Discuss this service", "განვიხილოთ ეს სერვისი")} +
                </a>
                {s.id === "sales-growth" && (
                  <a href="#conversion-study">{pick(lang, "Try the calculator", "გამოსცადეთ კალკულატორი")}</a>
                )}
                {s.id === "interactive" && (
                  <a href="#lab">{pick(lang, "Explore the lab", "ნახეთ ლაბორატორია")}</a>
                )}
              </div>
            </div>
          </div>
        </details>
      ))}
    </div>
  );
}
