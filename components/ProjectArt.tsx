import Image from "next/image";
import "./project-art.css";

type Props = { project: "georoute" | "partisano"; lang: "en" | "ka" };

const route =
  "M 110 434 C 125 426 148 422 164 417 S 185 412 193 400 L 202 394 Q 215 393 219 384 T 236 369 L 250 353 Q 255 346 262 347 T 276 341 L 285 321 Q 293 316 304 319 T 319 312 L 322 299 Q 326 291 338 291 T 355 282 L 365 270 Q 372 265 381 268 T 394 261 L 401 253 Q 409 248 417 250 T 437 244 L 454 233 Q 466 229 477 232 T 489 228 L 501 224 Q 512 223 520 230 T 537 232 L 550 226 Q 556 223 567 226 T 587 225 L 600 223 Q 609 218 617 220 T 630 216 L 641 205 Q 647 200 652 200 L 659 202 Q 668 201 670 194 L 677 184 Q 682 181 687 182 T 701 177 L 710 167 Q 720 165 722 158 L 729 148 Q 734 146 738 143 L 751 124 Q 755 118 764 117 T 777 108 L 783 96 Q 789 89 798 90 T 812 83 L 823 71 Q 827 66 839 64";
const stops = [
  { x: 110, y: 434, name: ["Gudauri", "გუდაური"] },
  { x: 489, y: 228, name: ["Kobi", "კობი"] },
  { x: 839, y: 64, name: ["Kazbegi", "ყაზბეგი"] },
];

function MapMark() {
  return (
    <svg viewBox="0 0 26 26" aria-hidden="true" fill="none">
      <path
        d="M2 21 11 4l4.5 8.5L19 7l6 14H2Z"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path
        d="m8 15 3-5 3 5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function PartisanoMark() {
  return (
    <svg viewBox="0 0 26 26" aria-hidden="true" fill="none">
      <path
        d="M3 5h12L8 17H1L8 5M12 10h12l-7 12h-7l7-12"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function ProjectArt({ project, lang }: Props) {
  const ka = lang === "ka";
  if (project === "georoute") {
    return (
      <div
        className="project-art project-art--geo"
        role="img"
        aria-label={
          ka
            ? "GeoRoute-ის მარშრუტის ესკიზი რელიეფურ რუკაზე გუდაურიდან ყაზბეგამდე"
            : "GeoRoute route study across shaded terrain from Gudauri to Kazbegi"
        }
      >
        <Image
          src="/project-art-terrain.webp"
          alt=""
          fill
          sizes="(max-width: 760px) 100vw, 65vw"
          className="project-art__terrain"
        />
        <svg
          className="project-art__map"
          viewBox="0 0 960 520"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path
              d="M-20 475 Q30 470 68 450 T110 434 M839 64 Q856 64 868 59 T889 49 Q907 45 923 35 T979 24"
              stroke="#fff7df"
              strokeWidth="3"
              opacity=".75"
            />
            <path
              d="M304 319 Q294 295 269 292 T238 260 Q227 253 207 252 T167 227 M652 200 Q630 189 626 176 T613 161 L602 149"
              stroke="#fff7df"
              strokeWidth="2"
              opacity=".72"
            />
            <path
              d={route}
              stroke="#563d2e"
              strokeWidth="9"
              opacity=".24"
              transform="translate(0 2)"
            />
            <path d={route} stroke="#ffecd4" strokeWidth="7.5" />
            <path d={route} stroke="#be3c12" strokeWidth="4.6" />
            <path
              className="project-art__route-dash"
              d={route}
              stroke="#ffad6f"
              strokeWidth="2.9"
              pathLength="100"
              strokeDasharray="3 97"
            />
          </g>
          {stops.map(({ x, y, name }, index) => (
            <g key={name[0]} transform={`translate(${x} ${y})`}>
              <circle
                r={index === 1 ? 6 : 8}
                fill="#fff9e9"
                stroke="#a33414"
                strokeWidth="3"
              />
              <circle r="2.7" fill="#b53510" />
              <text
                x={index === 2 ? -13 : 12}
                y={index === 0 ? -12 : -13}
                textAnchor={index === 2 ? "end" : "start"}
                fill="#293c2a"
                stroke="#dce1cb"
                strokeWidth="3.6"
                paintOrder="stroke"
                fontSize="18"
                fontWeight="650"
              >
                {name[ka ? 1 : 0]}
              </text>
            </g>
          ))}
        </svg>
        <div className="project-art__mapbrand">
          <MapMark />
          <span>GeoRoute</span>
        </div>
        <div className="project-art__scale">
          <i />
          {ka ? "რუკის ესკიზი" : "Route study"}
        </div>
        <span className="project-art__compass" aria-hidden="true">
          N<i />
        </span>
      </div>
    );
  }
  return (
    <div
      className="project-art project-art--ai"
      role="img"
      aria-label={
        ka
          ? "PARTISANO-ს დიზაინის ესკიზი ლურჯი და იისფერი წერტილოვანი ტალღით"
          : "PARTISANO design study with a luminous violet and blue signal field"
      }
    >
      <Image
        src="/project-art-field.webp"
        alt=""
        fill
        sizes="(max-width: 760px) 100vw, 65vw"
        className="project-art__field"
      />
      <div className="project-art__aibrand">
        <PartisanoMark />
        <span>PARTISANO</span>
      </div>
      <div className="project-art__terminal" aria-hidden="true">
        <span>{ka ? "სიგნალის ესკიზი" : "signal study"}</span>
        <b>
          ƒ(x, y) <em>≈</em> ∿<i />
        </b>
      </div>
      <div className="project-art__wave" aria-hidden="true">
        {[3, 8, 6, 14, 20, 7, 12, 24, 16, 6, 12, 9, 18, 5, 3].map(
          (height, i) => (
            <i key={i} style={{ height }} />
          ),
        )}
      </div>
    </div>
  );
}
