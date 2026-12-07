"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import Brand from "./Brand";
import { pick, type Lang } from "@/lib/content";
export default function Header({ lang }: { lang: Lang }) {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  const home = "/" + lang;
  const t = (en: string, ka: string) => pick(lang, en, ka);
  const nav = [
    ["work", t("Work", "პროექტები")],
    ["services", t("Services", "სერვისები")],
    ["lab", t("The Lab", "ლაბორატორია")],
  ];
  const swap = (locale: string) => path.replace(/^\/(en|ka)/, "/" + locale);
  return (
    <header className="header">
      <div className="wrap head-inner">
        <Brand lang={lang} />
        <nav className="nav-desktop" aria-label={t("Navigation", "ნავიგაცია")}>
          {nav.map(([id, label]) => (
            <Link key={id} href={home + "#" + id}>
              {label}
            </Link>
          ))}
        </nav>
        <div className="head-actions">
          <div className="language" aria-label={t("Language", "ენა")}>
            {(["en", "ka"] as const).map((l) => (
              <Link
                key={l}
                href={swap(l)}
                hrefLang={l}
                lang={l}
                aria-current={lang === l ? "true" : undefined}
                onClick={(e) => {
                  if (window.location.search || window.location.hash) {
                    e.preventDefault();
                    window.location.assign(swap(l) + window.location.search + window.location.hash);
                  }
                }}
              >
                {l === "en" ? "EN" : "ქარ"}
              </Link>
            ))}
          </div>
          <Link className="head-contact" href={home + "/contact"}>
            {t("Contact", "კონტაქტი")}{" "}
            <span aria-hidden="true">+</span>
          </Link>
          <button
            className="menu-btn"
            onClick={() => setOpen(!open)}
            aria-label={t("Navigation menu", "ნავიგაციის მენიუ")}
            aria-expanded={open}
            aria-controls="mobile-nav"
          >
            <i />
            <i />
          </button>
        </div>
        {open && (
          <nav
            id="mobile-nav"
            className="mobile-nav"
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                setOpen(false);
                document.querySelector<HTMLButtonElement>(".menu-btn")?.focus();
              }
            }}
          >
            {[
              ...nav,
              ["/contact", t("Contact", "კონტაქტი")],
            ].map(([id, label]) => (
              <Link
                key={id}
                href={home + (id.startsWith("/") ? id : "#" + id)}
                onClick={() => setOpen(false)}
              >
                {label}
              </Link>
            ))}
          </nav>
        )}
      </div>
    </header>
  );
}
