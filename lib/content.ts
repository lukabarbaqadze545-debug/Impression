export type Lang = "en" | "ka";
export const locales: Lang[] = ["en", "ka"];
export type Project = "georoute" | "partisano";
export const projects: Project[] = ["georoute", "partisano"];
export function pick(lang: Lang, en: string, ka: string) {
  return lang === "en" ? en : ka;
}

export const serviceIds = [
  "websites",
  "software",
  "automation",
  "interactive",
  "applications",
  "modernization",
  "maintenance",
  "sales-growth",
] as const;
const services = {
  en: [
    ["Premium Website Development", "Make your products and services clear and easy to explore on any screen."],
    ["Custom Business Software", "Get business software that suits the work your team does every day."],
    ["AI Integration & Automation", "Reduce repetitive work with AI-assisted tools."],
    ["Interactive Web Experiences", "Give customers a hands-on view of a product through 3D or an interactive demo."],
    ["Web Application Development", "Make your product or service available directly in the browser."],
    ["Website Modernization", "Make an existing website faster and easier to use."],
    ["Technical Maintenance", "Keep your website dependable with ongoing support."],
    ["Sales Growth", "Find where customers drop off, improve the path to purchase and measure what changes."],
  ],
  ka: [
    ["პრემიუმ ვებსაიტების შექმნა", "წარმოაჩინეთ თქვენი პროდუქტი და სერვისები გასაგებად ნებისმიერ ეკრანზე."],
    ["ბიზნესზე მორგებული პროგრამები", "გამოიყენეთ პროგრამა, რომელიც თქვენი გუნდის ყოველდღიურ საქმიანობას ერგება."],
    ["AI-ის ინტეგრაცია და ავტომატიზაცია", "შეამცირეთ განმეორებადი სამუშაო ხელოვნური ინტელექტის დახმარებით."],
    ["ინტერაქტიული ვებგამოცდილებები", "მიეცით მომხმარებელს პროდუქტის 3D მოდელის ან ინტერაქტიული დემოს გამოცდის საშუალება."],
    ["ვებაპლიკაციების შექმნა", "გახადეთ თქვენი პროდუქტი ან სერვისი ბრაუზერშივე ხელმისაწვდომი."],
    ["ვებსაიტის განახლება", "გახადეთ არსებული საიტი უფრო სწრაფი და მოსახერხებელი."],
    ["ტექნიკური მხარდაჭერა", "შეინარჩუნეთ საიტის გამართული მუშაობა რეგულარული მხარდაჭერით."],
    ["გაყიდვების ზრდა", "აღმოაჩინეთ, სად წყვეტს მომხმარებელი შეძენას, გაუმარტივეთ გზა შეკვეთამდე და გაზომეთ ცვლილება."],
  ],
};
export function getServices(lang: Lang) {
  return serviceIds.map((id, i) => ({
    id,
    title: services[lang][i][0],
    detail: services[lang][i][1],
  }));
}
export function projectCopy(project: Project, lang: Lang) {
  const t = (en: string, ka: string) => pick(lang, en, ka);
  return project === "georoute"
    ? {
        name: "GeoRoute",
        liveUrl: "https://geo-route-2.vercel.app/",
        category: t("Travel technology", "სამოგზაურო ტექნოლოგიები"),
        title: t(
          "A journey, mapped intelligently.",
          "მოგზაურობის გააზრებული მარშრუტი.",
        ),
        description: t(
          "An intelligent travel planner that brings maps, multi-stop itineraries and an AI assistant into one workspace.",
          "მოგზაურობის დაგეგმვის პლატფორმა, რომელიც ინტერაქტიულ რუკას, მრავალპუნქტიან მარშრუტებსა და AI ასისტენტს აერთიანებს.",
        ),
        chapters: [
          [t("The challenge", "ამოცანა"), t("Planning a trip with several stops can mean switching between notes and maps.", "რამდენიმე გაჩერების დაგეგმვისას ხშირად ჩანაწერებსა და რუკას შორის გვიწევს გადართვა.")],
          [t("What we built", "რა შევქმენით"), t("We brought multiple stops and an interactive map together in one planning interface.", "მარშრუტის გაჩერებები და ინტერაქტიული რუკა დაგეგმვის ერთ ინტერფეისში გავაერთიანეთ.")],
          [t("What you can try", "რა შეგიძლიათ გამოცადოთ"), t("Open GeoRoute to plan a trip, or try adjusting the stops in the route builder in The Lab.", "გახსენით GeoRoute მოგზაურობის დასაგეგმად ან გამოცადეთ გაჩერებების შეცვლა ლაბორატორიის დემოში.")],
        ],
      }
    : {
        name: "PARTISANO",
        category: t(
          "Local-first AI · In development",
          "ლოკალური AI · მუშავდება",
        ),
        title: t("An AI product in development.", "AI პროდუქტი განვითარების ეტაპზეა."),
        description: t(
          "PARTISANO is a local-first AI product in development.",
          "PARTISANO ლოკალურ გამოყენებაზე ორიენტირებული AI პროდუქტია და განვითარების ეტაპზეა.",
        ),
        chapters: [
          [t("The concept", "კონცეფცია"), t("A product exploring what a local AI experience can look like.", "პროდუქტი ლოკალური AI-ის გამოყენების შესაძლებლობებს იკვლევს.")],
          [t("Visual study", "ვიზუალური ესკიზი"), t("The artwork presents a visual concept for the project.", "გამოსახულება პროექტის ვიზუალურ კონცეფციას წარმოაჩენს.")],
          [t("Current status", "მიმდინარე სტატუსი"), t("PARTISANO is in development.", "PARTISANO განვითარების პროცესშია.")],
        ],
      };
}
