"use client";

import { usePathname } from "next/navigation";
import PageError from "@/components/PageError";

export default function NotFound() {
  return <PageError lang={usePathname()?.split("/")[1] === "en" ? "en" : "ka"} />;
}
