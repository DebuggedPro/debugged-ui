"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { SopDashboard } from "./sop";
import { templateBySlug } from "./index";
import "./site.css";

/** One template page: a slim bar with Copy code, then the live dashboard. */
export default function TemplateView({ slug, source }: { slug: string; source: string }) {
  const t = templateBySlug(slug)!;
  const [toast, setToast] = useState("");
  const [help, setHelp] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => { if (location.search.includes("shot=1")) document.documentElement.dataset.shot = "1"; }, []);
  const say = (s: string) => { setToast(s); clearTimeout(timer.current); timer.current = setTimeout(() => setToast(""), 1800); };
  const copy = async () => { try { await navigator.clipboard.writeText(source); say("Code copied"); } catch { say("Copy failed"); } };
  return (
    <div className="tpl-view">
      <div className="tpl-view__bar">
        <Link className="icon-btn" href="/templates" aria-label="All templates"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3.5 5.5 8l4.5 4.5" /></svg></Link>
        <h1>{t.name}<span className="free">Template</span></h1>
        <div className="tpl-view__acts">
          <button type="button" className="paste-help" onClick={() => setHelp(!help)} aria-expanded={help}><span>How to use</span><i aria-hidden="true">?</i></button>
          <button type="button" className="copy-code" onClick={copy} disabled={!source}>Copy code</button>
          <AnimatePresence>
            {help && (
              <motion.div className="paste-pop" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }}>
                <p>Copy code gives you one React file with the dashboard, its {t.name.toLowerCase()} data and every style inside.</p>
                <dl><dt>Install</dt><dd><code>npm i framer-motion</code></dd><dt>Use</dt><dd>Save as <code>{t.slug}-dashboard.tsx</code> and render the default export on a full page.</dd><dt>Your data</dt><dd>Edit the <code>TPL_…</code> object near the end of the file. See <Link href="/docs/templates">the docs</Link>.</dd></dl>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      <div className="tpl-view__stage up-stage p-tpl"><SopDashboard t={t} /></div>
      <AnimatePresence>{toast && (<motion.div className="play-toast" role="status" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }}>{toast}</motion.div>)}</AnimatePresence>
    </div>
  );
}
