import Inquiry from "@/components/Inquiry";
import ContactChannels from "@/components/ContactChannels";
import InquirySteps from "@/components/InquirySteps";
import { contact, readInquiryDelivery } from "@/lib/contact";
import { pick, type Lang } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata";

type Props = { params: Promise<{ lang: Lang }> };

export async function generateMetadata({ params }: Props) {
  const { lang } = await params;
  return pageMetadata(
    lang,
    "/contact",
    pick(lang, "Contact — IMPRESSION", "კონტაქტი — შთაბეჭდილება"),
    pick(lang, "Contact IMPRESSION about a website, software project or digital experience.", "დაუკავშირდით „შთაბეჭდილებას“ ვებსაიტის, პროგრამული უზრუნველყოფის ან ციფრული პროდუქტის შესახებ."),
  );
}

export default async function ContactPage({ params }: Props) {
  const { lang } = await params;
  const t = (en: string, ka: string) => pick(lang, en, ka);
  return (
    <main id="main" className="light-section">
      <section className="wrap section-pad inquiry-layout contact-page">
        <div>
          <p className="eyebrow"><i className="tiny-block" />{t("IMPRESSION", "შთაბეჭდილება")}</p>
          <h1>{t("Contact", "კონტაქტი")}<em>.</em></h1>
          <p className="section-note">
            {t("Tell us what you want to improve and what is getting in the way today.", "მოგვწერეთ, რისი გაუმჯობესება გსურთ და რა გიშლით ხელს დღეს.")}
          </p>
          <p className="contact-note">
            {t("We use your contact details to reply to your inquiry.", "საკონტაქტო მონაცემებს თქვენს განაცხადზე პასუხისთვის ვიყენებთ.")}
          </p>
          <ContactChannels lang={lang} />
          <InquirySteps lang={lang} heading="h2" />
        </div>
        <Inquiry lang={lang} compact sendingEnabled={Boolean(readInquiryDelivery())} siteKey={contact.verificationSiteKey} contactEmail={contact.email} />
      </section>
    </main>
  );
}
