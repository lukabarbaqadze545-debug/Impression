"use client";

import { usePathname } from "next/navigation";
import PageError from "@/components/PageError";

export default function ErrorPage({ reset }: { reset: () => void }) {
  const path = usePathname();
  return <PageError lang={path?.split("/")[1] === "en" ? "en" : "ka"} retry={reset} />;
}
