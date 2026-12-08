"use client";
import Link from "next/link";
import { forwardRef, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CATEGORIES, ITEMS, type Category, type Item } from "@/lib/catalog";
import { Demo } from "./demos";
import Footer from "./Footer";

const HEART = (<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.3s-7.6-4.5-7.6-10.2A4.3 4.3 0 0 1 12 7.4a4.3 4.3 0 0 1 7.6 2.7c0 5.7-7.6 10.2-7.6 10.2Z" /></svg>);
const SHARE = (<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V4m0 0L8 8m4-4 4 4M6 12v6.5A1.5 1.5 0 0 0 7.5 20h9a1.5 1.5 0 0 0 1.5-1.5V12" /></svg>);

function Card({ item }: { item: Item }) {
  const [liked, setLiked] = useState(false);
  const [pop, setPop] = useState(false);
  const [note, setNote] = useState("");
  useEffect(() => { try { setLiked(JSON.parse(localStorage.getItem("debugged-ui:liked") || "[]").includes(item.id)); } catch {} }, [item.id]);
  const like = (e: React.MouseEvent) => { e.preventDefault(); e.stopPropagation(); const on = !liked; setLiked(on); setPop(false); requestAnimationFrame(() => setPop(on));
    try { const s = new Set<string>(JSON.parse(localStorage.getItem("debugged-ui:liked") || "[]")); if (on) s.add(item.id); else s.delete(item.id); localStorage.setItem("debugged-ui:liked", JSON.stringify([...s])); } catch {} };
  const share = async (e: React.MouseEvent) => { e.preventDefault(); e.stopPropagation(); const url = `${location.origin}/component/${item.id}`;
    try { await navigator.clipboard.writeText(url); setNote("Link copied"); } catch { setNote("Copy failed"); } setTimeout(() => setNote(""), 1600); };
  return (
    <motion.article layout className="card" initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-40px" }} transition={{ type: "spring", stiffness: 260, damping: 26 }}>
      <Link href={`/component/${item.id}`} className="card-link" aria-label={`${item.name}: open component`}>
        <div className="card-prev">
          <div className="card-demo" data-id={item.id} aria-hidden="true"><Demo id={item.id} mode="card" /></div>
          <div className="acts" data-note={note ? "on" : undefined}>
            <button type="button" className={`act ${pop ? "pop" : ""}`} aria-label={`Like ${item.name}`} aria-pressed={liked} onClick={like}>{HEART}</button>
            <button type="button" className="act" aria-label={`Share ${item.name}`} onClick={share}>{SHARE}</button>
            <span className="act-note" role="status" aria-live="polite">{note}</span>
          </div>
        </div>
        <div className="card-body">
          <h3>{item.name}</h3>
          <span className="card-cat">{item.category}</span>
        </div>
        {item.copies !== null && (
          <div className="card-copies"><svg viewBox="0 0 12 12" aria-hidden="true"><rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1.5" /><path d="M2 8V3a1 1 0 0 1 1-1h5" /></svg><span>{item.copies} copies</span></div>
        )}
      </Link>
    </motion.article>
  );
}

const Library = forwardRef<HTMLDivElement>(function Library(_, ref) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<Category | "All">("All");
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "/" && !(e.target as HTMLElement).closest("input,textarea")) { e.preventDefault(); input.current?.focus(); } };
    addEventListener("keydown", k); return () => removeEventListener("keydown", k);
  }, []);
  const counts = useMemo(() => Object.fromEntries(CATEGORIES.map((c) => [c, ITEMS.filter((i) => i.category === c).length])), []);
  const shown = ITEMS.filter((i) => (cat === "All" || i.category === cat) && (!q || `${i.name} ${i.category} ${i.summary}`.toLowerCase().includes(q.toLowerCase())));
  return (
    <section className="lib" id="components" ref={ref} aria-labelledby="all">
      <h2 id="all" className="upk-status">All components</h2>
      <div className="upk-search">
        <div className="bar">
          <label className="upk-field">
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><circle cx="7" cy="7" r="4.75" /><path d="m10.5 10.5 3 3" strokeLinecap="round" /></svg>
            <input ref={input} className="upk-q" type="search" placeholder="Search components" aria-label="Search components" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === "Escape" && setQ("")} />
            {q ? (<button type="button" className="upk-x" aria-label="Clear search" onClick={() => { setQ(""); input.current?.focus(); }}><svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="M4 4l8 8M12 4l-8 8" /></svg></button>) : (<kbd className="upk-key">/</kbd>)}
          </label>
        </div>
        <div className="upk-chips" role="radiogroup" aria-label="Category">
          {(["All", ...CATEGORIES] as const).map((c) => (
            <button key={c} type="button" role="radio" className="upk-chip" aria-checked={cat === c} onClick={() => setCat(c)}>
              {c}<span>{c === "All" ? ITEMS.length : counts[c]}</span>
            </button>
          ))}
        </div>
        <p className="upk-status" role="status">{shown.length} of {ITEMS.length} components shown</p>
      </div>
      <motion.div layout className="grid">
        <AnimatePresence mode="popLayout">
          {shown.map((i) => (<Card key={i.id} item={i} />))}
        </AnimatePresence>
      </motion.div>
      {!shown.length && (
        <div className="empty"><b>No components match “{q}”</b><span style={{ color: "var(--site-soft)", fontSize: 13 }}>Try another word, or clear the search.</span>
          <button type="button" className="pill" onClick={() => { setQ(""); setCat("All"); }}>Show all components</button></div>
      )}
      <Footer />
    </section>
  );
});
export default Library;
