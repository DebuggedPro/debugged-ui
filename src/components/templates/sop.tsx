"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { SaveButton, Seg, Select, Sw } from "../demos/page-controls";
import { Dots, Skel, Spinner } from "../demos/page-media";
import { useTplLook } from "./look";
import { TPL_ACCENTS, TPL_THEMES, type TplLook } from "./theme";
import type { TplAlert, TplCheckResult, TplIndustry, TplNote, TplStep, TplTask, TplTaskStatus } from "./model";
import { TplFocus } from "./focus";
import { TplBoard, TplBook, TplLedger, TplQueue } from "./frames";
import "../demos/page.css";
import "./templates.css";

/* ================= Daily SOP dashboard: one shell, every industry is config + mock data =================
   Layout: top bar, greeting row, then three columns (day score and KPIs | today's SOP cards | quick
   requests and the Xyroo assistant), then the detail row (chart, table, activity). */

export const TPL_BRAND = "Xyroo";
export const TPL_USER = "Kanes";
export const TPL_IC: Record<string, string> = {
  bell: "M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15L6 16Zm4 4a2 2 0 0 0 4 0",
  play: "M8 5.5v13l10-6.5-10-6.5Z",
  plus: "M12 5v14M5 12h14",
  mic: "M12 4a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V7a3 3 0 0 0-3-3Zm-6 8a6 6 0 0 0 12 0M12 18v3",
  check: "M5 12.5 10 17.5 19 7",
  clock: "M12 7v5l3 2M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18Z",
  menu: "M4 7h16M4 12h16M4 17h16",
  close: "M6 6l12 12M18 6 6 18",
  spark: "M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6",
  gear: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm7.4-3a7.4 7.4 0 0 0-.1-1.3l2-1.6-2-3.4-2.4 1a7.6 7.6 0 0 0-2.2-1.3L14.4 3h-4l-.4 2.4a7.6 7.6 0 0 0-2.2 1.3l-2.4-1-2 3.4 2 1.6a7.4 7.4 0 0 0 0 2.6l-2 1.6 2 3.4 2.4-1a7.6 7.6 0 0 0 2.2 1.3l.4 2.4h4l.4-2.4a7.6 7.6 0 0 0 2.2-1.3l2.4 1 2-3.4-2-1.6c.1-.4.1-.9.1-1.3Z",
  out: "M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 16l-4-4 4-4M6 12h10",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 8a7 7 0 0 1 14 0",
  arrow: "M7 17 17 7M9 7h8v8",
};
export function TplIcon({ n, size = 18 }: { n: string; size?: number }) {
  return (<svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true"><path d={TPL_IC[n] ?? n} /></svg>);
}
const tplInitials = (s: string) => s.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();
const TPL_AV_TONES = ["#F7D9A8", "#C9E4F6", "#D9D2F7", "#CDEBD3", "#F7C9CF", "#F3E3B5"];
export function TplAvatar({ name, size = 30 }: { name: string; size?: number }) {
  const h = [...name].reduce((a, c) => a + c.charCodeAt(0), 0);
  return <span className="p-tpl-av" title={name} style={{ width: size, height: size, background: TPL_AV_TONES[h % TPL_AV_TONES.length], fontSize: size * 0.36 }}>{tplInitials(name)}</span>;
}
function TplSpark({ values }: { values: number[] }) {
  const max = Math.max(...values), min = Math.min(...values), span = max - min || 1;
  const d = values.map((v, i) => `${i ? "L" : "M"}${(i / (values.length - 1)) * 100},${28 - ((v - min) / span) * 24}`).join(" ");
  return (<svg className="p-tpl-spark" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true"><path d={d} /></svg>);
}
export const tplClock = (due: string) => due.replace(/[^0-9:]/g, "").padStart(5, "0");

/* ---------- Top bar: logo, centred nav, My shift / Team pill, notification bell ---------- */
function TplTopBar({ t, view, setView, alerts, onAck, onMenu }: { t: TplIndustry; view: number; setView: (i: number) => void; alerts: TplAlert[]; onAck: (id: string | "all") => void; onMenu: () => void }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { if (!open) return; const off = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); }; addEventListener("pointerdown", off); return () => removeEventListener("pointerdown", off); }, [open]);
  return (
    <header className="p-tpl-top">
      <button type="button" className="p-tpl-iconbtn p-tpl-burger" aria-label="Open menu" onClick={onMenu}><TplIcon n="menu" /></button>
      <div className="p-tpl-logo"><span className="p-tpl-logo__mark" style={{ background: t.accent }}><TplIcon n={t.icon} size={16} /></span><b>{TPL_BRAND}</b><small>{t.name}</small></div>
      <nav className="p-tpl-nav" aria-label="Sections">
        {t.nav.map((n, i) => (<button key={n} type="button" aria-current={view === i ? "page" : undefined} onClick={() => setView(i)}>{n}</button>))}
      </nav>
      <div className="p-tpl-top__end">
        <div className="p-tpl-scope"><Seg v="filled" choices={["My shift", "Team"]} initial={0} /></div>
        <div className="p-tpl-bellwrap" ref={box}>
          <button type="button" className="p-tpl-bell" aria-label={`Notifications, ${alerts.length} new`} aria-expanded={open} onClick={() => setOpen(!open)}>
            <TplIcon n="bell" />{alerts.length > 0 && <i>{alerts.length}</i>}
          </button>
          <AnimatePresence>
            {open && (
              <motion.div className="p-tpl-pop p-tpl-pop--bell" role="dialog" aria-label="Notifications" initial={{ opacity: 0, y: -8, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6, scale: 0.98 }} transition={{ type: "spring", stiffness: 500, damping: 34 }}>
                <div className="p-tpl-pop__head"><b>Notifications</b>{alerts.length > 0 && <button type="button" onClick={() => onAck("all")}>Mark all read</button>}</div>
                {alerts.length ? alerts.map((a) => (
                  <button type="button" key={a.id} className="p-tpl-pop__item" data-tone={a.tone} onClick={() => onAck(a.id)}><i /><span><b>{a.title}</b><small>{a.time} · {a.detail}</small></span></button>
                )) : <p className="p-tpl-pop__empty">You are all caught up.</p>}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}

/* ---------- Greeting row: avatar and hello, today's focus, team avatars ---------- */
function TplGreeting({ t, team, onSettings }: { t: TplIndustry; team: string[]; onSettings: () => void }) {
  const [menu, setMenu] = useState(false);
  const [date, setDate] = useState("");
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { setDate(new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })); }, []);
  useEffect(() => { if (!menu) return; const off = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setMenu(false); }; addEventListener("pointerdown", off); return () => removeEventListener("pointerdown", off); }, [menu]);
  const shown = team.slice(0, 4);
  return (
    <section className="p-tpl-greet">
      <div className="p-tpl-greet__me" ref={box}>
        <button type="button" className="p-tpl-me" aria-haspopup="menu" aria-expanded={menu} onClick={() => setMenu(!menu)}><TplAvatar name={TPL_USER} size={52} /></button>
        <div><h1>Hi, {TPL_USER}!</h1><p>{t.role} · {t.org}</p></div>
        <AnimatePresence>
          {menu && (
            <motion.div className="p-tpl-pop p-tpl-pop--me" role="menu" initial={{ opacity: 0, y: -8, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6 }} transition={{ type: "spring", stiffness: 500, damping: 34 }}>
              <div className="p-tpl-pop__who"><TplAvatar name={TPL_USER} size={36} /><span><b>{TPL_USER}</b><small>{t.role}</small></span></div>
              <button type="button" role="menuitem" onClick={() => { setMenu(false); onSettings(); }}><TplIcon n="gear" size={16} />Appearance and settings</button>
              <button type="button" role="menuitem" onClick={() => setMenu(false)}><TplIcon n="user" size={16} />My profile</button>
              <button type="button" role="menuitem" onClick={() => setMenu(false)}><TplIcon n="out" size={16} />Sign out</button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <div className="p-tpl-greet__title"><h2>Today&apos;s SOP</h2><p suppressHydrationWarning>{date || "Today"} · {t.focus}</p></div>
      <div className="p-tpl-team" aria-label={`${t.team} people on shift`}>
        {shown.map((n) => <TplAvatar key={n} name={n} size={38} />)}
        {t.team > shown.length && <span className="p-tpl-team__more">+{t.team - shown.length}</span>}
      </div>
    </section>
  );
}

/* ---------- Left column: site picker, day score, KPI stat card, compliance ---------- */
function TplLeft({ t, pct, doneN, total, critLeft, results, setResult }: { t: TplIndustry; pct: number; doneN: number; total: number; critLeft: number; results: Record<string, TplCheckResult>; setResult: (id: string, r: TplCheckResult) => void }) {
  const [kpiView, setKpiView] = useState(0);
  return (
    <div className="p-tpl-col p-tpl-col--left">
      <div className="p-tpl-site"><Select v="filled" initial={0} label="Site" options={t.sites.join("\n")} /></div>
      <div className="p-tpl-score">
        <motion.b key={pct} initial={{ y: 8, opacity: 0.4 }} animate={{ y: 0, opacity: 1 }}>{pct}<sup>%</sup></motion.b>
        <span>Today&apos;s SOP completion</span>
        <div className="p-tpl-meter" role="progressbar" aria-label="SOP completion" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}><motion.i animate={{ width: `${pct}%` }} transition={{ type: "spring", stiffness: 160, damping: 26 }} /></div>
        <small>{doneN} of {total} steps done{critLeft ? ` · ${critLeft} critical left` : " · all critical steps done"}</small>
      </div>
      <article className="p-tpl-stat">
        <header><h3>Today&apos;s numbers</h3><button type="button" className="p-tpl-badge" onClick={() => setKpiView((k) => (k + 1) % 2)}>{kpiView ? "Trend" : "Statistic"}</button></header>
        <ul>
          {t.kpis.map((k) => (
            <li key={k.label}>
              <b>{k.value}</b><span>{k.label}</span>
              {kpiView ? <TplSpark values={k.spark} /> : <em data-tone={k.tone}>{k.delta}</em>}
            </li>
          ))}
        </ul>
      </article>
      <article className="p-tpl-card p-tpl-checks">
        <header><h3>Compliance checks</h3><span>{Object.values(results).filter((r) => r === "pass").length}/{t.checks.length} passed</span></header>
        {t.checks.map((c) => {
          const r = results[c.id];
          return (
            <div key={c.id} className="p-tpl-check" data-result={r}>
              <i aria-hidden="true">{r === "pass" ? <TplIcon n="check" size={12} /> : r === "fail" ? "!" : ""}</i>
              <span><b>{c.label}</b><small>{c.standard} · {c.by}</small></span>
              {r === "pending" && <button type="button" onClick={() => setResult(c.id, "pass")}>Pass</button>}
              {r === "fail" && <button type="button" onClick={() => setResult(c.id, "pending")}>Recheck</button>}
            </div>
          );
        })}
      </article>
    </div>
  );
}

