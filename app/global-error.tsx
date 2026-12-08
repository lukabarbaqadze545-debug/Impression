"use client";

import PageError from "@/components/PageError";
import "./globals.css";

export default function GlobalError({ reset }: { reset: () => void }) {
  return <html lang="ka"><body><PageError lang="ka" retry={reset} /></body></html>;
}
