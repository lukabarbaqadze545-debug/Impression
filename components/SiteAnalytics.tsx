"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { campaignLabels, consentChange, inquiryAccepted, media, pagePattern, readChoice, sources, type SiteEvent } from "@/lib/analytics";

const empty = { source: "direct", medium: "direct", campaign: "none", tagged: "no" };

function attribution() {
  const params = new URLSearchParams(window.location.search);
  let source = (params.get("utm_source") || "").toLowerCase();
  const medium = (params.get("utm_medium") || "").toLowerCase();
  const campaign = (params.get("utm_campaign") || "").toLowerCase();
  if (!source && !medium && !campaign && !params.has("fbclid")) {
    try {
      const previous = JSON.parse(sessionStorage.getItem("impression_campaign") || "null");
      if (previous?.tagged === "yes" && sources.includes(previous.source) &&
        media.includes(previous.medium) && campaignLabels.includes(previous.campaign)) {
        return { source: previous.source, medium: previous.medium, campaign: previous.campaign, tagged: "yes" };
      }
    } catch {}
    return empty;
  }
  if (!source && params.has("fbclid")) source = "facebook";
  const value = {
    source: ["facebook", "fb", "meta", "facebook.com"].includes(source) ? "facebook" : ["ig", "instagram"].includes(source) ? "instagram" : "other",
    medium: ["cpc", "paid", "paid_social", "paidsocial"].includes(medium) ? "paid_social" : ["social", "referral"].includes(medium) ? medium : "other",
    campaign: campaign ? (campaignLabels.includes(campaign) ? campaign : "other") : "none",
    tagged: "yes",
  };
  try { sessionStorage.setItem("impression_campaign", JSON.stringify(value)); } catch {}
  return value;
}

export default function SiteAnalytics() {
  const path = (usePathname() || "").replace(/\/$/, "");
  useEffect(() => {
    if (!pagePattern.test(path)) return;
    let viewed = false;
    let started = false;
    function send(event: SiteEvent) {
      if (readChoice(document.cookie) !== "granted") return;
      void fetch("/api/analytics", {
        method: "POST", keepalive: true, referrerPolicy: "no-referrer",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ event, path, ...attribution() }),
      }).catch(() => {});
    }
    function view() {
      if (readChoice(document.cookie) !== "granted" || viewed) return;
      viewed = true;
      send("page_view");
      if (path.includes("/work/")) send("project_view");
    }
    function click(event: MouseEvent) {
      if (event.target instanceof Element && event.target.closest("button[data-analytics-contact]")) {
        send("contact_click");
        return;
      }
      const link = event.target instanceof Element && event.target.closest<HTMLAnchorElement>("a[href]");
      if (!link) return;
      const url = new URL(link.href, location.href);
      if (["mailto:", "tel:"].includes(url.protocol) || link.closest(".contact-channels") ||
        (url.origin === location.origin && (/^\/(ka|en)\/contact$/.test(url.pathname) || url.hash === "#inquiry"))) {
        send("contact_click");
      }
    }
    function input(event: Event) {
      if (!started && event.target instanceof Element && event.target.closest(".inquiry-form") && readChoice(document.cookie) === "granted") {
        started = true;
        send("inquiry_start");
      }
    }
    const accepted = () => send("inquiry_accepted");
    view();
    window.addEventListener(consentChange, view);
    window.addEventListener(inquiryAccepted, accepted);
    document.addEventListener("click", click);
    document.addEventListener("input", input);
    return () => {
      window.removeEventListener(consentChange, view);
      window.removeEventListener(inquiryAccepted, accepted);
      document.removeEventListener("click", click);
      document.removeEventListener("input", input);
    };
  }, [path]);
  return null;
}
