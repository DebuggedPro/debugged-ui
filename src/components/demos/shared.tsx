"use client";
import { createContext, useContext, useEffect, useRef } from "react";
import { animate, useMotionValue } from "framer-motion";

export type Mode = "card" | "page";
export interface DemoProps { mode: Mode; variant?: string }
export const VARIANTS = ["filled", "bordered"] as const;
export type Variant = (typeof VARIANTS)[number];
export const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

/** Settings from the sidebar (name -> value). Demos read them with useOpt. */
export type Opts = Record<string, string | number>;
export const OptsCtx = createContext<Opts>({});
/** When set, Pair shows only this look (used by the copied code). */
export const VariantCtx = createContext<Variant | null>(null);

export function useOpt<T extends string | number>(name: string, fallback: T): T {
  const o = useContext(OptsCtx);
  const v = o[name];
  if (v === undefined || v === "") return fallback;
  return (typeof fallback === "number" ? Number(v) : v) as T;
}
/** "On"/"Off" switches from the sidebar. */
export function useFlag(name: string, fallback = true): boolean {
  const v = useContext(OptsCtx)[name];
  return v === undefined ? fallback : v === "On";
}

/** Shape and colour settings become CSS variables on the stage. */
export function optsToVars(o: Opts): Record<string, string> {
  const s: Record<string, string> = {};
  if (o["Ends"] === "Rounded") s["--ui-r"] = (typeof o["Corners"] === "number" && o["Corners"] < 28 ? o["Corners"] : 12) + "px";
  else if (typeof o["Corners"] === "number" && o["Corners"] < 28) s["--ui-r"] = o["Corners"] + "px";
  if (typeof o["Height"] === "number" && o["Height"] !== 44) s["--ui-h-md"] = Math.max(24, o["Height"]) + "px";
  if (typeof o["Outline"] === "number" && o["Outline"] !== 1) s["--ui-border"] = Math.min(6, o["Outline"]) + "px";
  if (typeof o["Animation speed"] === "number") s["--ui-speed"] = String(o["Animation speed"]);
  if (o["Size"] === "S") s["--ui-scale"] = "0.86"; else if (o["Size"] === "L") s["--ui-scale"] = "1.16";
  if (o["Colour"]) { s["--ui-accent"] = String(o["Colour"]); s["--ui-on"] = o["Colour"] === "#F5B800" ? "#1D1D1F" : "#FFFFFF"; }
  if (o["Font"] && o["Font"] !== "Manrope" && o["Font"] !== "Your site's font") s["--ui-font"] = `"${o["Font"]}", var(--font-sans)`;
  return s;
}

/** Animation speed from the sidebar: 2 means twice as fast. Springs get stiffer, durations shorter. */
export function useSpeed(): number {
  const v = Number(useContext(OptsCtx)["Animation speed"] ?? 1);
  return v > 0 ? v : 1;
}
export function fast<T extends Record<string, unknown>>(t: T, k: number): T {
  if (k === 1) return t;
  const r: Record<string, unknown> = { ...t };
  if (typeof r.stiffness === "number") r.stiffness = (r.stiffness as number) * k * k;
  if (typeof r.damping === "number") r.damping = (r.damping as number) * k;
  if (typeof r.duration === "number") r.duration = (r.duration as number) / k;
  if (typeof r.delay === "number") r.delay = (r.delay as number) / k;
  return r as T;
}

/** Page stages show the filled and the bordered look side by side, each under a small tag. */
export function Pair({ children, stack = false }: { children: (v: Variant) => React.ReactNode; stack?: boolean }) {
  const only = useContext(VariantCtx);
  if (only) return <div className="d-pair d-pair--one"><div className="d-col" data-variant={only}>{children(only)}</div></div>;
  return (
    <div className={`d-pair ${stack ? "d-pair--stack" : ""}`}>
      {VARIANTS.map((v) => (<div key={v} className="d-col" data-variant={v}><span className="d-tag">{cap(v)}</span>{children(v)}</div>))}
    </div>
  );
}
export const SPRING = { type: "spring" as const, stiffness: 520, damping: 34, mass: 0.9 };
export const SOFT = { type: "spring" as const, stiffness: 300, damping: 26 };

