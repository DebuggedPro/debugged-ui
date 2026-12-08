"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { Item } from "@/lib/catalog";
import { PANELS, type PanelRow } from "@/lib/panels";
import { Demo } from "./demos";
import { OptsCtx, optsToVars } from "./demos/shared";

const CHEV = (<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4" /></svg>);
const PANEL_ICON = (<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="2" y="3" width="12" height="10" rx="2.5" /><path d="M6.5 3v10" /></svg>);
const BACK = (<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3.5 5.5 8l4.5 4.5" /></svg>);
const SWATCHES = ["", "#2447F0", "#0E7A4E", "#E5484D", "#F5B800"];

function Row({ row, value, onChange }: { row: PanelRow; value: string | number; onChange: (v: string | number) => void }) {
  if (row.kind === "seg") {
    return (
      <div className="fs fs--seg"><span className="fs__name">{row.name}</span>
        <div className="seg" role="group" aria-label={row.name}>
          {row.opts!.map((o) => (<button key={o} type="button" aria-pressed={value === o} onClick={() => onChange(o)}>{o}</button>))}
        </div>
      </div>
    );
  }
  if (row.kind === "range") {
    const min = row.min ?? 0, max = row.max ?? 100, v = Number(value);
    return (
      <label className={`fs ${v !== row.def ? "is-changed" : ""}`} style={{ "--p": (v - min) / (max - min) } as React.CSSProperties}>
        <span className="fs__name">{row.name}</span>
        <input type="range" min={min} max={max} step={row.step ?? 1} value={v} onChange={(e) => onChange(+e.target.value)} />
        <output>{v}{row.unit ?? ""}</output>
      </label>
    );
  }
  if (row.kind === "swatch") {
    return (
      <div className="fs fs--sw" role="radiogroup" aria-label="Colour">
        {SWATCHES.map((c) => (
          <button key={c || "bw"} type="button" role="radio" aria-checked={value === c} aria-label={c || "Black and white"} onClick={() => onChange(c)}
            style={{ background: c || "linear-gradient(135deg,#111 50%,#fff 50%)" }} />
        ))}
        <span className="sw-custom" />
      </div>
    );
  }
  if (row.kind === "check") {
    const on = value === "On";
    return (<button type="button" className="fs fs--check" role="switch" aria-checked={on} onClick={() => onChange(on ? "Off" : "On")}><span className="fs__name">{row.name}</span><i aria-hidden="true" /></button>);
  }
  const text = String(value ?? "");
  const multi = text.includes("\n");
  return (
    <label className={`fs fs--text ${multi ? "fs--area" : ""} ${value !== row.def ? "is-changed" : ""}`}>
      <span className="fs__name">{row.name}</span>
      {multi
        ? <textarea className="fs__text" value={text} rows={Math.min(8, text.split("\n").length)} spellCheck={false} onChange={(e) => onChange(e.target.value)} />
        : <input className="fs__text" value={text} spellCheck={false} onChange={(e) => onChange(e.target.value)} />}
    </label>
  );
}

/** Fills the copied source with the look and the settings chosen in the sidebar. */
function buildCode(source: string, variant: string, vals: Record<string, string | number>, initial: Record<string, string | number>) {
  const changed: Record<string, string | number> = {};
  for (const k of Object.keys(vals)) if (k !== "Copy as" && vals[k] !== initial[k]) changed[k] = vals[k];
  const v = variant === "Bordered" ? "bordered" : variant === "Filled" ? "filled" : "null";
  return source.replace("/*@VARIANT*/null", v === "null" ? "null" : JSON.stringify(v)).replace("/*@OPTS*/{}", JSON.stringify(changed, null, 2).replace(/\n/g, "\n  "));
}

export default function ComponentPage({ item, source }: { item: Item; source: string }) {
  const panel = PANELS[item.id] ?? PANELS.default;
  const initial = useMemo(() => Object.fromEntries(panel.groups.flatMap((g) => g.rows.map((r) => [r.name, r.def ?? (r.opts ? r.opts[0] : "")]))), [panel]);
  const [vals, setVals] = useState<Record<string, string | number>>(initial);
  const [openGrp, setOpenGrp] = useState<Set<number>>(new Set([0]));
  const [panelOpen, setPanelOpen] = useState(!panel.closed);
  const [toast, setToast] = useState("");
  const [paste, setPaste] = useState(false);
  const toastT = useRef<ReturnType<typeof setTimeout>>(undefined);

  const say = (t: string) => { setToast(t); clearTimeout(toastT.current); toastT.current = setTimeout(() => setToast(""), 1800); };
  const copy = async () => {
    const code = buildCode(source, String(vals["Copy as"] ?? ""), vals, initial);
    try { await navigator.clipboard.writeText(code); say("Code copied"); } catch { say("Copy failed"); }
  };
  const reset = () => setVals(initial);

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest("input,textarea,[contenteditable]") || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "c" || e.key === "C") copy();
      if (e.key === "r" || e.key === "R") reset();
      if (e.key === "s" || e.key === "S") setPanelOpen((v) => !v);
    };
    addEventListener("keydown", k); return () => removeEventListener("keydown", k);
  });

  // theme settings become CSS variables on the stage, like the original tokens
  const stageVars = optsToVars(vals);
  const changed = Object.keys(initial).filter((k) => vals[k] !== initial[k]).length;

  return (
    <div className={`play-page ${panelOpen ? "" : "closed"}`}>
      <aside className="ctrls" aria-label="Customise">
        <div className="ctrls__head">
          <span className="ctrls__title">{item.category}</span>
          <button className="icon-btn" type="button" aria-label="Hide settings (S)" onClick={() => setPanelOpen(false)}>{PANEL_ICON}</button>
        </div>
        <div className="ctrls__body">
          {panel.groups.map((g, gi) => {
            const isOpen = openGrp.has(gi);
            return (
              <section key={g.title} className={`grp ${isOpen ? "is-open" : ""}`}>
                <h2 className="grp__h"><button className="grp__head" type="button" aria-expanded={isOpen}
                  onClick={() => setOpenGrp((s) => { const n = new Set(s); if (n.has(gi)) n.delete(gi); else n.add(gi); return n; })}><span>{g.title}</span>{CHEV}</button></h2>
                {isOpen && (
                  <div className="grp__body" role="region" aria-label={g.title}>
                    {g.rows.map((r) => (<Row key={r.name} row={r} value={vals[r.name]} onChange={(v) => setVals((s) => ({ ...s, [r.name]: v }))} />))}
                  </div>
                )}
              </section>
            );
          })}
        </div>
        <div className="ctrls__foot"><span><kbd>C</kbd>Copy</span><span><kbd>R</kbd>Reset</span><span><kbd>S</kbd>Settings</span></div>
      </aside>
      <main className="play">
        <div className="play__bar">
          <Link className="icon-btn play__back" href="/#components" aria-label="All components">{BACK}</Link>
          {!panelOpen && <button className="icon-btn panel-open" type="button" aria-label="Show settings (S)" onClick={() => setPanelOpen(true)}>{PANEL_ICON}</button>}
          <h1>{item.name}<span className="free">Free</span></h1>
          {changed > 0 && <button className="tune__reset" type="button" onClick={reset}>Reset<b>{changed}</b></button>}
          {(
            <div className="paste-wrap">
              <button className="paste-help" type="button" onClick={() => setPaste((v) => !v)} aria-expanded={paste}><span>Where to paste</span><i aria-hidden="true">?</i></button>
              <AnimatePresence>
                {paste && (
                  <motion.div className="paste-pop" initial={{ opacity: 0, y: -6, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -4, scale: 0.98 }} transition={{ type: "spring", stiffness: 500, damping: 32 }}>
                    <div className="paste-pop__head"><b>Paste it into any website</b><button className="icon-btn" type="button" aria-label="Close" onClick={() => setPaste(false)}>
                      <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" /></svg></button></div>
                    <p>Copy code gives you one React component (TSX) with its styles inside. It needs react and framer-motion.</p>
                    <dl><dt>Next.js / React</dt><dd>Paste into a new file such as <code>{item.id}.tsx</code> and render the default export.</dd><dt>Install</dt><dd><code>npm i framer-motion</code></dd><dt>Framer</dt><dd>Add a Code Component and paste.</dd></dl>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
          <button className="copy-code" type="button" onClick={copy}>Copy code</button>
        </div>
        <div className="stage up-stage" data-copy={String(vals["Copy as"] ?? "")} style={stageVars as React.CSSProperties}>
          <OptsCtx.Provider value={vals}><div className="stage-in"><Demo id={item.id} mode="page" variant={String(vals["Copy as"] ?? "Filled")} /></div></OptsCtx.Provider>
        </div>
        <AnimatePresence>{toast && (<motion.div className="play-toast" role="status" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }}>{toast}</motion.div>)}</AnimatePresence>
      </main>
    </div>
  );
}
