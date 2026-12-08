"use client";
import { useEffect, useState } from "react";
import { TPL_DEFAULT_LOOK, TPL_LOOK_KEY, TPL_THEMES, type TplLook } from "./theme";

/* Appearance for the dashboard templates. Everything is CSS variables and data attributes on <html>,
   so the shell, the cards and the DUI controls all switch together. The choice lives in localStorage,
   and TPL_LOOK_SCRIPT applies it before the first paint. */
export function tplReadLook(): TplLook {
  try { return { ...TPL_DEFAULT_LOOK, ...JSON.parse(localStorage.getItem(TPL_LOOK_KEY) || "{}") }; } catch { return TPL_DEFAULT_LOOK; }
}
export function tplApplyLook(l: TplLook) {
  const h = document.documentElement;
  const th = TPL_THEMES.find((x) => x[0] === l.theme) ?? TPL_THEMES[0];
  const dark = l.mode === "Dark" || (l.mode === "System" && matchMedia("(prefers-color-scheme: dark)").matches);
  h.dataset.tplMode = dark ? "dark" : "light";
  h.dataset.tplDensity = l.density === "Compact" ? "compact" : "comfortable";
  h.dataset.tplRadius = l.radius.toLowerCase();
  h.style.setProperty("--t-accent", l.accent || th[1]);
  h.style.setProperty("--t-base", th[2]);
}
/** The saved look, kept in sync with <html> and localStorage, and with the OS when mode is System. */
export function useTplLook() {
  const [look, setLook] = useState<TplLook>(TPL_DEFAULT_LOOK);
  const [ready, setReady] = useState(false);
  useEffect(() => { setLook(tplReadLook()); setReady(true); }, []);
  useEffect(() => {
    if (!ready) return;
    tplApplyLook(look);
    try { localStorage.setItem(TPL_LOOK_KEY, JSON.stringify(look)); } catch {}
    if (look.mode !== "System") return;
    const mq = matchMedia("(prefers-color-scheme: dark)"); const on = () => tplApplyLook(look);
    mq.addEventListener("change", on); return () => mq.removeEventListener("change", on);
  }, [look, ready]);
  return [look, (p: Partial<TplLook>) => setLook((l) => ({ ...l, ...p })), ready] as const;
}
