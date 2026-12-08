"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const LINKS = [
  { href: "/#components", label: "Components", match: (p: string) => p.startsWith("/component") },
  { href: "/templates", label: "Templates", match: (p: string) => p.startsWith("/templates") },
  { href: "/docs", label: "Docs", match: (p: string) => p.startsWith("/docs") },
];

/** Main site links. "inline" is the desktop row, "menu" is the phone menu button with a drop-down. */
export default function SiteLinks({ mode = "inline" }: { mode?: "inline" | "menu" }) {
  const path = usePathname() || "/";
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { setOpen(false); }, [path]);
  useEffect(() => { if (!open) return; const off = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); }; addEventListener("pointerdown", off); return () => removeEventListener("pointerdown", off); }, [open]);
  const items = LINKS.map((l) => (
    <Link key={l.href} href={l.href} className="link" aria-current={l.match(path) ? "page" : undefined} onClick={() => setOpen(false)}>{l.label}</Link>
  ));
  if (mode === "inline") return <nav className="sl-row" aria-label="Main">{items}</nav>;
  return (
    <div className="sl-menu" ref={box}>
      <button type="button" className="sl-menu__btn" aria-expanded={open} aria-label="Menu" onClick={() => setOpen(!open)}>
        <svg viewBox="0 0 20 20" aria-hidden="true"><path d={open ? "M5 5l10 10M15 5 5 15" : "M3 6h14M3 10h14M3 14h14"} /></svg>
      </button>
      <AnimatePresence>
        {open && (
          <motion.nav className="sl-menu__pop" aria-label="Main" initial={{ opacity: 0, y: -6, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -4 }} transition={{ type: "spring", stiffness: 500, damping: 32 }}>
            {items}
          </motion.nav>
        )}
      </AnimatePresence>
    </div>
  );
}
