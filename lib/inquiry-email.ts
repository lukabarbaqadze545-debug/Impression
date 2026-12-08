import { getServices, pick, type Lang } from "./content";
import { budgetLabel, goalLabel, type InquiryData } from "./inquiry";

const entities: Record<string, string> = {
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
};

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => entities[character]);
}

export function inquiryEmail(data: InquiryData) {
  const lang: Lang = data.lang === "ka" ? "ka" : "en";
  const t = (en: string, ka: string) => pick(lang, en, ka);
  const title = t("Project inquiry", "პროექტის განაცხადი");
  const service = getServices(lang).find((item) => item.id === data.service)?.title || "—";
  const rows = [
    [t("Name", "სახელი და გვარი"), data.name],
    [t("Company", "კომპანია"), data.company],
    [t("Reply email", "საპასუხო ელფოსტა"), data.email],
    [t("Company website", "კომპანიის ვებსაიტი"), data.companyWebsite],
    [t("Language", "ენა"), t("English", "ქართული")],
    [t("Service", "სერვისი"), service],
    [t("Goal", "მიზანი"), goalLabel(data.goal, lang)],
    [t("Estimated budget", "სავარაუდო ბიუჯეტი"), budgetLabel(data.budget, lang)],
    [t("Desired deadline", "სასურველი ვადა"), data.deadline],
  ];
  const description = t("Project description", "პროექტის აღწერა");
  const subject = `IMPRESSION — ${title}${data.service ? " · " + service : ""}`;
  const text = [subject, "", ...rows.map(([label, value]) => `${label}: ${value || "—"}`),
    "", description, data.description].join("\n");
  const detailRows = rows.map(([label, value]) =>
    `<tr><th scope="row" align="left" style="padding:9px 10px 9px 0;color:#425778;font-weight:600;vertical-align:top;border-bottom:1px solid #dbe6f4">${label}</th><td style="padding:9px 0;color:#132549;overflow-wrap:anywhere;border-bottom:1px solid #dbe6f4">${escapeHtml(value || "—")}</td></tr>`,
  ).join("");
  const html = `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head>
    <body style="margin:0;background:#edf2fa;color:#132549;font-family:Arial,sans-serif;line-height:1.55">
      <table role="presentation" style="width:100%;background:#edf2fa"><tr><td align="center" style="padding:20px 8px">
        <table role="presentation" style="width:100%;max-width:620px;background:#fff;border:1px solid #ccdaec;border-collapse:collapse;text-align:left">
          <tr><td style="background:#101d36;color:#fff;padding:22px"><p style="margin:0 0 6px;color:#9ceaff;font-size:13px;font-weight:bold">IMPRESSION</p><h1 style="margin:0;font-size:24px">${title}</h1></td></tr>
          <tr><td style="padding:20px"><table style="width:100%;border-collapse:collapse;font-size:14px;table-layout:fixed">${detailRows}</table>
            <h2 style="margin:20px 0 6px;font-size:17px">${description}</h2>
            <div dir="auto" style="padding:12px;background:#eef5ff;overflow-wrap:anywhere">${escapeHtml(data.description).replace(/\r\n|\r|\n/g, "<br>")}</div>
            <p style="margin:17px 0 0;color:#425778;font-size:13px">${t("Reply to this email to contact the sender.", "განმცხადებელთან დასაკავშირებლად უპასუხეთ ამ წერილს.")}</p>
          </td></tr>
        </table>
      </td></tr></table>
    </body></html>`;
  return { subject, text, html };
}
