"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Logo from "../Logo";
import { useWaitlist } from "../Waitlist";
import { ITEMS } from "@/lib/catalog";
import { DOCS, docHref } from "@/lib/docs";
import { GITHUB_URL, GROUPS, badgeOf, groupSlug, itemsIn } from "@/lib/site";
import { SearchButton, useSite } from "./SiteProvider";

const I = {
  chev: "M6 9l6 6 6-6",
  menu: "M4 7h16M4 12h16M4 17h16",
  close: "M6 6l12 12M18 6 6 18",
  sun: "M12 4V2.5M12 21.5V20M4 12H2.5M21.5 12H20M6.3 6.3 5.2 5.2M18.8 18.8l-1.1-1.1M6.3 17.7l-1.1 1.1M18.8 5.2l-1.1 1.1M12 16.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9Z",
  moon: "M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z",
  sliders: "M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4",
  heart: "M12 20.3s-7.6-4.5-7.6-10.2A4.3 4.3 0 0 1 12 7.4a4.3 4.3 0 0 1 7.6 2.7c0 5.7-7.6 10.2-7.6 10.2Z",
};
export const Svg = ({ d, size = 18 }: { d: string; size?: number }) => (<svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true"><path d={d} /></svg>);
const GH = (<svg viewBox="0 0 16 16" width="17" height="17" aria-hidden="true" style={{ fill: "currentColor", stroke: "none" }}><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" /></svg>);

export function BadgeTag({ b }: { b: string | null }) { return b ? <span className={`dx-badge dx-badge--${b.toLowerCase()}`}>{b}</span> : null; }

/** Preferences: code language and package manager, used by every Code tab and install command. */
function PrefsMenu() {
  const { prefs, setPrefs } = useSite();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { if (!open) return; const off = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); }; addEventListener("pointerdown", off); return () => removeEventListener("pointerdown", off); }, [open]);
  return (
    <div className="dx-prefs" ref={box}>
      <button type="button" className="dx-iconbtn" aria-label="Code preferences" aria-expanded={open} onClick={() => setOpen(!open)}><Svg d={I.sliders} /></button>
      <AnimatePresence>
        {open && (
          <motion.div className="dx-pop" initial={{ opacity: 0, y: -6, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -4 }} transition={{ type: "spring", stiffness: 520, damping: 34 }}>
            <b>Preferences</b>
            <span className="dx-pop__label">Language</span>
            <div className="dx-tabs dx-tabs--sm" role="radiogroup" aria-label="Language">
              {(["ts", "js"] as const).map((l) => <button key={l} type="button" role="radio" aria-checked={prefs.lang === l} onClick={() => setPrefs({ lang: l })}>{l === "ts" ? "TypeScript" : "JavaScript"}</button>)}
            </div>
            <span className="dx-pop__label">Package manager</span>
            <div className="dx-tabs dx-tabs--sm" role="radiogroup" aria-label="Package manager">
              {(["npm", "pnpm", "yarn", "bun"] as const).map((p) => <button key={p} type="button" role="radio" aria-checked={prefs.pm === p} onClick={() => setPrefs({ pm: p })}>{p}</button>)}
            </div>
            <small>Every Code tab and install command follows these. Styles ship as scoped CSS inside each file.</small>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function TopBar({ onMenu, menuOpen }: { onMenu?: () => void; menuOpen?: boolean }) {
  const path = usePathname() || "/";
  const { theme, toggleTheme } = useSite();
  const { open } = useWaitlist();
  const links = [
    { href: "/components", label: "Components", on: path.startsWith("/component") },
    { href: "/templates", label: "Templates", on: path.startsWith("/templates") },
    { href: "/docs", label: "Docs", on: path.startsWith("/docs") },
  ];
  return (
    <header className="dx-top">
      {onMenu && <button type="button" className="dx-iconbtn dx-burger" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} onClick={onMenu}><Svg d={menuOpen ? I.close : I.menu} /></button>}
      <Logo />
      <span className="dx-crumb">/</span>
      <nav className="dx-links" aria-label="Main">{links.map((l) => <Link key={l.href} href={l.href} aria-current={l.on ? "page" : undefined}>{l.label}</Link>)}</nav>
      <div className="dx-top__end">
        <SearchButton />
        <PrefsMenu />
        <button type="button" className="dx-iconbtn" aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"} onClick={toggleTheme}><Svg d={theme === "dark" ? I.sun : I.moon} /></button>
        <a className="dx-iconbtn" href={GITHUB_URL} target="_blank" rel="noreferrer" aria-label="Nitin Kanish on GitHub">{GH}</a>
        <button type="button" className="dx-cta" onClick={open}>Get early access</button>
      </div>
    </header>
  );
}

function Sidebar({ onNavigate }: { onNavigate: () => void }) {
  const path = usePathname() || "/";
  const { favs, templates } = useSite();
  const [q, setQ] = useState("");
  const [shut, setShut] = useState<Set<string>>(new Set(["Templates"]));
  const nav = useRef<HTMLElement>(null);
  useEffect(() => { nav.current?.querySelector<HTMLElement>('[aria-current="page"]')?.scrollIntoView({ block: "nearest" }); }, [path]);
  const s = q.trim().toLowerCase();
  const toggle = (t: string) => setShut((o) => { const n = new Set(o); if (n.has(t)) n.delete(t); else n.add(t); return n; });
  const link = (href: string, label: React.ReactNode, key: string, extra?: React.ReactNode) => (
    <Link key={key} href={href} className="dx-side__link" aria-current={path === href ? "page" : undefined} onClick={onNavigate}>{label}{extra}</Link>
  );
  const docGroups = ["Get started", "Guides", "Project"] as const;
  return (
    <nav className="dx-side__nav" aria-label="Docs and components" ref={nav}>
      <Link href="/components" className="dx-side__all" aria-current={path === "/components" ? "page" : undefined} onClick={onNavigate}>
        <Svg d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" size={16} />Browse all components<span>{ITEMS.length}</span>
      </Link>
      <label className="dx-side__filter"><Svg d="M10.5 18a7.5 7.5 0 1 0 0-15 7.5 7.5 0 0 0 0 15ZM16 16l5 5" size={14} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Filter ${ITEMS.length} components…`} aria-label="Filter components" /></label>
      {!s && docGroups.map((g) => (
        <div className="dx-side__grp" key={g}>
          <span className="dx-side__h">{g}</span>
          {DOCS.filter((d) => d.group === g).map((d) => link(docHref(d.slug), d.title, d.slug, d.slug === "favourites" && favs.length ? <span className="dx-side__n">{favs.length}</span> : null))}
        </div>
      ))}
      {GROUPS.map((g) => {
        const items = itemsIn(g.ids).filter((i) => !s || `${i.name} ${i.summary}`.toLowerCase().includes(s));
        if (!items.length) return null;
        const isShut = !s && shut.has(g.title);
        return (
          <div className="dx-side__grp" key={g.title}>
            <button type="button" className="dx-side__h dx-side__h--btn" aria-expanded={!isShut} onClick={() => toggle(g.title)}>{g.title}<span>{g.ids.length}</span><Svg d={I.chev} size={14} /></button>
            {!isShut && items.map((i) => link(`/component/${i.id}`, <><span className="dx-side__name">{i.name}</span>{favs.includes(i.id) && <span className="dx-side__fav" aria-label="Favourite"><Svg d={I.heart} size={11} /></span>}</>, i.id, <BadgeTag b={badgeOf(i)} />))}
          </div>
        );
      })}
      {(() => {
        const list = templates.filter((t) => !s || t.name.toLowerCase().includes(s));
        if (!list.length) return null;
        const isShut = !s && shut.has("Templates");
        return (
          <div className="dx-side__grp">
            <button type="button" className="dx-side__h dx-side__h--btn" aria-expanded={!isShut} onClick={() => toggle("Templates")}>Templates<span>{templates.length}</span><Svg d={I.chev} size={14} /></button>
            {!isShut && <>{link("/templates", "All templates", "tpl-all")}{list.map((t) => link(`/templates/${t.slug}`, t.name, t.slug, t.focus ? <span className="dx-badge dx-badge--focus">Focus</span> : null))}</>}
          </div>
        );
      })()}
      {s && !GROUPS.some((g) => itemsIn(g.ids).some((i) => `${i.name} ${i.summary}`.toLowerCase().includes(s))) && <p className="dx-side__none">No components match “{q}”.</p>}
    </nav>
  );
}

/** The docs-style app shell: sticky top bar, sidebar (a drawer on phones) and the page. */
export default function DocsShell({ children, wide = false }: { children: React.ReactNode; wide?: boolean }) {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  useEffect(() => { setOpen(false); }, [path]);
  useEffect(() => { document.documentElement.style.overflow = open ? "hidden" : ""; return () => { document.documentElement.style.overflow = ""; }; }, [open]);
  return (
    <div className="dx">
      <TopBar onMenu={() => setOpen(!open)} menuOpen={open} />
      <div className="dx-body">
        <aside className="dx-side" data-open={open}>
          <Sidebar onNavigate={() => setOpen(false)} />
        </aside>
        <AnimatePresence>{open && <motion.div className="dx-scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />}</AnimatePresence>
        <main className={`dx-main ${wide ? "dx-main--wide" : ""}`} id="main">{children}</main>
      </div>
    </div>
  );
}
export { groupSlug };
