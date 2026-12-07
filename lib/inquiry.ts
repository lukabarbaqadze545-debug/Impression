import { pick, serviceIds, type Lang } from "./content";
export const budgetValues = [
  "undecided",
  "under5k",
  "5k-15k",
  "15k-50k",
  "50k+",
] as const;
export const budgetLabels = [
  "To be discussed",
  "Under $5,000",
  "$5,000–15,000",
  "$15,000–50,000",
  "$50,000+",
];
export const goals = {
  inquiries: ["Receive more qualified inquiries", "მივიღოთ მეტი შესაბამისი განაცხადი"],
  journey: ["Simplify the customer journey", "გავუმარტივოთ მომხმარებელს არჩევა და შეკვეთა"],
  workflow: ["Reduce repetitive work", "შევამციროთ განმეორებადი სამუშაო"],
} as const;

export function goalLabel(goal: string, lang: Lang) {
  if (!Object.hasOwn(goals, goal)) return "";
  const [en, ka] = goals[goal as keyof typeof goals];
  return pick(lang, en, ka);
}

export type InquiryData = {
  goal: string;
  companyWebsite: string;
  verification: string;
  name: string;
  company: string;
  email: string;
  service: string;
  budget: string;
  description: string;
  deadline: string;
  website: string;
  submissionId: string;
  lang: string;
};
export function parseInquiry(value: unknown): InquiryData | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  const keys = [
    "name",
    "company",
    "email",
    "service",
    "budget",
    "description",
    "deadline",
    "website",
    "submissionId",
    "lang",
  ] as const;
  const result = {} as InquiryData;
  for (const key of keys) {
    if (typeof record[key] !== "string") return null;
    result[key] = record[key].trim();
  }
  for (const optional of ["companyWebsite", "verification"] as const) {
    const field = record[optional];
    if (field !== undefined && typeof field !== "string") return null;
    result[optional] = field?.trim() ?? "";
  }
  if (result.companyWebsite) {
    if (result.companyWebsite.length > 500 || /[\u0000-\u0020]/u.test(result.companyWebsite)) return null;
    try {
      const url = new URL(result.companyWebsite);
      if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) return null;
    } catch {
      return null;
    }
  }
  if (result.verification.length > 2048) return null;
  if (record.goal !== undefined && typeof record.goal !== "string") return null;
  result.goal = record.goal ?? "";
  if (result.goal && !goalLabel(result.goal, "en")) return null;
  const {
    name,
    company,
    email,
    service,
    budget,
    description,
    deadline,
    website,
    submissionId,
    lang,
  } = result;
  if (
    name.length < 2 ||
    name.length > 100 ||
    company.length > 150 ||
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  )
    return null;
  if (
    /[\u0000-\u001f]/u.test(name + company + email) ||
    website ||
    !serviceIds.some((v) => v === service) ||
    !budgetValues.some((v) => v === budget)
  )
    return null;
  if (
    description.length < 20 ||
    description.length > 4000 ||
    !["en", "ka"].includes(lang) ||
    !/^[a-f\d]{8}-[a-f\d]{4}-4[a-f\d]{3}-[89ab][a-f\d]{3}-[a-f\d]{12}$/i.test(
      submissionId,
    )
  )
    return null;
  if (deadline) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(deadline)) return null;
    const date = new Date(deadline + "T00:00:00Z");
    if (
      !Number.isFinite(date.getTime()) ||
      !date.toISOString().startsWith(deadline)
    )
      return null;
  }
  return result;
}