/* ---------- Centre column: today's SOP and shift tasks as a floating stack of cards ---------- */
const TPL_TILT = [-1.6, 1.1, -0.6, 1.4, -1.1, 0.7];
function TplStepCard({ s, i, done, now, onToggle }: { s: TplStep; i: number; done: boolean; now: string; onToggle: () => void }) {
  const [busy, setBusy] = useState(false);
  const late = !done && tplClock(s.due) < now;
  const ask = () => { setBusy(true); setTimeout(() => { setBusy(false); onToggle(); }, 1300); };
  return (
    <motion.article layout className="p-tpl-task" data-done={done} style={{ rotate: TPL_TILT[i % TPL_TILT.length], zIndex: 20 - i }}
      initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }} whileHover={{ rotate: 0, y: -4, scale: 1.01 }}
      transition={{ type: "spring", stiffness: 300, damping: 26, delay: i * 0.04 }}>
      <header>
        <button type="button" className="p-tpl-tick" role="checkbox" aria-checked={done} aria-label={`Mark "${s.label}" ${done ? "not done" : "done"}`} onClick={onToggle}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><motion.path d={TPL_IC.check} initial={false} animate={{ pathLength: done ? 1 : 0 }} transition={{ duration: 0.25 }} /></svg>
        </button>
        <h4>{s.label}</h4>
        <span className="p-tpl-tag" data-tag={s.tag}>{s.tag === "Critical" ? "High priority" : s.tag}</span>
      </header>
      <dl>
        <div><dt>When</dt><dd data-late={late}>{s.due}{late ? " · overdue" : ""}</dd></div>
        <div><dt>Owner</dt><dd>{s.owner}</dd></div>
        <div><dt>Reminder</dt><dd>{s.tag === "Critical" ? "15 min before" : "At due time"}</dd></div>
      </dl>
      <footer>
        <TplAvatar name={s.owner} size={28} />
        {done ? <span className="p-tpl-donebadge"><TplIcon n="check" size={14} />Done</span>
          : s.assist ? <button type="button" className="p-tpl-pill p-tpl-pill--dark" onClick={ask} disabled={busy}>{busy ? <><Spinner size={14} label="Starting" />Starting</> : <><TplIcon n="spark" size={14} />Ask {TPL_BRAND} to start</>}</button>
          : <button type="button" className="p-tpl-pill" onClick={onToggle}>Mark done</button>}
      </footer>
    </motion.article>
  );
}
const TPL_STATUS: Record<TplTaskStatus, string> = { todo: "To do", doing: "In progress", late: "Late", done: "Done" };
function TplTaskCard({ k, i, onDone }: { k: TplTask; i: number; onDone: () => void }) {
  return (
    <motion.article layout className="p-tpl-task" data-done={k.status === "done"} style={{ rotate: TPL_TILT[(i + 2) % TPL_TILT.length], zIndex: 20 - i }}
      initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} whileHover={{ rotate: 0, y: -4 }} transition={{ type: "spring", stiffness: 300, damping: 26, delay: i * 0.04 }}>
      <header><h4>{k.title}</h4><span className="p-tpl-tag" data-tag={k.priority === "High" ? "Critical" : "Task"}>{k.priority === "High" ? "High priority" : "Task"}</span></header>
      <dl>
        <div><dt>Due</dt><dd data-late={k.status === "late"}>{k.due}</dd></div>
        <div><dt>Owner</dt><dd>{k.owner}</dd></div>
        <div><dt>Status</dt><dd><span className="p-tpl-status" data-s={k.status}>{TPL_STATUS[k.status]}</span></dd></div>
      </dl>
      <footer><TplAvatar name={k.owner} size={28} />{k.status === "done" ? <span className="p-tpl-donebadge"><TplIcon n="check" size={14} />Done</span> : <button type="button" className="p-tpl-pill" onClick={onDone}>Complete</button>}</footer>
    </motion.article>
  );
}
function TplCenter({ t, done, toggle, tasks, setTaskStatus, q }: { t: TplIndustry; done: Set<string>; toggle: (id: string) => void; tasks: TplTask[]; setTaskStatus: (id: string, s: TplTaskStatus) => void; q: string }) {
  const [tab, setTab] = useState(0);
  const [hideDone, setHideDone] = useState(false);
  const tabs = [...t.routines.map((r) => r.name), "Tasks"];
  const r = t.routines[tab];
  const match = (s: string) => !q || s.toLowerCase().includes(q.toLowerCase());
  const steps = r ? r.steps.filter((s) => match(s.label) && !(hideDone && done.has(s.id))) : [];
  const list = tasks.filter((k) => match(k.title) && !(hideDone && k.status === "done"));
  const rDone = r ? r.steps.filter((s) => done.has(s.id)).length : 0;
  return (
    <div className="p-tpl-col p-tpl-col--mid">
      <div className="p-tpl-mid__bar">
        <div className="p-tpl-tabs"><Seg v="filled" choices={tabs} initial={0} onPick={setTab} /></div>
        <button type="button" className="p-tpl-link" aria-pressed={hideDone} onClick={() => setHideDone(!hideDone)}>{hideDone ? "Show done" : "Hide done"}</button>
      </div>
      <p className="p-tpl-mid__sub">{r ? <>{r.window} · {rDone} of {r.steps.length} done</> : <>{tasks.filter((k) => k.status !== "done").length} open tasks assigned today</>}</p>
      <div className="p-tpl-stack">
        <AnimatePresence mode="popLayout">
          {r ? steps.map((s, i) => <TplStepCard key={s.id} s={s} i={i} done={done.has(s.id)} now={t.now} onToggle={() => toggle(s.id)} />)
            : list.map((k, i) => <TplTaskCard key={k.id} k={k} i={i} onDone={() => setTaskStatus(k.id, "done")} />)}
        </AnimatePresence>
        {(r ? !steps.length : !list.length) && (
          <div className="p-tpl-empty"><b>{q ? `Nothing matches “${q}”` : "All done here"}</b><span>{q ? "Try another word." : "Every step in this routine is ticked off."}</span></div>
        )}
      </div>
    </div>
  );
}

