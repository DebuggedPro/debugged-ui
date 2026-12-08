"use client";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { SearchEntry } from "./SiteProvider";

const ICONS: Record<SearchEntry["kind"], string> = {
  Component: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 16.5h7M16.5 13v7",
  Template: "M4 5h16v14H4zM4 9h16M9 9v10",
  Docs: "M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5",
  Section: "M5 7h14M5 12h14M5 17h9",
  Category: "M4 6h6v6H4zM14 6h6v6h-6zM4 16h16",
};
const score = (e: SearchEntry, q: string) => {
  const t = e.title.toLowerCase();
  if (t === q) return 100;
  if (t.startsWith(q)) return 80;
  if (t.split(/\s+/).some((w) => w.startsWith(q))) return 60;
  if (t.includes(q)) return 50;
  if (e.words.toLowerCase().includes(q)) return 20;
  return 0;
};

/** Cmd-K search over components, templates, docs pages and their sections. */
export default function SearchModal({ open, seed, onClose, index, favs }: { open: boolean; seed: string; onClose: () => void; index: SearchEntry[]; favs: string[] }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [hi, setHi] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => { if (open) { setQ(seed); setHi(0); requestAnimationFrame(() => input.current?.focus()); } }, [open, seed]);
  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) {
      const fav = index.filter((e) => e.kind === "Component" && favs.some((f) => e.href.endsWith(`/${f}`)));
      const start = index.filter((e) => e.kind === "Docs").slice(0, 4);
      const fresh = index.filter((e) => e.kind === "Component" && e.sub.includes("New")).slice(0, 5);
      return [...fav.map((e) => ({ ...e, group: "Favourites" })), ...start.map((e) => ({ ...e, group: "Get started" })), ...fresh.map((e) => ({ ...e, group: "New components" }))];
    }
    return index.map((e) => ({ e, s: score(e, s) })).filter((x) => x.s > 0).sort((a, b) => b.s - a.s).slice(0, 40).map(({ e }) => ({ ...e, group: e.kind === "Section" ? "Docs sections" : e.kind === "Category" ? "Categories" : `${e.kind}s` }));
  }, [q, index, favs]);
  useEffect(() => { list.current?.querySelector<HTMLElement>(`[data-i="${hi}"]`)?.scrollIntoView({ block: "nearest" }); }, [hi]);
  const go = (href: string) => { onClose(); router.push(href); };
  let last = "";
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="dx-k" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
          <motion.div className="dx-k__box" role="dialog" aria-modal="true" aria-label="Search" initial={{ opacity: 0, y: -12, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8, scale: 0.98 }} transition={{ type: "spring", stiffness: 520, damping: 36 }}>
            <label className="dx-k__field">
              <svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.75" /><path d="m10.5 10.5 3 3" /></svg>
              <input ref={input} value={q} placeholder="Search components, templates and docs" aria-label="Search" role="combobox" aria-expanded="true" aria-controls="dx-k-list" aria-activedescendant={results[hi] ? `dx-k-${hi}` : undefined}
                onChange={(e) => { setQ(e.target.value); setHi(0); }}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") { e.preventDefault(); setHi((h) => Math.min(results.length - 1, h + 1)); }
                  if (e.key === "ArrowUp") { e.preventDefault(); setHi((h) => Math.max(0, h - 1)); }
                  if (e.key === "Enter" && results[hi]) { e.preventDefault(); go(results[hi].href); }
                  if (e.key === "Escape") { e.preventDefault(); onClose(); }
                }} />
              <kbd>esc</kbd>
            </label>
            <div className="dx-k__list" id="dx-k-list" role="listbox" ref={list}>
              {results.map((r, i) => {
                const head = r.group !== last ? r.group : ""; last = r.group;
                return (
                  <div key={r.href + r.title + i}>
                    {head && <div className="dx-k__group">{head}</div>}
                    <button type="button" id={`dx-k-${i}`} data-i={i} role="option" aria-selected={i === hi} className="dx-k__row" onPointerMove={() => setHi(i)} onClick={() => go(r.href)}>
                      <span className="dx-k__ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d={ICONS[r.kind]} /></svg></span>
                      <span className="dx-k__t"><b>{r.title}</b><small>{r.sub}</small></span>
                      <span className="dx-k__go" aria-hidden="true">↵</span>
                    </button>
                  </div>
                );
              })}
              {!results.length && <p className="dx-k__empty">Nothing matches “{q}”. Try a component name such as “switch”, or a word such as “loader”.</p>}
            </div>
            <div className="dx-k__foot"><span><kbd>↑</kbd><kbd>↓</kbd> Move</span><span><kbd>↵</kbd> Open</span><span><kbd>esc</kbd> Close</span><span className="dx-k__count">{index.filter((e) => e.kind === "Component").length} components · {index.filter((e) => e.kind === "Template").length} templates</span></div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
