import { contact } from "@/lib/contact";
import { pick, type Lang } from "@/lib/content";

export default function ContactChannels({ lang }: { lang: Lang }) {
  const channels = [
    [pick(lang, "Email", "ელფოსტა"), contact.email, contact.email && "mailto:" + contact.email],
    [pick(lang, "Phone", "ტელეფონი"), contact.phone?.display, contact.phone?.href],
    ["Facebook", "Facebook", contact.facebook],
  ];
  if (!channels.some(([, , href]) => href)) return null;
  return (
    <address className="contact-channels">
      {channels.map(([label, value, href]) => href && (
        <a href={href} key={label}>
          <span>{label}</span><strong>{value}</strong><i aria-hidden="true">↗</i>
        </a>
      ))}
    </address>
  );
}