/* ---------- Right column: quick requests and alerts, the Xyroo voice assistant and handover ---------- */
function TplRight({ t, alerts, onAck, notes, addNote }: { t: TplIndustry; alerts: TplAlert[]; onAck: (id: string) => void; notes: TplNote[]; addNote: (text: string) => void }) {
  const [listening, setListening] = useState(false);
  const [draft, setDraft] = useState("");
  const [extra, setExtra] = useState<TplAlert[]>([]);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const talk = () => {
    if (listening) { clearTimeout(timer.current); setListening(false); return; }
    setListening(true);
    timer.current = setTimeout(() => { setListening(false); addNote(`${TPL_BRAND} noted: ${t.routines[0]?.steps[0]?.label ?? "Opening"} checked, ${alerts[0]?.title.toLowerCase() ?? "no open alerts"}.`); }, 2400);
  };
  const reqs = [...extra, ...alerts];
  return (
    <div className="p-tpl-col p-tpl-col--right">
      <article className="p-tpl-card p-tpl-req">
        <header><h3>Quick requests</h3><span>{reqs.length}</span></header>
        <AnimatePresence initial={false}>
          {reqs.map((a) => (
            <motion.div layout key={a.id} className="p-tpl-req__row" data-tone={a.tone} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0, x: 30 }}>
              <span className="p-tpl-req__dot" aria-hidden="true" />
              <span className="p-tpl-req__txt"><b>{a.title}</b><small>{a.time} · {a.detail}</small></span>
              <button type="button" className="p-tpl-play" aria-label={`Handle: ${a.title}`} onClick={() => { setExtra((x) => x.filter((e) => e.id !== a.id)); onAck(a.id); }}><TplIcon n="play" size={14} /></button>
            </motion.div>
          ))}
        </AnimatePresence>
        {!reqs.length && <div className="p-tpl-empty p-tpl-empty--sm"><b>All clear</b><span>No open requests or exceptions.</span></div>}
        <button type="button" className="p-tpl-link p-tpl-req__add" onClick={() => setExtra((x) => [{ id: `n${Date.now()}`, tone: "info", time: t.now, title: "New task for the shift", detail: `Assigned by ${TPL_USER}` }, ...x])}><TplIcon n="plus" size={14} />Set task</button>
      </article>
      <article className="p-tpl-card p-tpl-voice" data-on={listening}>
        <header><h3>Voice handover</h3><span>{listening ? "Listening" : TPL_BRAND}</span></header>
        <div className="p-tpl-wave" aria-hidden="true">{Array.from({ length: 28 }, (_, i) => <i key={i} style={{ animationDelay: `${(i % 7) * 0.09}s`, height: `${20 + ((i * 37) % 60)}%` }} />)}</div>
        <div className="p-tpl-voice__foot">
          <span>{listening ? <><Dots label="Listening" /> Speak now…</> : `Say something to ${TPL_BRAND}`}</span>
          <button type="button" className="p-tpl-mic" aria-pressed={listening} aria-label={listening ? "Stop" : "Start voice note"} onClick={talk}><TplIcon n={listening ? "close" : "mic"} /></button>
        </div>
      </article>
      <article className="p-tpl-card p-tpl-notes">
        <header><h3>Handover notes</h3><span>{notes.length}</span></header>
        <ul>
          <AnimatePresence initial={false}>
            {notes.map((n) => (
              <motion.li layout key={n.time + n.text} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}>
                <TplAvatar name={n.from} size={26} /><div><b>{n.from}<small>{n.shift} · {n.time}</small></b><p>{n.text}</p></div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
        <label className="p-tpl-note"><span className="p-sr">Add a handover note</span>
          <textarea rows={2} placeholder="What should the next shift know?" value={draft} onChange={(e) => setDraft(e.target.value)} />
        </label>
        <SaveButton v="filled" onReq={() => { if (draft.trim()) { addNote(draft.trim()); setDraft(""); } }} words={{ idle: "Post note", saving: "Posting", saved: "Posted" }} />
      </article>
    </div>
  );
}

