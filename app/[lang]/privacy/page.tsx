import Link from "next/link";
import { analyticsEnabled } from "@/lib/analytics";
import { pick, type Lang } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata";

type Props = { params: Promise<{ lang: Lang }> };

export async function generateMetadata({ params }: Props) {
  const { lang } = await params;
  return pageMetadata(lang, "/privacy", pick(lang, "Privacy policy — IMPRESSION", "კონფიდენციალურობის პოლიტიკა — შთაბეჭდილება"),
    pick(lang, "How IMPRESSION handles inquiry information and optional analytics preferences.", "როგორ იყენებს „შთაბეჭდილება“ განაცხადის მონაცემებს და როგორ მართავთ ანალიტიკის პარამეტრებს."));
}

export default async function PrivacyPage({ params }: Props) {
  const { lang } = await params;
  const t = (en: string, ka: string) => pick(lang, en, ka);
  return (
    <main id="main" className="light-section">
      <article className="wrap section-pad policy-page">
        <h1>{t("Privacy policy", "კონფიდენციალურობის პოლიტიკა")}</h1>
        <section>
          <h2>{t("Project inquiries", "პროექტის განაცხადები")}</h2>
          <p>{t(
            "To respond to your inquiry, we use your name, email address and project description. If provided, we also use your company name, website, selected service, budget, goal and desired deadline.",
            "განაცხადზე საპასუხოდ ვიყენებთ თქვენს სახელს, ელფოსტის მისამართსა და პროექტის აღწერას. თუ მიუთითებთ, ასევე ვიყენებთ კომპანიის დასახელებას, ვებსაიტს, არჩეულ სერვისს, ბიუჯეტს, მიზანსა და სასურველ ვადას.",
          )}</p>
          <p>{t(
            "Cloudflare hosts the website. When you submit the form online, Resend processes the message and delivers it to the project inbox. The site does not keep a separate inquiry database. If you download the brief, you receive a copy on your device. If you send it from your mail app, your email provider handles that message.",
            "ვებსაიტი Cloudflare-ზეა განთავსებული. ფორმის ონლაინ გაგზავნისას წერილს Resend ამუშავებს და პროექტის საფოსტო ყუთში აგზავნის. საიტს განაცხადების ცალკე მონაცემთა ბაზა არ აქვს. ჩამოტვირთული განაცხადის ასლი თქვენს მოწყობილობაზე ინახება. თუ განაცხადს ელფოსტის აპიდან გაგზავნით, წერილს თქვენი ელფოსტის პროვაიდერი დაამუშავებს.",
          )}</p>
        </section>
        <section>
          <h2>{t("Security and abuse prevention", "უსაფრთხოება და სპამისგან დაცვა")}</h2>
          <p>{t(
            "To limit repeated submissions, the server uses a hash of the connection address when available. Cloudflare Turnstile may verify the browser if enabled on the form. These checks protect the submission process.",
            "განმეორებითი გაგზავნების შესაზღუდად სერვერი კავშირის მისამართის ჰეშს იყენებს, როცა მისამართი ხელმისაწვდომია. თუ ფორმაზე ჩართულია Cloudflare Turnstile, ის ბრაუზერს ამოწმებს. ეს შემოწმებები განაცხადის გაგზავნის პროცესს იცავს.",
          )}</p>
        </section>
        <section>
          <h2>{t("Cookies and optional analytics", "Cookie-ები და არასავალდებულო ანალიტიკა")}</h2>
          <p>{analyticsEnabled ? t(
            "With your permission, the site counts page visits, project views, contact clicks, form starts and accepted inquiries. It sends these event names, page paths and limited campaign categories to Cloudflare Analytics Engine. Names, email addresses, free-text campaign values and inquiry contents are excluded. A cookie remembers your choice. Approved campaign categories may be kept in the current browser session and cleared when you withdraw consent.",
            "თქვენი თანხმობით საიტი ითვლის გვერდებისა და პროექტების ნახვებს, საკონტაქტო ბმულებზე დაწკაპუნებას, ფორმის შევსების დაწყებას და მიღებულ განაცხადებს. Cloudflare Analytics Engine-ს გადაეცემა მოვლენების სახელები, გვერდების მისამართები მოთხოვნის პარამეტრების გარეშე და კამპანიების შეზღუდული კატეგორიები. სახელი, ელფოსტა, კამპანიის თავისუფალი ტექსტი და განაცხადის შინაარსი ანალიტიკაში არ იგზავნება. არჩევანს Cookie იმახსოვრებს. კამპანიის დაშვებული კატეგორიები შეიძლება ბრაუზერის მიმდინარე სესიაში შეინახოს და თანხმობის გაუქმებისას წაიშალოს.",
          ) : t(
            "Optional analytics and advertising trackers are off. You can review this in Cookie settings at the bottom of any page.",
            "არასავალდებულო ანალიტიკა და სარეკლამო ტრეკერები გამორთულია. ამის გადამოწმება ნებისმიერი გვერდის ბოლოში, Cookie-ების პარამეტრებში შეგიძლიათ.",
          )}</p>
          {analyticsEnabled && <p>{t("To change your choice, open Cookie settings at the bottom of any page.", "არჩევანის შესაცვლელად ნებისმიერი გვერდის ბოლოში გახსენით Cookie-ების პარამეტრები.")}</p>}
        </section>
        <section>
          <h2>{t("Questions about your data", "კითხვები თქვენს მონაცემებზე")}</h2>
          <p>{t("For questions about information you have shared with us, use the", "გაზიარებული ინფორმაციის შესახებ კითხვებისთვის გამოიყენეთ")}{" "}
            <Link href={`/${lang}/contact`}>{t("contact page", "საკონტაქტო გვერდი")}</Link>.</p>
        </section>
      </article>
    </main>
  );
}
