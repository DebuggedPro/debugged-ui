"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { byId } from "@/lib/catalog";

/** Old share links use /component?c=<id>. A static host has one page, so the redirect runs in the browser. */
export default function QueryRedirect() {
  const router = useRouter();
  useEffect(() => {
    const c = new URLSearchParams(window.location.search).get("c");
    if (c && byId(c)) router.replace(`/component/${c}`);
  }, [router]);
  return null;
}
