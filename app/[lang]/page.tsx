import Link from "next/link";
import Hero from "@/components/Hero";
import BusinessValue from "@/components/BusinessValue";
import ContactChannels from "@/components/ContactChannels";
import Services from "@/components/Services";
import ProjectArt from "@/components/ProjectArt";
import Lab from "@/components/Lab";
import Inquiry from "@/components/Inquiry";
import { contact } from "@/lib/contact";
import { pick, projects, projectCopy, type Lang } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: Lang }>;
}) {
  const { lang } = await params;
  return pageMetadata(
    lang,
    "",
    pick(
      lang,
      "IMPRESSION — The future of business is built today",
      "შთაბეჭდილება — ბიზნესის მომავალი დღეს იქმნება",
    ),
    pick(
      lang,
      "Websites, software and interactive products designed to make it easier for customers to take the next step.",
      "ვებსაიტები, პროგრამული უზრუნველყოფა და ინტერაქტიული პროდუქტები, რომლებიც მომხმარებელს არჩევასა და მოქმედებას უმარტივებს.",
    ),
  );
}
export default async function Home({
  params,
}: {
  params: Promise<{ lang: Lang }>;
}) {
  const { lang } = await params;
  const t = (a: string, b: string) => pick(lang, a, b);
  return (
    <main id="main">
      <Hero lang={lang} />
      <nav className="mobile-quick-links" aria-label={t("Quick links", "სწრაფი ბმულები")}>
        <a href="#outcomes">{t("Growth calculator", "ზრდის კალკულატორი")}</a>
        <a href="#services">{t("Services", "სერვისები")}</a>
        <Link href={"/" + lang + "/contact"}>{t("Contact", "კონტაქტი")}</Link>
      </nav>
      <BusinessValue lang={lang} />
      <section id="work" className="light-section">
        <div className="wrap section-pad">
          <div className="section-head">
            <div>
              <p className="eyebrow">
                <i className="tiny-block" />
                {t("Product studies", "პროექტების მიმოხილვა")}
              </p>
              <h2>
                {t("Selected work", "რჩეული პროექტები")}
                <em>.</em>
              </h2>
            </div>
          </div>
          <div className="work-grid">
            {projects.map((p) => {
              const copy = projectCopy(p, lang);
              return (
                <Link
                  className="work-card"
                  key={p}
                  href={"/" + lang + "/work/" + p}
                >
                  <div className="art-frame">
                    <ProjectArt project={p} lang={lang} />
                  </div>
                  <div className="work-desc">
                    <div>
                      <p className="eyebrow">{copy.category}</p>
                      <h3>{copy.name}</h3>
                    </div>
                    <span className="round-plus" aria-hidden="true">
                      +
                    </span>
                  </div>
                  <p className="work-summary">{copy.description}</p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
      <section id="services" className="light-section service-section">
        <div className="wrap section-pad">
          <div className="reveal-line" />
          <div className="services-layout">
            <div>
              <p className="eyebrow">
                <i className="tiny-block" />
                {t("Capabilities", "მიმართულებები")}
              </p>
              <h2>
                {t("Services", "სერვისები")}
                <em>.</em>
              </h2>
            </div>
            <Services lang={lang} />
          </div>
        </div>
      </section>
      <section id="lab">
        <div className="wrap section-pad">
          <div className="section-head">
            <div>
              <p className="eyebrow">
                <i className="tiny-block" />
                {t("Interactive experiments", "ინტერაქტიული ექსპერიმენტები")}
              </p>
              <h2>
                {t("The Lab", "ლაბორატორია")}
                <em>.</em>
              </h2>
            </div>
            <p className="section-note">
              {t(
                "Choose an experiment and change its inputs.",
                "აირჩიეთ ექსპერიმენტი და შეცვალეთ პარამეტრები.",
              )}
            </p>
          </div>
          <Lab lang={lang} />
        </div>
      </section>
      <section id="inquiry" className="light-section">
        <div className="wrap section-pad inquiry-layout">
          <div>
            <p className="eyebrow">
              <i className="tiny-block" />
              {t("Project inquiry", "პროექტის განაცხადი")}
            </p>
            <h2>
              {t("Start a project", "დავიწყოთ პროექტი")}
              <em>.</em>
            </h2>
            <p className="section-note">
              {t(
                "Tell us what should improve for your customers. You can save a copy of your brief or send it by email.",
                "გვითხარით, რა გსურთ გაუმჯობესდეს თქვენი მომხმარებლებისთვის. განაცხადის ასლი შეგიძლიათ შეინახოთ ან ელფოსტით გამოგვიგზავნოთ.",
              )}
            </p>
            <ContactChannels lang={lang} />
            <Link className="contact-social" href={"/" + lang + "/contact"}>{t("Contact page", "საკონტაქტო გვერდი")}</Link>
          </div>
          <Inquiry lang={lang} siteKey={contact.verificationSiteKey} contactEmail={contact.email} />
        </div>
      </section>
    </main>
  );
}
