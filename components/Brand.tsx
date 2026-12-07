import Image from "next/image";
import Link from "next/link";
import { pick, type Lang } from "@/lib/content";

const emblem =
  process.env.NEXT_PUBLIC_IMPRESSION_LOGO_PATH || "/impression-emblem.webp";

export default function Brand({ lang }: { lang: Lang }) {
  return (
    <Link
      href={"/" + lang}
      aria-label={pick(lang, "IMPRESSION home", "შთაბეჭდილება — მთავარი გვერდი")}
      className="brand"
    >
      <Image
        className="brand-emblem"
        src={emblem}
        alt=""
        width={192}
        height={152}
        loading="eager"
        unoptimized
      />
      <span lang={lang}>
        {pick(lang, "IMPRESSION", "შთაბეჭდილება")}
        <span className="brand-period" aria-hidden="true">.</span>
      </span>
    </Link>
  );
}
