"use client";

import Script from "next/script";
import { useCallback, useEffect, useRef } from "react";
import type { Lang } from "@/lib/content";

type Widget = {
  render: (element: HTMLElement, options: Record<string, string>) => string;
  remove: (id: string) => void;
  reset: (id: string) => void;
};
declare global {
  interface Window { turnstile?: Widget }
}

export default function ContactVerification({ siteKey, lang }: { siteKey: string; lang: Lang }) {
  const container = useRef<HTMLDivElement>(null);
  const widget = useRef<string | undefined>(undefined);

  const render = useCallback(() => {
    if (!container.current || !window.turnstile || widget.current !== undefined) return;
    widget.current = window.turnstile.render(container.current, {
      sitekey: siteKey, action: "contact", language: lang === "en" ? "en" : "auto",
      size: "flexible",
    });
  }, [lang, siteKey]);

  useEffect(() => {
    const form = container.current?.closest("form");
    const reset = () => {
      if (widget.current !== undefined) window.turnstile?.reset(widget.current);
    };
    render();
    form?.addEventListener("contact-verification-reset", reset);
    return () => {
      form?.removeEventListener("contact-verification-reset", reset);
      if (widget.current !== undefined) window.turnstile?.remove(widget.current);
      widget.current = undefined;
    };
  }, [render]);

  return (
    <>
      <div className="verification wide" ref={container} />
      <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" strategy="lazyOnload" onReady={render} />
    </>
  );
}