/* ---------- Detail row: chart, data table with a filter, activity feed ---------- */
function TplChartCard({ t }: { t: TplIndustry }) {
  const [range, setRange] = useState(0);
  const c = t.chart;
  const vals = range ? c.week : c.today, labels = range ? ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] : c.labels;
  const max = Math.max(...vals, ...(range ? [] : c.ref)) * 1.12 || 1;
  const W = 560, H = 190, bw = W / vals.length;
  const refPath = c.ref.map((v, i) => `${i ? "L" : "M"}${i * bw + bw / 2},${H - (v / max) * H}`).join(" ");
  return (
    <article className="p-tpl-card p-tpl-chart">
      <header><div><h3>{c.title}</h3><span>{range ? "Last 7 days" : `Today vs ${c.refLabel}`} · {c.unit}</span></div><Seg v="filled" choices={["Today", "7 days"]} initial={0} onPick={setRange} /></header>
      <svg viewBox={`0 0 ${W} ${H + 22}`} role="img" aria-label={`${c.title} chart`}>
        {[0.25, 0.5, 0.75].map((g) => <line key={g} className="p-tpl-chart__grid" x1="0" x2={W} y1={H * g} y2={H * g} />)}
        {vals.map((v, i) => (
          <g key={`${range}-${i}`}>
            <motion.rect className="p-tpl-chart__bar" x={i * bw + bw * 0.2} width={bw * 0.6} rx="6" initial={{ height: 0, y: H }} animate={{ height: (v / max) * H, y: H - (v / max) * H }} transition={{ type: "spring", stiffness: 160, damping: 22, delay: i * 0.03 }} />
            <text x={i * bw + bw / 2} y={H + 16} textAnchor="middle">{labels[i]}</text>
          </g>
        ))}
        {!range && <path className="p-tpl-chart__ref" d={refPath} />}
      </svg>
    </article>
  );
}
function TplTableCard({ t, q }: { t: TplIndustry; q: string }) {
  const [f, setF] = useState(0);
  const filters = ["All", "On track", "Needs action"];
  const rows = t.table.rows.filter((r) => (f === 0 || (f === 1 ? r.tone === "ok" || r.tone === "info" : r.tone === "warn" || r.tone === "bad")) && (!q || r.cells.join(" ").toLowerCase().includes(q.toLowerCase())));
  return (
    <article className="p-tpl-card p-tpl-table">
      <header><h3>{t.table.title}</h3><Seg v="filled" choices={filters} initial={0} onPick={setF} /></header>
      <div className="p-tpl-table__scroll">
        <table>
          <thead><tr>{t.table.cols.map((c) => <th key={c} scope="col">{c}</th>)}</tr></thead>
          <tbody>
            {rows.map((r) => (<tr key={r.cells.join()}>{r.cells.map((c, i) => <td key={i}>{c}</td>)}<td><span className="p-tpl-status" data-tone={r.tone}>{r.status}</span></td></tr>))}
          </tbody>
        </table>
        {!rows.length && <div className="p-tpl-empty p-tpl-empty--sm"><b>No rows here</b><span>Change the filter to see more.</span></div>}
      </div>
    </article>
  );
}
function TplFeedCard({ t }: { t: TplIndustry }) {
  return (
    <article className="p-tpl-card p-tpl-feed">
      <header><h3>Activity</h3><span>Live</span></header>
      <ol>{t.feed.map((a) => (<li key={a.time + a.text}><time>{a.time}</time><span><b>{a.who}</b> {a.text}</span></li>))}</ol>
    </article>
  );
}

