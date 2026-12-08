import type { serviceIds } from "@/lib/content";
type Id = (typeof serviceIds)[number];
export default function ServiceStudy({ id }: { id: Id }) {
  const views: Record<Id, React.ReactNode> = {
    websites: (
      <>
        <rect x="12" y="10" width="134" height="57" rx="3" />
        <path d="M12 20h134m-125-5h2m3 0h2M23 34h54M23 42h43M23 54h18" />
        <path className="study-fill" d="m93 49 13-17 17 4 11 19H92z" />
      </>
    ),
    software: (
      <>
        <path d="M37 39h28m27 0h21M77 33V15h30" />
        <rect x="11" y="28" width="27" height="22" rx="3" />
        <rect
          className="study-fill"
          x="66"
          y="28"
          width="25"
          height="22"
          rx="3"
        />
        <rect x="115" y="28" width="29" height="22" rx="3" />
        <circle cx="111" cy="15" r="4" />
      </>
    ),
    automation: (
      <>
        <path d="M11 19h27l23 20h32l24-20h30M11 59h27l23-20m32 0 24 20h30M11 39h34" />
        <rect
          className="study-fill"
          x="66"
          y="28"
          width="23"
          height="23"
          rx="3"
        />
        <path d="m79 31-7 10h6l-1 6 7-11h-6z" />
      </>
    ),
    interactive: (
      <>
        <path d="m80 8 34 16v29L80 69 46 53V24z M46 24l34 17 34-17M80 41v28" />
        <ellipse
          className="study-orbit"
          cx="80"
          cy="41"
          rx="66"
          ry="16"
          transform="rotate(-17 80 41)"
        />
        <circle className="study-fill" cx="22" cy="59" r="4" />
      </>
    ),
    applications: (
      <>
        <rect x="15" y="10" width="128" height="56" rx="3" />
        <path d="M15 22h128M40 22v44m-16-34h8m-8 8h8m-8 8h8" />
        <rect className="study-fill" x="48" y="30" width="24" height="28" />
        <path d="M80 33h52m-52 10h38m-38 10h49" />
      </>
    ),
    modernization: (
      <>
        <path strokeDasharray="3 3" d="M11 17h55v46H11z" />
        <path d="M18 27h39m-39 8h29m-29 8h35M73 40h13" />
        <rect x="94" y="12" width="56" height="50" rx="3" />
        <path d="M94 22h56m-49 7h22m-22 8h16" />
        <rect className="study-fill" x="125" y="29" width="17" height="21" />
      </>
    ),
    "sales-growth": (
      <>
        <path d="M16 12v51h130M22 46h123M22 29h123" strokeDasharray="3 3" />
        <path className="study-fill" d="M31 62V48h17v14m18 0V39h17v23m18 0V26h17v36" />
        <path className="study-orbit" d="m28 43 33-12 32-6 40-14m-11-1 11 1-4 10" />
      </>
    ),
    maintenance: (
      <>
        <path d="M11 16h139M11 40h139M11 61h139" strokeDasharray="2 4" />
        <path
          className="study-orbit"
          d="M11 42h27l9-14 9 26 11-42 12 47 10-23 7 7h53"
        />
        <circle className="study-fill" cx="145" cy="43" r="4" />
      </>
    ),
  };
  return (
    <svg
      className="service-study"
      width="160"
      height="78"
      viewBox="0 0 160 78"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinejoin="round"
    >
      {views[id]}
    </svg>
  );
}
