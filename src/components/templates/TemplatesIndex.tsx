"use client";
import Link from "next/link";
import { useState } from "react";
import { motion } from "framer-motion";
import Footer from "../Footer";
import { TEMPLATES } from "./index";
import type { TplIndustry } from "./model";
import "./site.css";

/** A small, static picture of the dashboard: top bar, greeting, day score, KPI card and SOP cards. */
function TplPreview({ t }: { t: TplIndustry }) {
  const steps = t.routines.flatMap((r) => r.steps);
  const pct = Math.round((steps.filter((s) => s.done).length / Math.max(1, steps.length)) * 100);
  return (
    <div className="tpv" aria-hidden="true">
      <div className="tpv__top"><i style={{ background: t.accent }} /><b>Xyroo</b><span /><span /><span /><em /></div>
      <div className="tpv__greet"><i /><b>Hi, Kanes!</b><small>Today&apos;s SOP</small></div>
      <div className="tpv__cols">
        <div className="tpv__left">
          <b className="tpv__pct">{pct}<sup>%</sup></b>
          <div className="tpv__stat">{t.kpis.slice(0, 3).map((k) => (<span key={k.label}><b>{k.value}</b>{k.label}</span>))}</div>
        </div>
        <div className="tpv__mid">
          {t.routines[0]?.steps.slice(0, 3).map((s, i) => (
            <div key={s.id} className="tpv__card" style={{ rotate: `${[-2, 1.5, -1][i]}deg` }}><b>{s.label}</b><span data-tag={s.tag}>{s.tag}</span></div>
          ))}
        </div>
        <div className="tpv__right"><span /><span /><span /><div className="tpv__voice" /></div>
      </div>
    </div>
  );
}

export default function TemplatesIndex() {
  const [q, setQ] = useState("");
  const shown = TEMPLATES.filter((t) => !q || `${t.name} ${t.blurb} ${t.org}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <main className="tpl-lib">
      <header className="tpl-lib__head">
        <span className="tpl-lib__kicker">Templates</span>
        <h1>A daily SOP dashboard for every industry.</h1>
        <p>Each template is the screen a manager opens every morning: today&apos;s completion, the day&apos;s numbers, SOP and shift cards, quick requests and the handover. One shell, built from DUI components, with {TEMPLATES.length} industries of realistic data. Open one, switch its appearance, and copy the code.</p>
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
              <div className="tpl-card__prev"><TplPreview t={t} /></div>
              <div className="tpl-card__body"><h3>{t.name}{t.layout === "focus" && <span className="tpl-card__badge">Focus</span>}</h3><p>{t.blurb}</p></div>
            </Link>
          </motion.article>
        ))}
      </div>
      {!shown.length && <div className="empty"><b>No templates match “{q}”</b><button type="button" className="pill" onClick={() => setQ("")}>Show all templates</button></div>}
      <Footer />
    </main>
  );
}
