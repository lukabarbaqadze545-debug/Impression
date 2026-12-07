function facebookLink(value: string | undefined) {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    if (url.protocol === "https:" && ["facebook.com", "www.facebook.com"].includes(url.hostname))
      return url.href;
  } catch {}
  return undefined;
}

export const contact = {
  facebook: facebookLink(process.env.CONTACT_FACEBOOK_URL),
  phone: process.env.CONTACT_PHONE,
  verificationSiteKey: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || undefined,
};
