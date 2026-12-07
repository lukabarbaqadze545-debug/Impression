import Link from "next/link";
import { notFound } from "next/navigation";
import {
  projects,
  projectCopy,
  pick,
  type Project,
  type Lang,
} from "@/lib/content";
import ProjectArt from "@/components/ProjectArt";
import { pageMetadata } from "@/lib/metadata";
type Props = { params: Promise<{ lang: Lang; slug: Project }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return projects.map((slug) => ({ slug }));
}
export async function generateMetadata({ params }: Props) {
  const { slug, lang } = await params;
  if (!projects.includes(slug)) notFound();
  const c = projectCopy(slug, lang);
  return pageMetadata(
    lang,
    "/work/" + slug,
    c.name + " — IMPRESSION",
    c.description,
  );
}
export default async function Case({ params }: Props) {
  const { slug, lang } = await params;
  if (!projects.includes(slug)) notFound();
  const c = projectCopy(slug, lang);
  const other = slug === "georoute" ? "partisano" : "georoute";
  const t = (a: string, b: string) => pick(lang, a, b);
  return (
    <main id="main" className="case">
      <div className="wrap case-intro">
        <Link className="back" href={"/" + lang + "#work"}>
          ← {t("Selected work", "რჩეული პროექტები")}
        </Link>
        <p className="eyebrow">
          <i className="tiny-block" />
          {c.category}
        </p>
        <h1>
          {c.name}
          <em>.</em>
        </h1>
        <p className="case-lead">{c.description}</p>
        <div className="case-art">
          <ProjectArt project={slug} lang={lang} />
        </div>
      </div>
      <div className="light-section">
        <div className="wrap section-pad case-body">
          <h2>{c.title}</h2>
          <div>
            {c.chapters.map(([title, desc]) => (
              <article key={title}>
                <h3>{title}</h3>
                <p>{desc}</p>
              </article>
            ))}
            <Link
              className="btn primary"
              href={{
                pathname: "/" + lang,
                query: slug === "georoute"
                  ? { service: "applications", goal: "journey" }
                  : { service: "automation", goal: "workflow" },
                hash: "inquiry",
              }}
            >
              {t("Discuss a similar project", "განვიხილოთ მსგავსი პროექტი")} +
            </Link>
          </div>
        </div>
      </div>
      <div className="wrap next-case">
        <p className="eyebrow">{t("Next project", "შემდეგი პროექტი")}</p>
        <Link href={"/" + lang + "/work/" + other}>
          {projectCopy(other, lang).name} <span>+</span>
        </Link>
      </div>
    </main>
  );
}
