"use client";
import Link from "next/link";
import { useState } from "react";
import { motion } from "framer-motion";
import Footer from "../Footer";
import { TEMPLATES } from "./index";
import type { TplIndustry } from "./model";
import "./site.css";

const LAYOUT_LABEL: Record<NonNullable<TplIndustry["layout"]>, string> = {
  xyroo: "Xyroo", focus: "Focus", ledger: "Ledger", queue: "Queue", board: "Board", book: "Book",
};

export default function TemplatesIndex() {
  const [q, setQ] = useState("");
  const shown = TEMPLATES.filter((t) => !q || `${t.name} ${t.blurb} ${t.org}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <main className="tpl-lib">
      <header className="tpl-lib__head">
        <span className="tpl-lib__kicker">Templates</span>
        <h1>A different dashboard for every industry.</h1>
        <p>Each card is a screenshot of that template. Six layouts cover the work: a ledger, a queue, a board, a day book, the Xyroo morning board and the dark Focus plan. {TEMPLATES.length} industries, each with its own day. Open one and copy the code.</p>
        <label className="upk-field tpl-lib__search">
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><circle cx="7" cy="7" r="4.75" /><path d="m10.5 10.5 3 3" strokeLinecap="round" /></svg>
          <input className="upk-q" type="search" placeholder="Search industries" aria-label="Search industries" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
        <p className="upk-status" role="status">{shown.length} of {TEMPLATES.length} templates shown</p>
      </header>
      <div className="tpl-grid">
        {shown.map((t, i) => (
          <motion.article key={t.slug} className="tpl-card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ type: "spring", stiffness: 260, damping: 26, delay: Math.min(i, 12) * 0.03 }}>
            <Link href={`/templates/${t.slug}`} className="tpl-card__link" aria-label={`${t.name}: open template`}>
              <div className="tpl-card__prev" data-layout={t.layout ?? "xyroo"}>
                <img src={`/template-shots/${t.slug}.jpg`} alt="" width={1200} height={750} />
              </div>
              <div className="tpl-card__body"><h3>{t.name}<span className="tpl-card__badge" data-layout={t.layout ?? "xyroo"}>{LAYOUT_LABEL[t.layout ?? "xyroo"]}</span></h3><p>{t.blurb}</p></div>
            </Link>
          </motion.article>
        ))}
      </div>
      {!shown.length && <div className="empty"><b>No templates match “{q}”</b><button type="button" className="pill" onClick={() => setQ("")}>Show all templates</button></div>}
      <Footer />
    </main>
  );
}
