function facebookLink(value: string | undefined) {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    if (url.protocol === "https:" && ["facebook.com", "www.facebook.com"].includes(url.hostname))
      return url.href;
  } catch {}
  return undefined;
}

function publicPhone(value: string | undefined) {
  if (!value || !/^[+\d ()-]+$/.test(value)) return undefined;
  const normalized = value.replace(/[ ()-]/g, "");
  if (!/^\+?[1-9]\d{7,14}$/.test(normalized)) return undefined;
  return { display: value.trim(), href: "tel:" + normalized };
}

const email = process.env.CONTACT_EMAIL?.trim();
export const contact = {
  email: email && /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(email) ? email : undefined,
  facebook: facebookLink(process.env.CONTACT_FACEBOOK_URL),
  phone: publicPhone(process.env.CONTACT_PHONE),
  verificationSiteKey: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || undefined,
};