/* ---------- Settings drawer: Appearance (mode, theme, accent, density, corners) and shift preferences ---------- */
function TplSettings({ t, look, setLook, onClose }: { t: TplIndustry; look: TplLook; setLook: (p: Partial<TplLook>) => void; onClose: () => void }) {
  const layouts = ["Auto", "Xyroo", "Focus", "Ledger", "Queue", "Board", "Book"] as const;
  const modes = ["Light", "Dark", "System"] as const, dens = ["Comfortable", "Compact"] as const, rads = ["Round", "Soft", "Sharp"] as const;
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === "Escape" && onClose(); addEventListener("keydown", k); return () => removeEventListener("keydown", k); }, [onClose]);
  return (
    <motion.div className="p-tpl-scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.aside className="p-tpl-drawer" role="dialog" aria-modal="true" aria-label="Settings" onClick={(e) => e.stopPropagation()}
        initial={{ x: 40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 40, opacity: 0 }} transition={{ type: "spring", stiffness: 380, damping: 36 }}>
        <header><h3>Settings</h3><button type="button" className="p-tpl-iconbtn" aria-label="Close settings" onClick={onClose}><TplIcon n="close" /></button></header>
        <section>
          <h4>Appearance</h4>
          <div className="p-tpl-field"><span>Layout</span><Seg v="filled" choices={[...layouts]} initial={layouts.indexOf(look.layout)} onPick={(i) => setLook({ layout: layouts[i] })} /><small>Auto opens this template as {(t.layout ?? "xyroo").replace(/^./, (c) => c.toUpperCase())}.</small></div>
          <div className="p-tpl-field"><span>Theme mode</span><Seg v="filled" choices={[...modes]} initial={modes.indexOf(look.mode)} onPick={(i) => setLook({ mode: modes[i] })} /></div>
          <div className="p-tpl-field"><span>Colour theme</span>
            <div className="p-tpl-themes" role="radiogroup" aria-label="Colour theme">
              {TPL_THEMES.map(([n, a, b]) => (
                <button key={n} type="button" role="radio" aria-checked={look.theme === n} onClick={() => setLook({ theme: n, accent: "" })}>
                  <i style={{ background: `linear-gradient(135deg, ${b} 50%, ${a} 50%)` }} /><span>{n}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="p-tpl-field"><span>Accent colour</span>
            <div className="p-tpl-swatches" role="radiogroup" aria-label="Accent colour">
              {TPL_ACCENTS.map((c) => (<button key={c || "theme"} type="button" role="radio" aria-checked={look.accent === c} aria-label={c || "Theme default"} onClick={() => setLook({ accent: c })} style={{ background: c || "conic-gradient(#F4D35E, #A9CDF5, #F5B9C4, #B5D8A6, #F4D35E)" }} />))}
            </div>
          </div>
          <div className="p-tpl-field"><span>Density</span><Seg v="filled" choices={[...dens]} initial={dens.indexOf(look.density)} onPick={(i) => setLook({ density: dens[i] })} /></div>
          <div className="p-tpl-field"><span>Corners</span><Seg v="filled" choices={[...rads]} initial={rads.indexOf(look.radius)} onPick={(i) => setLook({ radius: rads[i] })} /></div>
        </section>
        <section>
          <h4>Shift preferences</h4>
          <div className="p-sw-list p-tpl-sws">
            <Sw v="filled" label="Remind owners before due time" init />
            <Sw v="filled" label="Escalate missed critical steps" init />
            <Sw v="filled" label={`Daily summary to ${t.role.toLowerCase()}`} init={false} />
          </div>
          <Select v="filled" initial={1} label="Handover time" options={"18:00|Early close\n22:00|Standard\n23:30|Late"} />
          <SaveButton v="filled" onReq={() => {}} words={{ idle: "Save settings", saving: "Saving", saved: "Saved" }} />
        </section>
      </motion.aside>
    </motion.div>
  );
}

/* ---------- Loading state: skeletons in the same three columns ---------- */
function TplSkeleton() {
  return (
    <div className="p-tpl-cols" aria-busy="true" aria-label="Loading today's SOP">
      <div className="p-tpl-col"><Skel h={44} r={22} /><Skel w="60%" h={96} r={20} /><Skel h={220} r={24} /></div>
      <div className="p-tpl-col"><Skel h={44} r={22} />{[0, 1, 2].map((i) => <Skel key={i} h={170} r={24} />)}</div>
      <div className="p-tpl-col"><Skel h={230} r={24} /><Skel h={160} r={24} /><div className="p-tpl-loadnote"><Spinner size={18} /> Loading today&apos;s SOP</div></div>
    </div>
  );
}

const tplFrameOf = (layout: TplLook["layout"], t: TplIndustry) => (layout === "Auto" ? t.layout ?? "xyroo" : layout.toLowerCase()) as NonNullable<TplIndustry["layout"]>;

/** The whole dashboard for one industry. */
export function SopDashboard({ t }: { t: TplIndustry }) {
  const [look, setLook] = useTplLook();
  const [view, setView] = useState(0);
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [q, setQ] = useState("");
  const steps = useMemo(() => t.routines.flatMap((r) => r.steps), [t]);
  const [done, setDone] = useState<Set<string>>(() => new Set(steps.filter((s) => s.done).map((s) => s.id)));
  const [tasks, setTasks] = useState<TplTask[]>(t.tasks);
  const [results, setResults] = useState<Record<string, TplCheckResult>>(() => Object.fromEntries(t.checks.map((c) => [c.id, c.result])));
  const [acked, setAcked] = useState<Set<string>>(new Set());
  const [notes, setNotes] = useState<TplNote[]>(t.notes);
  useEffect(() => { if (document.documentElement.dataset.shot === "1") { setLoading(false); return; } const id = setTimeout(() => setLoading(false), 700); return () => clearTimeout(id); }, []);
  const toggle = (id: string) => setDone((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const ack = (id: string | "all") => setAcked((s) => new Set(id === "all" ? t.alerts.map((a) => a.id) : [...s, id]));
  const alerts = t.alerts.filter((a) => !acked.has(a.id));
  const pct = Math.round((done.size / Math.max(1, steps.length)) * 100);
  const critLeft = steps.filter((s) => s.tag === "Critical" && !done.has(s.id)).length;
  const team = [...new Set([...steps.map((s) => s.owner), ...t.tasks.map((k) => k.owner)])];
  const addNote = (text: string) => setNotes((n) => [{ from: TPL_USER, shift: t.role, time: t.now, text }, ...n]);
  const settingsEl = <AnimatePresence>{settings && <TplSettings t={t} look={look} setLook={setLook} onClose={() => setSettings(false)} />}</AnimatePresence>;
  const accent = look.accent || t.accent;
  const paint = { "--accent": accent, "--t-accent": accent } as React.CSSProperties;
  const frame = tplFrameOf(look.layout, t);
  const setTaskStatus = (id: string, st: TplTaskStatus) => setTasks((x) => x.map((k) => (k.id === id ? { ...k, status: st } : k)));
  const frameProps = { t, steps, done, toggle, tasks, setTaskStatus, pct, alerts, notes, onSettings: () => setSettings(true), accent };
  if (frame === "focus") {
    return (
      <>
        <TplFocus t={t} steps={steps} done={done} toggle={toggle} tasks={tasks} setTaskStatus={setTaskStatus}
          results={results} alerts={alerts} onAck={ack} notes={notes} addNote={addNote} pct={pct} critLeft={critLeft} team={team} onSettings={() => setSettings(true)} />
        {settingsEl}
      </>
    );
  }
  if (frame === "ledger" || frame === "queue" || frame === "board" || frame === "book") {
    const Frame = frame === "ledger" ? TplLedger : frame === "queue" ? TplQueue : frame === "board" ? TplBoard : TplBook;
    return <div className="p-tpl-page" style={paint}><Frame {...frameProps} />{settingsEl}</div>;
  }
  return (
    <div className="p-tpl-page" style={paint}>
      <div className="p-tpl-shell">
        <TplTopBar t={t} view={view} setView={(i) => { setView(i); setDrawer(false); }} alerts={alerts} onAck={ack} onMenu={() => setDrawer(!drawer)} />
        <AnimatePresence>
          {drawer && (
            <motion.nav className="p-tpl-mnav" aria-label="Sections" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}>
              {t.nav.map((n, i) => (<button key={n} type="button" aria-current={view === i ? "page" : undefined} onClick={() => { setView(i); setDrawer(false); }}>{n}</button>))}
              <button type="button" onClick={() => { setSettings(true); setDrawer(false); }}>Appearance and settings</button>
            </motion.nav>
          )}
        </AnimatePresence>
        <TplGreeting t={t} team={team} onSettings={() => setSettings(true)} />
        {view !== 0 ? (
          <div className="p-tpl-empty p-tpl-empty--view">
            <b>{t.nav[view]}</b><span>This view is ready for your own data. Today&apos;s SOP lives on {t.nav[0]}.</span>
            <button type="button" className="p-tpl-pill p-tpl-pill--dark" onClick={() => setView(0)}>Back to {t.nav[0]}</button>
          </div>
        ) : loading ? <TplSkeleton /> : (
          <>
            <div className="p-tpl-search">
              <label><TplIcon n="M11 18a7 7 0 1 1 0-14 7 7 0 0 1 0 14Zm5-2 4 4" size={16} /><span className="p-sr">Search today&apos;s SOP</span>
                <input type="search" placeholder="Search steps, tasks and records" value={q} onChange={(e) => setQ(e.target.value)} /></label>
              <span className="p-tpl-clock"><TplIcon n="clock" size={14} />Shift clock {t.now}</span>
              <button type="button" className="p-tpl-iconbtn" aria-label="Appearance and settings" onClick={() => setSettings(true)}><TplIcon n="gear" /></button>
            </div>
            <div className="p-tpl-cols">
              <TplLeft t={t} pct={pct} doneN={done.size} total={steps.length} critLeft={critLeft} results={results} setResult={(id, r) => setResults((s) => ({ ...s, [id]: r }))} />
              <TplCenter t={t} done={done} toggle={toggle} tasks={tasks} setTaskStatus={(id, s) => setTasks((x) => x.map((k) => (k.id === id ? { ...k, status: s } : k)))} q={q} />
              <TplRight t={t} alerts={alerts} onAck={ack} notes={notes} addNote={addNote} />
            </div>
            <div className="p-tpl-detail">
              <TplChartCard t={t} />
              <TplFeedCard t={t} />
              <TplTableCard t={t} q={q} />
            </div>
          </>
        )}
      </div>
      {settingsEl}
    </div>
  );
}
