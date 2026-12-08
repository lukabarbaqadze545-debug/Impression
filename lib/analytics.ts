export const analyticsEnabled = process.env.NEXT_PUBLIC_ANALYTICS_ENABLED === "true";
export const consentCookie = "impression_consent_v1";
export const consentChange = "impression:consent";
export const inquiryAccepted = "impression:inquiry-accepted";

export const events = ["page_view", "project_view", "contact_click", "inquiry_start", "inquiry_accepted"] as const;
export type SiteEvent = typeof events[number];
export const pagePattern = /^\/(ka|en)(?:\/(?:contact|privacy|work\/(?:georoute|partisano)))?$/;
export const sources = ["direct", "facebook", "instagram", "other"] as const;
export const media = ["direct", "paid_social", "social", "referral", "other"] as const;
export const tagged = ["yes", "no"] as const;
const campaigns = (process.env.NEXT_PUBLIC_ANALYTICS_CAMPAIGNS || "").split(",")
  .map((campaign) => campaign.trim().toLowerCase())
  .filter((campaign) => /^[a-z0-9_-]{1,40}$/.test(campaign));
export const campaignLabels = ["none", "other", ...campaigns];

export function readChoice(cookie: string): "granted" | "denied" | null {
  const value = cookie.split(";").map((part) => part.trim()).find((part) => part.startsWith(consentCookie + "="));
  if (value === consentCookie + "=granted") return "granted";
  if (value === consentCookie + "=denied") return "denied";
  return null;
}