/** Light that follows the cursor: writes --mx/--my/--hov on the element; CSS draws the glow. */
export function lit(strength = 0.35) {
  return {
    onPointerMove: (e: React.PointerEvent<HTMLElement>) => { const el = e.currentTarget, r = el.getBoundingClientRect(); el.style.setProperty("--mx", `${e.clientX - r.left}px`); el.style.setProperty("--my", `${e.clientY - r.top}px`); el.style.setProperty("--hov", "1"); el.style.setProperty("--lit", String(strength)); },
    onPointerLeave: (e: React.PointerEvent<HTMLElement>) => { e.currentTarget.style.setProperty("--hov", "0"); },
  };
}

/** Lean: moves an element a few pixels towards the pointer while it hovers. */
export function lean(px = 3) {
  return {
    onPointerMove: (e: React.PointerEvent<HTMLElement>) => { const el = e.currentTarget, r = el.getBoundingClientRect(); const dx = (e.clientX - r.left) / r.width - 0.5, dy = (e.clientY - r.top) / r.height - 0.5; el.style.setProperty("--lx", `${(dx * 2 * px).toFixed(2)}px`); el.style.setProperty("--ly", `${(dy * 2 * px).toFixed(2)}px`); },
    onPointerLeave: (e: React.PointerEvent<HTMLElement>) => { e.currentTarget.style.setProperty("--lx", "0px"); e.currentTarget.style.setProperty("--ly", "0px"); },
  };
}

/** A marker with two edges on their own springs: the leading edge runs ahead and the trailing edge
 *  catches up, so the marker stretches while it moves (like the original's liquid markers). */
export function useEdges(target: [number, number] | null, lead = 520, trail = 260, stretch = 1) {
  const a = useMotionValue(target ? target[0] : 0);
  const b = useMotionValue(target ? target[1] : 0);
  const prev = useRef<[number, number] | null>(null);
  const k = useSpeed();
  useEffect(() => {
    if (!target) return;
    const p = prev.current; prev.current = target;
    if (!p) { a.set(target[0]); b.set(target[1]); return; }
    const forward = target[0] >= p[0];
    const slow = Math.max(40, trail + (lead - trail) * (1 - stretch));
    const fastT = { type: "spring" as const, stiffness: lead * k * k, damping: 34 * k, mass: 0.8 };
    const slowT = { type: "spring" as const, stiffness: slow * k * k, damping: 30 * k, mass: 0.9 };
    const ca = animate(a, target[0], forward ? slowT : fastT);
    const cb = animate(b, target[1], forward ? fastT : slowT);
    return () => { ca.stop(); cb.stop(); };
  }, [target?.[0], target?.[1]]); // eslint-disable-line react-hooks/exhaustive-deps
  return [a, b] as const;
}

/** Gooey filter: blobs drawn inside an element with filter:url(#id) melt into each other. */
export function Goo({ id, blur = 7 }: { id: string; blur?: number }) {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
      <defs><filter id={id} x="-20%" y="-50%" width="140%" height="200%">
        <feGaussianBlur in="SourceGraphic" stdDeviation={blur} result="b" />
        <feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9" result="g" />
        <feComposite in="SourceGraphic" in2="g" operator="atop" />
      </filter></defs>
    </svg>
  );
}
export const gooId = (raw: string) => "goo" + raw.replace(/[^a-zA-Z0-9]/g, "");
/** Splits "a|b" lines from the settings into [label, hint]. */
export const lines = (s: string) => s.split("\n").map((l) => l.trim()).filter(Boolean).map((l) => { const [a, b = ""] = l.split("|"); return [a.trim(), b.trim()] as [string, string]; });
