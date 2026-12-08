"use client";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, animate, motion, useMotionValue, useTransform } from "framer-motion";
import { Pair, fast, lean, lines, useEdges, useOpt, useSpeed, type Variant } from "./shared";

const E1 = [0.2, 0.7, 0.2, 1] as const;
const TICK = "M3.5 8.5 6.5 11.5 12.5 4.5";

/* ================= Dialog: the button grows into the dialog ================= */
export function Dlg({ v, label, title, body, ok, cancel, onOk }: { v: Variant; label: string; title: string; body: string; ok: string; cancel: string; onOk?: () => void }) {
  const liquid = useOpt("How liquid the opening is", 0.6), settle = useOpt("How quickly it settles", 1);
  const k = useSpeed() * settle;
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  // where the button sits inside the stage, and where the dialog ends up (the middle of the stage)
  const [geo, setGeo] = useState({ x: 0, y: 0, w: 120, h: 44, sw: 800, sh: 600, cy: 300 });
  useEffect(() => { if (!open) return; const kd = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false); addEventListener("keydown", kd); return () => removeEventListener("keydown", kd); }, [open]);
  const go = () => {
    const b = btn.current, st = b?.closest<HTMLElement>(".up-stage");
    if (b && st) { const r = b.getBoundingClientRect(), s = st.getBoundingClientRect(); // on a stage taller than the window, open in the middle of the part you can see
      const cy = s.height > innerHeight ? (Math.max(0, -s.top) + Math.min(s.height, innerHeight - s.top)) / 2 : s.height / 2;
      setGeo({ x: r.left - s.left, y: r.top - s.top + r.height / 2, w: r.width, h: r.height, sw: s.width, sh: s.height, cy }); }
    setOpen(true);
  };
  const sp = fast({ type: "spring" as const, stiffness: 700, damping: 40 - liquid * 18, mass: 0.75 }, k);
  const W = Math.min(500, geo.sw - 32);
  const fillCol = v === "filled" ? "#D3D3D4" : "#2A2A2D";
  return (
    <div className="p-dlg-wrap">
      <button ref={btn} type="button" className={`p-dlgbtn ${v}`} onPointerDown={(e) => e.button === 0 && go()} onClick={(e) => e.detail === 0 && go()} style={{ opacity: open ? 0 : 1 }}>{label}</button>
      <AnimatePresence>
        {open && (
          <>
            <motion.div className="p-dlg__scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 / k }} onClick={() => setOpen(false)} />
            <motion.div role="alertdialog" aria-modal="true" aria-label={title} className={`p-dlg ${v}`}
              initial={{ left: geo.x, top: geo.y, width: geo.w, height: geo.h, borderRadius: geo.h / 2, backgroundColor: fillCol }}
              animate={{ left: (geo.sw - W) / 2, top: geo.cy, width: W, height: "auto", borderRadius: 28, backgroundColor: "#000000", transition: { ...sp, backgroundColor: { delay: 0.04 / k, duration: 0.22 / k } } }}
              exit={{ left: geo.x, top: geo.y, width: geo.w, height: geo.h, borderRadius: geo.h / 2, opacity: [1, 1, 0], transition: { ...sp, opacity: { duration: 0.3 / k, times: [0, 0.7, 1] } } }}
              transition={sp}>
              <motion.span className="p-dlg__ink" style={{ background: fillCol }} initial={{ opacity: 1 }} animate={{ opacity: 0, transition: { delay: 0.04 / k, duration: 0.2 / k, ease: "easeOut" } }} exit={{ opacity: 1, transition: { duration: 0.14 / k } }} aria-hidden="true" />
              <motion.div className="p-dlg__in" style={{ width: W }} initial={{ opacity: 0, filter: "blur(3px)" }} animate={{ opacity: 1, filter: "blur(0px)", transition: { delay: 0.08 / k, duration: 0.2 / k, ease: E1 } }} exit={{ opacity: 0, transition: { duration: 0.06 } }}>
                <h3>{title}</h3><p>{body}</p>
                <div className="p-dlg__acts">
                  <button type="button" className="p-dlg__b soft" onClick={() => setOpen(false)}>{cancel}</button>
                  <button type="button" className="p-dlg__b main" onClick={() => { onOk?.(); setOpen(false); }} autoFocus>{ok}</button>
                </div>
              </motion.div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
export function DialogPage() {
  const q = useOpt("Question", "Delete this project?"), d = useOpt("Details", "Its pages and files will be deleted for everyone. This can't be undone."), ok = useOpt("Main button", "Delete"), no = useOpt("Other button", "Keep it");
  return <Pair>{(v) => (<div className="p-row"><Dlg v={v} label="Publish…" title="Publish your changes?" body="Everyone with the link will see the new version straight away. You can go back to the old one at any time." ok="Publish" cancel="Not yet" />
    <Dlg v={v} label="Delete project…" title={q} body={d} ok={ok} cancel={no} /></div>)}</Pair>;
}

/* ================= Toast ================= */
type Toast = { id: number; text: string; kind: "ok" | "load" | "err" | "trash"; v: Variant };
let toastSeq = 0;
export function ToastPage() {
  const msg = useOpt("Message", "File moved to Trash"), line2 = useOpt("Second line (optional)", ""), undo = useOpt("Button on the Trash toast", "Undo");
  const stay = useOpt("How long a toast stays", 5000), many = Math.max(1, Math.round(useOpt("How many show at once", 3)));
  const k = useSpeed();
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [hover, setHover] = useState(false);
  const timers = useRef(new Map<number, ReturnType<typeof setTimeout>>());
  const drop = (id: number) => { setToasts((t) => t.filter((x) => x.id !== id)); clearTimeout(timers.current.get(id)); timers.current.delete(id); };
  const later = (id: number, ms: number) => { clearTimeout(timers.current.get(id)); timers.current.set(id, setTimeout(() => drop(id), ms)); };
  const update = (id: number, p: Partial<Toast>) => setToasts((t) => t.map((x) => (x.id === id ? { ...x, ...p } : x)));
  const push = (t: Omit<Toast, "id">) => { const id = ++toastSeq; setToasts((s) => [...s, { ...t, id }]); return id; };
  const fire = (v: Variant, i: number) => {
    if (i === 0) later(push({ v, kind: "ok", text: "Changes saved" }), stay);
    if (i === 1) later(push({ v, kind: "trash", text: msg }), stay);
    if (i === 2) { const id = push({ v, kind: "load", text: "Uploading 3 photos…" }); setTimeout(() => { update(id, { kind: "ok", text: "3 photos uploaded" }); later(id, stay); }, 1800); }
    if (i === 3) { const id = push({ v, kind: "load", text: "Sending…" }); setTimeout(() => { update(id, { kind: "err", text: "Couldn't send. Check your connection." }); later(id, stay); }, 1500); }
  };
  const shown = toasts.slice(-many);
  return (
    <>
      <Pair stack>{(v) => (<div className="p-row">{["Save", "Move to Trash", "Upload 3 photos", "Send (fails)"].map((l, i) => (<button key={l} type="button" className={`p-dlgbtn ${v}`} onClick={() => fire(v, i)}>{l}</button>))}</div>)}</Pair>
      <div className="p-toaster" aria-live="polite" onPointerEnter={() => setHover(true)} onPointerLeave={() => setHover(false)}>
        <AnimatePresence initial={false}>
          {shown.map((t, i) => {
            const depth = shown.length - 1 - i;
            return (
              <motion.div key={t.id} className={`p-toast ${t.v} ${t.kind}`} layout drag="x" dragSnapToOrigin dragElastic={0.6} onDragEnd={(_, info) => Math.abs(info.offset.x) > 70 && drop(t.id)}
                initial={{ y: 60, opacity: 0, scale: 0.9, filter: "blur(4px)" }}
                animate={{ y: hover ? -depth * 54 : -depth * 10, opacity: hover ? 1 : 1 - depth * 0.28, scale: hover ? 1 : 1 - depth * 0.06, filter: "blur(0px)", zIndex: 10 - depth }}
                exit={{ opacity: 0, scale: 0.92, y: 24, filter: "blur(4px)" }} transition={fast({ type: "spring" as const, stiffness: 420, damping: 32 }, k)}>
                <span className="p-toast__ic" aria-hidden="true">
                  {t.kind === "load" ? <i className="p-spin" /> : t.kind === "err" ? <svg viewBox="0 0 16 16"><path d="M5 5l6 6M11 5l-6 6" /></svg> : <svg viewBox="0 0 16 16"><motion.path d={TICK} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.3 }} /></svg>}
                </span>
                <span className="p-toast__t">{t.text}{t.kind === "trash" && line2 && <small>{line2}</small>}</span>
                {t.kind === "trash" && <button type="button" className="p-toast__act" onClick={() => { update(t.id, { kind: "ok", text: "Restored", }); later(t.id, 1600); }}>{undo}</button>}
                {t.kind === "err" && <button type="button" className="p-toast__act" onClick={() => { drop(t.id); fire(t.v, 3); }}>Retry</button>}
                <button type="button" className="p-toast__x" aria-label="Dismiss" onClick={() => drop(t.id)}><svg viewBox="0 0 16 16"><path d="M5 5l6 6M11 5l-6 6" /></svg></button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </>
  );
}

/* ================= Search command menu ================= */
const CMD_ICON: Record<string, React.ReactNode> = {
  page: <path d="M4.5 2.5h5l2.5 2.5v8.5h-7.5zM9.5 2.5V5H12" />,
  link: <path d="M7 9a2.5 2.5 0 0 0 3.5 0l2-2A2.5 2.5 0 0 0 9 3.5l-.7.7M9 7a2.5 2.5 0 0 0-3.5 0l-2 2A2.5 2.5 0 0 0 7 12.5l.7-.7" />,
  moon: <path d="M12.5 9.5A5 5 0 0 1 6.5 3.5a5 5 0 1 0 6 6z" />,
  user: <><circle cx="8" cy="5.5" r="2.5" /><path d="M3.5 13a4.5 4.5 0 0 1 9 0" /></>,
  help: <><circle cx="8" cy="8" r="5.5" /><path d="M6.6 6.4a1.5 1.5 0 1 1 2 1.4c-.4.2-.6.5-.6.9v.3M8 11h.01" /></>,
};
const cmdIcon = (g: string, l: string) => { const n = l.toLowerCase(); if (g.toLowerCase().startsWith("page")) return CMD_ICON.page; if (n.includes("link")) return CMD_ICON.link; if (n.includes("dark") || n.includes("mode")) return CMD_ICON.moon; if (n.includes("invite") || n.includes("team")) return CMD_ICON.user; return CMD_ICON.help; };
function Command({ v }: { v: Variant }) {
  const ph = useOpt("Placeholder", "Search or jump to");
  const raw = useOpt("Items, one per line. # starts a group. Add a hint after |", "# Pages\nHome\nPricing\nComponents\nChangelog\n# Actions\nCopy link|⌘C\nSwitch to dark mode\nInvite a teammate\nContact support");
  const pull = useOpt("Marker pull towards the cursor", 0.2);
  const k = useSpeed();
  const groups = useMemo(() => { const out: { g: string; items: [string, string][] }[] = []; for (const l of raw.split("\n")) { const t = l.trim(); if (!t) continue; if (t.startsWith("#")) out.push({ g: t.slice(1).trim(), items: [] }); else { if (!out.length) out.push({ g: "Items", items: [] }); out[out.length - 1].items.push(lines(t)[0]); } } return out; }, [raw]);
  const [q, setQ] = useState("");
  const [hi, setHi] = useState(0);
  const shown = useMemo(() => groups.map((g) => ({ ...g, items: g.items.filter(([l]) => l.toLowerCase().includes(q.toLowerCase())) })).filter((g) => g.items.length), [groups, q]);
  const flat = shown.flatMap((g) => g.items);
  const rows = useRef<HTMLDivElement>(null);
  const [span, setSpan] = useState<[number, number] | null>(null);
  useLayoutEffect(() => { const el = rows.current?.querySelectorAll<HTMLElement>(".p-cmd__item")[Math.min(hi, flat.length - 1)]; setSpan(el ? [el.offsetTop, el.offsetTop + el.offsetHeight] : null); }, [hi, flat.length, q]);
  const [a, b] = useEdges(span, 720, 320, 0.6);
  const nudge = useMotionValue(0);
  const my = useTransform([a, nudge], ([x, n]: number[]) => x + n);
  const mh = useTransform([a, b], ([x, y]: number[]) => y - x);
  let idx = -1;
  return (
    <div className={`p-cmd ${v}`}>
      <label className="p-cmd__bar">
        <svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.5" /><path d="m10.5 10.5 3 3" /></svg>
        <input value={q} placeholder={ph} role="combobox" aria-expanded={true} aria-controls={`${v}-cmd-list`} aria-label={ph} onChange={(e) => { setQ(e.target.value); setHi(0); }}
          onKeyDown={(e) => { if (e.key === "ArrowDown") { e.preventDefault(); setHi((h) => Math.min(flat.length - 1, h + 1)); } if (e.key === "ArrowUp") { e.preventDefault(); setHi((h) => Math.max(0, h - 1)); } if (e.key === "Escape") setQ(""); }} />
        <kbd>Esc</kbd>
      </label>
      <motion.div className="p-cmd__list" id={`${v}-cmd-list`} role="listbox" animate={{ height: flat.length ? Math.min(232, shown.length * 30 + flat.length * 44 + 12) : 64 }} transition={fast({ type: "spring" as const, stiffness: 420, damping: 36 }, k)}
        onPointerMove={(e) => { if (!span) return; const r = e.currentTarget.getBoundingClientRect(); const c = (span[0] + span[1]) / 2 - (rows.current?.parentElement?.scrollTop ?? 0); nudge.set(Math.max(-6, Math.min(6, (e.clientY - r.top - c) * pull * 0.3))); }} onPointerLeave={() => nudge.set(0)}>
        <div className="p-cmd__rows" ref={rows}>
          {span && flat.length > 0 && <motion.span className="p-cmd__marker" style={{ y: my, height: mh }} aria-hidden="true" />}
          {shown.map((g) => (
            <div key={g.g} className="p-cmd__group" role="group" aria-label={g.g}>
              <p className="p-cmd__heading">{g.g}</p>
              {g.items.map(([l, hint]) => { idx++; const me = idx; return (
                <button key={l} type="button" role="option" aria-selected={hi === me} className={`p-cmd__item ${hi === me ? "hi" : ""}`} onPointerEnter={() => setHi(me)}>
                  <svg className="p-cmd__icon" viewBox="0 0 16 16" aria-hidden="true">{cmdIcon(g.g, l)}</svg>
                  <span className="p-cmd__label">{q ? highlight(l, q) : l}</span>{hint && <span className="p-cmd__hint">{hint}</span>}
                </button>); })}
            </div>
          ))}
          {!flat.length && <p className="p-cmd__empty">No results for “{q}”</p>}
        </div>
      </motion.div>
    </div>
  );
}
function highlight(l: string, q: string) { const i = l.toLowerCase().indexOf(q.toLowerCase()); if (i < 0) return l; return (<>{l.slice(0, i)}<u>{l.slice(i, i + q.length)}</u>{l.slice(i + q.length)}</>); }
export function CommandMenuPage() { return <Pair>{(v) => <Command v={v} />}</Pair>; }

/* ================= Smart field ================= */
type FieldState = "idle" | "check" | "ok" | "bad";
export function Field({ v, label, hint, kind }: { v: Variant; label: string; hint: string; kind: "email" | "user" }) {
  const k = useSpeed();
  const [val, setVal] = useState("");
  const [st, setSt] = useState<FieldState>("idle");
  const [focus, setFocus] = useState(false);
  const t = useRef<ReturnType<typeof setTimeout>>(undefined);
  const focusRef = useRef(false);
  const check = (s: string) => {
    clearTimeout(t.current); if (!s) { setSt("idle"); return; }
    t.current = setTimeout(() => { setSt("check"); t.current = setTimeout(() => {
      const ok = kind === "email" ? /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(s) : /^[a-z0-9]{3,16}$/i.test(s) && s.toLowerCase() !== "admin";
      setSt(ok ? "ok" : focusRef.current ? "idle" : "bad"); }, 520 / k); }, 650 / k);
  };
  const msg = st === "bad" ? (kind === "email" ? "That doesn't look like an email address yet." : s2(val)) : st === "ok" ? (kind === "email" ? "Looks good." : `${val} is free.`) : hint;
  function s2(s: string) { return s.toLowerCase() === "admin" ? "That name is taken. Try another." : "Use 3 to 16 letters or numbers."; }
  return (
    <div className={`p-field ${v} ${st} ${focus ? "focus" : ""}`}>
      <label className="p-field__label" htmlFor={`${v}-${kind}`}>{label}</label>
      <motion.div className="p-field__box" animate={st === "bad" ? { x: [0, -6, 5, -3, 0] } : { x: 0 }} transition={{ duration: 0.36 / k }}>
        <input id={`${v}-${kind}`} value={val} type={kind === "email" ? "email" : "text"} autoComplete="off" spellCheck={false} onChange={(e) => { setVal(e.target.value); check(e.target.value); }} onFocus={() => { focusRef.current = true; setFocus(true); }} onBlur={() => { focusRef.current = false; setFocus(false); check(val); }} />
        <span className="p-field__status" aria-hidden="true">
          <AnimatePresence mode="wait">
            {st === "check" && <motion.i key="s" className="p-spin" initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.5 }} />}
            {st === "ok" && <motion.svg key="o" viewBox="0 0 16 16" initial={{ opacity: 0, scale: 0.4 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ type: "spring", stiffness: 500, damping: 22 }}><motion.path d={TICK} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} /></motion.svg>}
            {st === "bad" && <motion.svg key="b" viewBox="0 0 16 16" initial={{ opacity: 0, scale: 0.4 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}><path d="M8 4.5v4.5M8 11.5h.01" /></motion.svg>}
          </AnimatePresence>
        </span>
      </motion.div>
      <AnimatePresence mode="wait" initial={false}><motion.p key={msg} className="p-field__msg" initial={{ opacity: 0, y: -3 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 3 }} transition={{ duration: 0.18 / k }}>{msg}</motion.p></AnimatePresence>
    </div>
  );
}
export function SmartFieldPage() { return <Pair>{(v) => (<div className="p-fields"><Field v={v} label="Email" hint="We only use it to send receipts." kind="email" /><Field v={v} label="Username" hint="3 to 16 letters or numbers." kind="user" /></div>)}</Pair>; }

/* ================= Password field ================= */
const COMMON = ["password", "123456", "12345678", "qwerty", "letmein", "iloveyou", "admin", "welcome", "password1"];
export function Pass({ v }: { v: Variant }) {
  const k = useSpeed();
  const [val, setVal] = useState("");
  const [show, setShow] = useState(false);
  const rules: [string, boolean][] = [["10 or more characters", val.length >= 10], ["A letter and a number", /[a-z]/i.test(val) && /\d/.test(val)], ["Not a common password", val.length > 0 && !COMMON.includes(val.toLowerCase())]];
  const score = rules.filter((r) => r[1]).length;
  const word = !val ? "" : ["Too weak", "Weak", "Almost there", "Strong"][score];
  return (
    <div className={`p-field p-pass ${v}`}>
      <label className="p-field__label" htmlFor={`${v}-pw`}>Password</label>
      <div className="p-field__box">
        <motion.span className="p-pass__level" animate={{ width: val ? `${Math.max(12, (score / 3) * 100)}%` : "0%", opacity: val ? 1 : 0 }} transition={fast({ type: "spring" as const, stiffness: 220, damping: 26 }, k)} aria-hidden="true" />
        <input id={`${v}-pw`} type={show ? "text" : "password"} value={val} autoComplete="new-password" onChange={(e) => setVal(e.target.value)} aria-describedby={`${v}-pw-r`} />
        <button type="button" className="p-pass__eye" aria-label={show ? "Hide password" : "Show password"} aria-pressed={show} onClick={() => setShow(!show)}>
          <svg viewBox="0 0 20 20" aria-hidden="true"><motion.path d="M2.5 10s2.8-5 7.5-5 7.5 5 7.5 5-2.8 5-7.5 5-7.5-5-7.5-5z" animate={{ opacity: show ? 1 : 0.0 }} /><motion.circle cx="10" cy="10" r="2.3" animate={{ scale: show ? 1 : 0 }} /><motion.path d="M3 9c2 3 4.5 4 7 4s5-1 7-4M5 11.6 4 13.3M10 13v2M15 11.6l1 1.7" animate={{ opacity: show ? 0 : 1 }} /></svg>
        </button>
      </div>
      <ul className="p-pass__rules" id={`${v}-pw-r`}>
        {rules.map(([t, ok]) => (<li key={t} className={ok ? "ok" : ""}><motion.span className="p-pass__dot" animate={{ scale: ok ? [1, 1.25, 1] : 1 }} transition={{ duration: 0.38 / k }}><svg viewBox="0 0 16 16" aria-hidden="true"><motion.path d={TICK} initial={false} animate={{ pathLength: ok ? 1 : 0 }} /></svg></motion.span>{t}</li>))}
      </ul>
      <p className="p-field__msg" aria-live="polite">{word}</p>
    </div>
  );
}
export function PasswordFieldPage() { return <Pair>{(v) => <Pass v={v} />}</Pair>; }

/* ================= Carousel ================= */
const SLIDES: [string, string, string][] = [["01", "Plan", "Agree what is being built, who it is for, and what done looks like."], ["02", "Design", "Sketch the key screens and test them with five real people."], ["03", "Build", "Ship the smallest version that solves the problem."], ["04", "Test", "Check it on real phones, slow networks and with a keyboard."], ["05", "Launch", "Release to a few people first, then to everyone."]];
function Carousel({ v }: { v: Variant }) {
  const widthPct = useOpt("Slide width", 76), gap = useOpt("Space between slides", 12), back = useOpt("Side slides step back", 0.45), leanPx = useOpt("Arrows lean to the cursor", 5);
  const k = useSpeed();
  const [i, setI] = useState(0);
  const view = useRef<HTMLDivElement>(null);
  const [vw, setVw] = useState(460);
  useLayoutEffect(() => { const m = () => setVw(view.current?.offsetWidth ?? 460); m(); const ro = new ResizeObserver(m); if (view.current) ro.observe(view.current); return () => ro.disconnect(); }, []);
  const sw = (vw * Math.max(30, Math.min(100, widthPct))) / 100;
  const x = useMotionValue(0);
  const sp = fast({ type: "spring" as const, stiffness: 300, damping: 34 }, k);
  const go = (n: number) => { const t = Math.max(0, Math.min(SLIDES.length - 1, n)); setI(t); animate(x, -t * (sw + gap), sp); };
  useEffect(() => { x.set(-i * (sw + gap)); }, [sw, gap]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className={`p-car ${v}`} role="region" aria-roledescription="carousel" aria-label="How a launch runs"
      onKeyDown={(e) => { if (e.key === "ArrowRight") go(i + 1); if (e.key === "ArrowLeft") go(i - 1); }}>
      <div className="p-car__view" ref={view}>
        <motion.ul className="p-car__track" style={{ x, gap }} drag="x" dragConstraints={{ left: -(SLIDES.length - 1) * (sw + gap), right: 0 }} dragElastic={0.12}
          onDragEnd={(_, info) => { const d = info.offset.x + info.velocity.x * 0.25; go(i + (d < -50 ? 1 : d > 50 ? -1 : 0)); }}>
          {SLIDES.map(([n, t, d], kk) => (
            <motion.li key={n} className="p-car__slide" role="group" aria-label={`${kk + 1} of ${SLIDES.length}`} style={{ width: sw }} animate={{ opacity: kk === i ? 1 : 1 - back, scale: kk === i ? 1 : 0.98 }} transition={sp}>
              <span className="p-car__num">{n}</span><h4>{t}</h4><p>{d}</p>
            </motion.li>
          ))}
        </motion.ul>
      </div>
      <div className="p-car__bar">
        <div className="p-car__pager">{SLIDES.map((s, kk) => (<button key={s[0]} type="button" aria-label={`Go to slide ${kk + 1}`} aria-current={kk === i} onClick={() => go(kk)}><motion.span className="p-car__mark" animate={{ width: kk === i ? 20 : 8, opacity: kk === i ? 1 : 0.35 }} transition={sp} /></button>))}</div>
        <span className="p-car__count">{i + 1} of {SLIDES.length}</span>
        <button type="button" className="p-car__arrow" aria-label="Previous slide" disabled={i === 0} onClick={() => go(i - 1)} {...lean(leanPx)}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3.5 5.5 8l4.5 4.5" /></svg></button>
        <button type="button" className="p-car__arrow" aria-label="Next slide" disabled={i === SLIDES.length - 1} onClick={() => go(i + 1)} {...lean(leanPx)}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3.5 10.5 8 6 12.5" /></svg></button>
      </div>
    </div>
  );
}
export function CarouselPage() { return <Pair>{(v) => <Carousel v={v} />}</Pair>; }
