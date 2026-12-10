"use client";
import { useContext, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { OptsCtx, lit } from "../demos/shared";
import { Hold, Pop, SaveButton, Seg, Select, Toolbar } from "../demos/page-controls";
import { Dlg } from "../demos/page-overlays";
import { Dots, Preloader, Spinner, Web, useLoadProgress } from "../demos/page-media";
import { TPL_BRAND, TPL_USER, TplAvatar, TplIcon, tplClock } from "./sop";
import type { TplAlert, TplCheckResult, TplIndustry, TplNote, TplStep, TplTask, TplTaskStatus } from "./model";

/* ================= Focus layout: a dark "daily plan" for the same SOP data =================
   Near-black glass container, underlined nav, a heading row with an encouragement card, daily goals,
   three glowing widgets (shift time, quality score, pace) and a timeline of today's SOP steps.
   It pulls in Site Loader + Web Loader, Tooltip toolbar, Popover, Dialog, Hold-to-Confirm,
   Segmented Control, Dropdown Select, Action Button, toasts and the cursor light. */

const tplMin = (hhmm: string) => { const [h, m] = tplClock(hhmm).split(":").map(Number); return (h || 0) * 60 + (m || 0); };
const tplHour = (h: number) => `${((h + 11) % 12) + 1} ${h < 12 || h === 24 ? "AM" : "PM"}`;
const TFX_PRIORITY: Record<TplStep["tag"], [string, string]> = { Critical: ["High priority", "bad"], Compliance: ["Important", "warn"], Task: ["Important", "warn"], Routine: ["Low priority", "ok"] };

/** Gives a child DUI component its own settings while keeping the page's colour and speed. */
function TfxOpts({ o, children }: { o: Record<string, string | number>; children: React.ReactNode }) {
  const outer = useContext(OptsCtx);
  return <OptsCtx.Provider value={{ ...outer, ...o }}>{children}</OptsCtx.Provider>;
}
type TfxToast = { id: number; text: string };

export function TplFocus({ t, steps, done, toggle, tasks, setTaskStatus, results, alerts, onAck, notes, addNote, pct, critLeft, team, onSettings }: {
  t: TplIndustry; steps: TplStep[]; done: Set<string>; toggle: (id: string) => void; tasks: TplTask[]; setTaskStatus: (id: string, s: TplTaskStatus) => void;
  results: Record<string, TplCheckResult>; alerts: TplAlert[]; onAck: (id: string | "all") => void; notes: TplNote[]; addNote: (text: string) => void;
  pct: number; critLeft: number; team: string[]; onSettings: () => void;
}) {
  const [view, setView] = useState(0);
  const [menu, setMenu] = useState(false);
  const [nav, setNav] = useState(false);
  const [routine, setRoutine] = useState(0);
  const [filter, setFilter] = useState(0);
  const [all, setAll] = useState(true);
  const [adding, setAdding] = useState(false);
  const [extra, setExtra] = useState<TplStep[]>([]);
  const [toasts, setToasts] = useState<TfxToast[]>([]);
  const [date, setDate] = useState<{ d: string; m: string }>({ d: "", m: "" });
  const load = useLoadProgress(0, 1100);
  const [ready, setReady] = useState(() => typeof document !== "undefined" && document.documentElement.dataset.shot === "1");
  const userBox = useRef<HTMLDivElement>(null);
  useEffect(() => { if (document.documentElement.dataset.shot === "1") { setReady(true); return; } if (load >= 100) { const id = setTimeout(() => setReady(true), 250); return () => clearTimeout(id); } }, [load]);
  useEffect(() => { const n = new Date(); setDate({ d: String(n.getDate()), m: n.toLocaleDateString("en-GB", { month: "short" }) }); }, []);
  useEffect(() => { if (!menu) return; const off = (e: PointerEvent) => { if (!userBox.current?.contains(e.target as Node)) setMenu(false); }; addEventListener("pointerdown", off); return () => removeEventListener("pointerdown", off); }, [menu]);
  const say = (text: string) => { const id = Date.now(); setToasts((x) => [...x.slice(-2), { id, text }]); setTimeout(() => setToasts((x) => x.filter((q) => q.id !== id)), 2600); };
  const tick = (s: TplStep) => { if (extra.some((e) => e.id === s.id)) setExtra((x) => x.map((e) => (e.id === s.id ? { ...e, done: !e.done } : e))); else toggle(s.id); if (!isDone(s)) say(`Done: ${s.label}`); };
  const isDone = (s: TplStep) => (extra.some((e) => e.id === s.id) ? !!extra.find((e) => e.id === s.id)?.done : done.has(s.id));

  const crit = steps.filter((s) => s.tag === "Critical");
  const critDone = crit.filter((s) => done.has(s.id)).length;
  const r = t.routines[routine];
  const next = steps.filter((s) => !done.has(s.id) && tplClock(s.due) >= t.now).sort((a, b) => tplMin(a.due) - tplMin(b.due))[0];
  const checks = Object.values(results);
  const quality = Math.round(((checks.filter((c) => c === "pass").length + done.size) / Math.max(1, checks.length + steps.length)) * 100);
  return (
    <div className="p-tpl-page p-tfx-page">
      <div className="p-tfx">
        <header className="p-tfx-top">
          <button type="button" className="p-tfx-glass p-tfx-burger" aria-label="Open menu" aria-expanded={nav} onClick={() => setNav(!nav)}><TplIcon n="menu" /></button>
          <div className="p-tfx-logo"><span className="p-tfx-logo__mark"><TplIcon n={t.icon} size={16} /></span><b>{TPL_BRAND}</b></div>
          <nav className="p-tfx-nav" aria-label="Sections" data-open={nav}>
            {t.nav.map((n, i) => (<button key={n} type="button" aria-current={view === i ? "page" : undefined} onClick={() => { setView(i); setNav(false); }}>{n}{view === i && <motion.i layoutId={`tfx-nav-${t.slug}`} className="p-tfx-nav__line" />}</button>))}
          </nav>
          <div className="p-tfx-top__end">
            <div className="p-tfx-tips"><TfxOpts o={{ "Buttons, one per line. Add a shortcut after |": "List of today's steps|L\nUpload an image log|U\nCopy a link to this plan|⌘K\nMore widgets", "Wait before it shows": 250 }}><Toolbar v="bordered" /></TfxOpts></div>
            <div className="p-tfx-user" ref={userBox}>
              <button type="button" className="p-tfx-glass p-tfx-userbtn" aria-haspopup="menu" aria-expanded={menu} onClick={() => setMenu(!menu)}>
                <TplAvatar name={TPL_USER} size={30} /><span>{TPL_USER}</span><TplIcon n="M6 9l6 6 6-6" size={16} />
              </button>
              <AnimatePresence>
                {menu && (
                  <motion.div className="p-tfx-menu" role="menu" initial={{ opacity: 0, y: -8, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6 }} transition={{ type: "spring", stiffness: 500, damping: 34 }}>
                    <div className="p-tfx-menu__who"><b>{TPL_USER}</b><small>{t.role} · {t.org}</small></div>
                    <button type="button" role="menuitem" onClick={() => { setMenu(false); onSettings(); }}><TplIcon n="gear" size={16} />Appearance and layout</button>
                    <button type="button" role="menuitem" onClick={() => { setMenu(false); say(`${alerts.length} open requests`); }}><TplIcon n="bell" size={16} />Notifications<em>{alerts.length}</em></button>
                    <button type="button" role="menuitem" onClick={() => setMenu(false)}><TplIcon n="out" size={16} />Sign out</button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {!ready ? (
          <div className="p-tfx-load"><TfxOpts o={{ "Loader size": 84 }}><Preloader v="bordered" pct={load} brand={TPL_BRAND} messages={["Loading today's SOP", `Syncing ${t.site}`, "Almost there"]} mark="Web" /></TfxOpts></div>
        ) : view !== 0 ? (
          <div className="p-tfx-empty"><b>{t.nav[view]}</b><span>This view is ready for your own data. Today&apos;s plan lives on {t.nav[0]}.</span><button type="button" className="p-tfx-cta" onClick={() => setView(0)}>Back to {t.nav[0]}</button></div>
        ) : (
          <motion.div className="p-tfx-body" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ type: "spring", stiffness: 220, damping: 26 }}>
            <section className="p-tfx-head">
              <div className="p-tfx-title"><span>Your daily plan</span><h1>Stay on track today</h1><p>{t.org} · {t.site} · {t.focus}</p></div>
              <div className="p-tfx-cheer" {...lit(0.5)}>
                <div className="p-tfx-cheer__orb"><TfxOpts o={{ "Loader size": 64, "Animation speed": 1.4 }}><Web v="filled" /></TfxOpts></div>
                <div><b>{critLeft ? "Keep it going!" : "Brilliant day!"}</b><span>{critLeft ? `${critLeft} critical step${critLeft > 1 ? "s" : ""} left${next ? `. Next: ${next.label} at ${next.due}` : ""}` : "Every critical SOP step is done."}</span></div>
              </div>
              <div className="p-tfx-actions">
                <TfxOpts o={{ "Button": "Share", "Title": "Share today's plan", "Words": `Your team sees live SOP progress. Only people at ${t.org} can open it.`, "Link": `xyroo.app/${t.slug}/today` }}><Pop v="bordered" /></TfxOpts>
                <Dlg v="bordered" label="+ Add widget" title="Add a widget to your plan?" body="Pin Compliance checks, Handover notes or Tasks next to your widgets. You can remove it again from Customize." ok="Add widget" cancel="Not now" onOk={() => say("Widget added to your plan")} />
                <button type="button" className="p-tfx-cta" onClick={onSettings}><TplIcon n="spark" size={16} />Customize</button>
              </div>
            </section>

            <section className="p-tfx-goals">
              <div className="p-tfx-date" suppressHydrationWarning><b>{date.d || "—"}</b><span>{date.m}</span></div>
              <div className="p-tfx-goals__txt"><span>Your daily goals</span><b>{critDone}/{crit.length} critical steps completed</b>
                <div className="p-tfx-goals__dots" aria-hidden="true">{crit.map((s) => <i key={s.id} data-on={done.has(s.id)} />)}</div>
              </div>
              <div className="p-tfx-goals__routine"><span>{r?.name}</span><small>{r?.window}</small></div>
              <div className="p-tfx-arrows">
                <button type="button" className="p-tfx-glass" aria-label="Previous routine" onClick={() => { setAll(false); setRoutine((i) => (i - 1 + t.routines.length) % t.routines.length); }}><TplIcon n="M15 6l-6 6 6 6" /></button>
                <button type="button" className="p-tfx-glass" aria-label="Next routine" onClick={() => { setAll(false); setRoutine((i) => (i + 1) % t.routines.length); }}><TplIcon n="M9 6l6 6-6 6" /></button>
              </div>
            </section>

            <section className="p-tfx-widgets">
              <TfxShift t={t} />
              <TfxQuality t={t} quality={quality} results={results} pct={pct} />
              <TfxPace t={t} pct={pct} />
            </section>

            <TfxTimeline t={t} steps={[...(r ? r.steps : steps), ...extra]} allSteps={[...steps, ...extra]} routineName={r?.name ?? ""} isDone={isDone} onTick={tick} filter={filter} setFilter={setFilter} all={all} setAll={setAll} onAdd={() => setAdding(true)} />

            <section className="p-tfx-bottom">
              <article className="p-tfx-card">
                <header><h3>Quick requests</h3><span>{alerts.length}</span></header>
                <AnimatePresence initial={false}>
                  {alerts.map((a) => (
                    <motion.div layout key={a.id} className="p-tfx-req" data-tone={a.tone} exit={{ opacity: 0, height: 0 }}>
                      <i /><span><b>{a.title}</b><small>{a.time} · {a.detail}</small></span>
                      <button type="button" className="p-tfx-glass" aria-label={`Handle: ${a.title}`} onClick={() => { onAck(a.id); say(`Handled: ${a.title}`); }}><TplIcon n="play" size={14} /></button>
                    </motion.div>
                  ))}
                </AnimatePresence>
                {!alerts.length && <p className="p-tfx-muted">All clear. No open requests.</p>}
              </article>
              <article className="p-tfx-card">
                <header><h3>Today&apos;s tasks</h3><span>{tasks.filter((k) => k.status !== "done").length} open</span></header>
                {tasks.map((k) => (
                  <div key={k.id} className="p-tfx-task" data-s={k.status}>
                    <button type="button" role="checkbox" aria-checked={k.status === "done"} aria-label={`Complete ${k.title}`} onClick={() => setTaskStatus(k.id, k.status === "done" ? "todo" : "done")}><TplIcon n="check" size={12} /></button>
                    <span><b>{k.title}</b><small>{k.owner} · {k.due}</small></span><em>{k.status === "late" ? "Late" : k.priority}</em>
                  </div>
                ))}
              </article>
              <TfxHandover notes={notes} addNote={addNote} />
            </section>
            <p className="p-tfx-team">On shift: {team.slice(0, 6).join(", ")}{t.team > 6 ? ` and ${t.team - 6} more` : ""}</p>
          </motion.div>
        )}
      </div>
      <AnimatePresence>{adding && <TfxAddEvent t={t} onClose={() => setAdding(false)} onAdd={(s) => { setExtra((x) => [...x, s]); say(`Added: ${s.label} at ${s.due}`); }} />}</AnimatePresence>
      <div className="p-toaster p-tfx-toaster" aria-live="polite">
        <AnimatePresence initial={false}>
          {toasts.map((q, i) => (
            <motion.div key={q.id} className="p-toast filled ok" layout initial={{ y: 40, opacity: 0, scale: 0.9 }} animate={{ y: -(toasts.length - 1 - i) * 52, opacity: 1, scale: 1 }} exit={{ opacity: 0, y: 20, scale: 0.92 }} transition={{ type: "spring", stiffness: 420, damping: 32 }}>
              <span className="p-toast__ic" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M3.5 8.5 6.5 11.5 12.5 4.5" /></svg></span><span className="p-toast__t">{q.text}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}

/* Shift time: a live clock since the first SOP step, a spotlight that follows the cursor, pause and hold-to-end. */
function TfxShift({ t }: { t: TplIndustry }) {
  const start = tplMin(t.routines[0]?.steps[0]?.due ?? "08:00");
  const base = Math.max(0, tplMin(t.now) - start) * 60;
  const [sec, setSec] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => { if (paused) return; const id = setInterval(() => setSec((s) => s + 1), 1000); return () => clearInterval(id); }, [paused]);
  const total = base + sec, h = Math.floor(total / 3600), m = Math.floor((total % 3600) / 60), s = total % 60;
  return (
    <article className="p-tfx-widget p-tfx-shift p-lit" {...lit(0.6)} data-paused={paused}>
      <header><span>Shift time</span><button type="button" className="p-tfx-round" aria-label={paused ? "Resume shift timer" : "Pause shift timer"} onClick={() => setPaused(!paused)}><TplIcon n={paused ? "play" : "M9 6v12M15 6v12"} size={16} /></button></header>
      <b className="p-tfx-big">{h}h {String(m).padStart(2, "0")}m<small>{String(s).padStart(2, "0")}s</small></b>
      <p>Since {t.routines[0]?.steps[0]?.due ?? "08:00"} · {t.routines.length} routines today</p>
      <TfxOpts o={{ "Wording at rest": "Hold to end shift", "Wording when done": "Shift handed over", "How long to hold": 1100 }}><Hold v="bordered" /></TfxOpts>
    </article>
  );
}
/* Quality score over an amber light with a reeded-glass overlay. */
function TfxQuality({ t, quality, results, pct }: { t: TplIndustry; quality: number; results: Record<string, TplCheckResult>; pct: number }) {
  const pass = Object.values(results).filter((r) => r === "pass").length;
  return (
    <article className="p-tfx-widget p-tfx-quality p-lit" {...lit(0.4)}>
      <div className="p-tfx-quality__art" aria-hidden="true"><i /><i /><span /></div>
      <header><span>Quality score</span><em>{pass}/{t.checks.length} checks</em></header>
      <b className="p-tfx-big">{quality}<small>%</small></b>
      <p>SOP {pct}% done · compliance {Math.round((pass / Math.max(1, t.checks.length)) * 100)}%</p>
      <div className="p-tfx-kpis">{t.kpis.slice(0, 2).map((k) => (<span key={k.label}><b>{k.value}</b>{k.label}</span>))}</div>
    </article>
  );
}
/* Pace: dark and gold bars with the peak, a dashed reference line and the current score. */
function TfxPace({ t, pct }: { t: TplIndustry; pct: number }) {
  const c = t.chart;
  const max = Math.max(...c.today, ...c.ref) * 1.4 || 1;
  const peak = c.ref.indexOf(Math.max(...c.ref));
  const cur = c.today.reduce((a, v, i) => (v > 0 ? i : a), 0);
  const avg = c.ref.reduce((a, b) => a + b, 0) / c.ref.length;
  return (
    <article className="p-tfx-widget p-tfx-pace">
      <header><span>{c.title}</span><em className="p-tfx-pill">Peak: {c.labels[peak]}</em></header>
      <div className="p-tfx-bars" role="img" aria-label={`${c.title}, ${c.unit}`}>
        <span className="p-tfx-bars__avg" style={{ bottom: `${(avg / max) * 100}%` }} />
        {c.labels.map((l, i) => {
          const v = c.today[i] || c.ref[i] * 0.35;
          return (
            <div key={l} className="p-tfx-bar" data-gold={i === cur || i === peak} data-future={!c.today[i]}>
              <motion.i initial={{ height: 0 }} animate={{ height: `${(v / max) * 100}%` }} transition={{ type: "spring", stiffness: 160, damping: 22, delay: i * 0.04 }} />
              {i === cur && <em className="p-tfx-badge" data-side={i > c.labels.length * 0.6 ? "end" : i < c.labels.length * 0.25 ? "start" : "mid"}>Current score: {pct}</em>}
              <small>{l}</small>
            </div>
          );
        })}
      </div>
    </article>
  );
}
/* Daily timeline: hour grid, today's SOP steps as pills placed at their due time, a now line. */
function TfxTimeline({ t, steps, allSteps, routineName, isDone, onTick, filter, setFilter, all, setAll, onAdd }: {
  t: TplIndustry; steps: TplStep[]; allSteps: TplStep[]; routineName: string; isDone: (s: TplStep) => boolean; onTick: (s: TplStep) => void; filter: number; setFilter: (i: number) => void; all: boolean; setAll: (b: boolean) => void; onAdd: () => void;
}) {
  const mins = allSteps.map((s) => tplMin(s.due));
  const from = Math.max(0, Math.min(8, Math.floor(Math.min(...mins) / 60))), to = Math.min(24, Math.max(from + 9, Math.ceil((Math.max(...mins) + 90) / 60)));
  const span = (to - from) * 60;
  const list = (all ? allSteps : steps).filter((s) => (filter === 1 ? s.tag === "Critical" : filter === 2 ? !isDone(s) : true));
  const lanes = useMemo(() => {
    const ends: number[] = []; const out = new Map<string, number>();
    [...list].sort((a, b) => tplMin(a.due) - tplMin(b.due)).forEach((s) => { const st = tplMin(s.due); let lane = ends.findIndex((e) => e <= st); if (lane < 0) { lane = ends.length; ends.push(0); } ends[lane] = st + span * 0.17; out.set(s.id, lane); });
    return out;
  }, [list, span]);
  const nLanes = Math.max(1, ...[...lanes.values()].map((l) => l + 1));
  const nowX = ((tplMin(t.now) - from * 60) / span) * 100;
  const scroller = useRef<HTMLDivElement>(null);
  useEffect(() => { const el = scroller.current; if (el && el.scrollWidth > el.clientWidth) el.scrollLeft = Math.max(0, (el.scrollWidth - 160) * (nowX / 100) - el.clientWidth * 0.6); }, [nowX]);
  return (
    <section className="p-tfx-card p-tfx-timeline">
      <header>
        <div><h3>Daily timeline</h3><span>{all ? "Every routine" : routineName} · now {t.now}</span></div>
        <div className="p-tfx-timeline__ctl">
          <Seg v="bordered" choices={["All", "Critical", "Open"]} initial={0} onPick={setFilter} />
          <button type="button" className="p-tfx-link" aria-pressed={all} onClick={() => setAll(!all)}>{all ? "This routine" : "Whole day"}</button>
          <button type="button" className="p-tfx-link" onClick={onAdd}><TplIcon n="plus" size={14} />Add an event</button>
        </div>
      </header>
      <div className="p-tfx-tl__scroll" ref={scroller}>
        <div className="p-tfx-tl" style={{ height: 56 + nLanes * 52 }}>
          {Array.from({ length: to - from + 1 }, (_, i) => (<span key={i} className="p-tfx-tl__hr" style={{ left: `${(i / (to - from)) * 100}%` }}><small>{tplHour(from + i)}</small></span>))}
          {nowX >= 0 && nowX <= 100 && <span className="p-tfx-tl__now" style={{ left: `${nowX}%` }}><small>Now</small></span>}
          <AnimatePresence>
            {list.map((s) => {
              const [label, tone] = TFX_PRIORITY[s.tag];
              const d = isDone(s), late = !d && tplClock(s.due) < t.now;
              return (
                <motion.button key={s.id} type="button" layout className="p-tfx-ev" data-done={d} data-late={late} title={`${s.label} · ${s.owner} · ${s.due} · ${label}`}
                  style={{ left: `${((tplMin(s.due) - from * 60) / span) * 100}%`, top: 40 + (lanes.get(s.id) ?? 0) * 52 }}
                  initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} whileHover={{ y: -2 }} onClick={() => onTick(s)} aria-pressed={d}>
                  <i data-tone={tone} aria-hidden="true" />{d && <TplIcon n="check" size={12} />}<span>{s.label}</span><small>{s.due}</small>
                </motion.button>
              );
            })}
          </AnimatePresence>
          {!list.length && <p className="p-tfx-muted p-tfx-tl__empty">Nothing here for this filter.</p>}
        </div>
      </div>
      <div className="p-tfx-legend"><span><i data-tone="bad" />High priority</span><span><i data-tone="warn" />Important</span><span><i data-tone="ok" />Low priority</span><span className="p-tfx-muted">Tap a step to mark it done</span></div>
    </section>
  );
}
/* Handover: a voice prompt and notes with the DUI Action Button. */
function TfxHandover({ notes, addNote }: { notes: TplNote[]; addNote: (s: string) => void }) {
  const [draft, setDraft] = useState("");
  const [rec, setRec] = useState(false);
  useEffect(() => { if (!rec) return; const id = setTimeout(() => { setRec(false); addNote(`${TPL_BRAND} noted a voice handover at the end of the routine.`); }, 2200); return () => clearTimeout(id); }, [rec, addNote]);
  return (
    <article className="p-tfx-card p-tfx-hand">
      <header><h3>Handover</h3><button type="button" className="p-tfx-round" data-on={rec} aria-pressed={rec} aria-label={rec ? "Stop" : "Start voice note"} onClick={() => setRec(!rec)}><TplIcon n={rec ? "close" : "mic"} size={16} /></button></header>
      <p className="p-tfx-muted">{rec ? <><Dots label="Listening" /> Listening…</> : `Say something to ${TPL_BRAND}`}</p>
      <ul>{notes.slice(0, 3).map((n) => (<li key={n.time + n.text}><b>{n.from}<small>{n.time}</small></b><span>{n.text}</span></li>))}</ul>
      <label><span className="p-sr">Add a handover note</span><textarea rows={2} placeholder="Note for the next shift" value={draft} onChange={(e) => setDraft(e.target.value)} /></label>
      <SaveButton v="filled" onReq={() => { if (draft.trim()) { addNote(draft.trim()); setDraft(""); } }} words={{ idle: "Post note", saving: "Posting", saved: "Posted" }} />
    </article>
  );
}
/* Add an event: a glass dialog with the DUI select and action button. */
function TfxAddEvent({ t, onClose, onAdd }: { t: TplIndustry; onClose: () => void; onAdd: (s: TplStep) => void }) {
  const [label, setLabel] = useState("");
  const [busy, setBusy] = useState(false);
  const times = ["09:00", "11:00", "13:00", "15:00", "17:00", "19:00"];
  const timeRef = useRef(2);
  const ownerRef = useRef(0);
  const owners = [...new Set(t.routines.flatMap((r) => r.steps.map((s) => s.owner)))];
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === "Escape" && onClose(); addEventListener("keydown", k); return () => removeEventListener("keydown", k); }, [onClose]);
  const save = () => { if (!label.trim() || busy) return; setBusy(true); setTimeout(() => { onAdd({ id: `e${Date.now()}`, label: label.trim(), owner: owners[ownerRef.current] ?? TPL_USER, due: times[timeRef.current], tag: "Task", done: false, assist: false }); onClose(); }, 700); };
  return (
    <motion.div className="p-tfx-scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.div className="p-tfx-dialog" role="dialog" aria-modal="true" aria-label="Add an event" onClick={(e) => e.stopPropagation()} initial={{ y: 20, scale: 0.96, opacity: 0 }} animate={{ y: 0, scale: 1, opacity: 1 }} exit={{ y: 10, opacity: 0 }} transition={{ type: "spring", stiffness: 420, damping: 32 }}>
        <h3>Add an event</h3><p>It joins today&apos;s timeline as a task.</p>
        <label className="p-tfx-input"><span>What</span><input autoFocus value={label} onChange={(e) => setLabel(e.target.value)} placeholder="e.g. Supplier call" onKeyDown={(e) => e.key === "Enter" && save()} /></label>
        <div className="p-tfx-dialog__row">
          <Select v="bordered" initial={2} label="When" options={times.join("\n")} onPick={(i) => (timeRef.current = i)} />
          <Select v="bordered" initial={0} label="Owner" options={owners.join("\n")} onPick={(i) => (ownerRef.current = i)} />
        </div>
        <div className="p-tfx-dialog__acts">
          <button type="button" className="p-tfx-link" onClick={onClose}>Cancel</button>
          <button type="button" className="p-tfx-cta" onClick={save} disabled={!label.trim()}>{busy ? <><Spinner size={14} label="Adding" />Adding</> : "Add to timeline"}</button>
        </div>
      </motion.div>
    </motion.div>
  );
}
