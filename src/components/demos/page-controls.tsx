"use client";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, animate, motion, useMotionValue, useTransform } from "framer-motion";
import { Goo, Pair, fast, gooId, lean, lines, lit, useEdges, useFlag, useOpt, useSpeed, type Variant } from "./shared";

const E1 = [0.2, 0.7, 0.2, 1] as const;
const TICK = "M3.5 8.5 6.5 11.5 12.5 4.5";

/* Measures the [start, end] of child number i along x or y inside a container. */
function useSpan(ref: React.RefObject<HTMLElement | null>, sel: string, i: number, axis: "x" | "y" = "x", deps: unknown[] = []) {
  const [span, setSpan] = useState<[number, number] | null>(null);
  useLayoutEffect(() => {
    const m = () => { const box = ref.current; const el = box?.querySelectorAll<HTMLElement>(sel)[i]; if (!box || !el) return;
      const a = axis === "x" ? el.offsetLeft : el.offsetTop, s = axis === "x" ? el.offsetWidth : el.offsetHeight; setSpan([a, a + s]); };
    m(); const ro = new ResizeObserver(m); if (ref.current) ro.observe(ref.current); return () => ro.disconnect();
  }, [i, axis, sel, ...deps]); // eslint-disable-line react-hooks/exhaustive-deps
  return span;
}

/* ================= Action Button ================= */
type ABState = "idle" | "saving" | "saved" | "fail";
const AB_LABEL: Record<ABState, string> = { idle: "Save changes", saving: "Saving", saved: "Saved", fail: "Try again" };
function Chars({ text }: { text: string }) {
  const k = useSpeed();
  return (
    <AnimatePresence mode="popLayout" initial={false}>
      <motion.span key={text} className="p-ab__face" aria-hidden="true">
        {[...text].map((ch, i) => (
          <motion.span key={i} className="p-ab__ch" initial={{ y: "0.55em", opacity: 0, filter: "blur(4px)" }} animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
            exit={{ y: "-0.4em", opacity: 0, filter: "blur(4px)", transition: fast({ duration: 0.14, delay: i * 0.012 }, k) }}
            transition={fast({ duration: 0.32, ease: E1, delay: 0.06 + i * 0.018 }, k)}>{ch === " " ? "\u00A0" : ch}</motion.span>
        ))}
      </motion.span>
    </AnimatePresence>
  );
}
export function SaveButton({ v, onReq, words }: { v: Variant; onReq: () => void; words?: Partial<Record<ABState, string>> }) {
  const labels: Record<ABState, string> = { ...AB_LABEL, ...words };
  const wait = useOpt("Wait before loading shows", 150), minLoad = useOpt("Loading stays at least", 500), okFor = useOpt("Success stays for", 1600), work = useOpt("Usual time the work takes", 2000);
  const lightOn = useFlag("Light follows the cursor"), light = useOpt("Strength of the light", 0.35), ripple = useOpt("Press ripple", 2);
  const k = useSpeed();
  const [s, setS] = useState<ABState>("idle");
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number }[]>([]);
  const p = useMotionValue(0);
  const width = useTransform(p, (x) => `${x * 100}%`);
  const busy = useRef(false), count = useRef(0);
  const click = () => {
    if (busy.current) return; busy.current = true; onReq(); count.current++;
    const fail = count.current % 4 === 0;
    const t0 = performance.now();
    const show = setTimeout(() => { setS("saving"); p.set(0); animate(p, 0.88, { duration: Math.max(0.3, work / 1000) * 1.4, ease: [0.1, 0.6, 0.3, 1] }); }, wait);
    setTimeout(() => {
      clearTimeout(show);
      const shown = performance.now() - t0 - wait;
      setTimeout(() => {
        animate(p, 1, { duration: 0.2 / k, ease: E1 }).then(() => {
          setS(fail ? "fail" : "saved");
          animate(p, 0, { duration: 0.35 / k, ease: E1 });
          setTimeout(() => { setS("idle"); busy.current = false; }, fail ? 2200 : okFor);
        });
      }, Math.max(0, minLoad - shown));
    }, work);
  };
  const down = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (ripple <= 0) return; const r = e.currentTarget.getBoundingClientRect(); const id = performance.now();
    setRipples((x) => [...x, { id, x: e.clientX - r.left, y: e.clientY - r.top }]); setTimeout(() => setRipples((x) => x.filter((q) => q.id !== id)), 700);
  };
  return (
    <motion.button type="button" layout transition={fast({ type: "spring" as const, stiffness: 420, damping: 30 }, k)} className={`p-btn p-ab p-lit ${v}`} data-state={s} onClick={click} onPointerDown={down}
      {...(lightOn ? lit(light) : {})} aria-live="polite" aria-label={labels[s]}>
      <motion.span className="p-ab__fill" style={{ width }} aria-hidden="true" />
      {ripples.map((r) => (<span key={r.id} className="p-ab__ripple" style={{ left: r.x, top: r.y, "--rs": Math.min(4, ripple) } as React.CSSProperties} />))}
      <motion.span layout="position" className="p-ab__label">
        {s === "saved" && (<svg className="p-ab__icon" viewBox="0 0 16 16" aria-hidden="true"><motion.path d={TICK} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.35 / k, delay: 0.1 / k }} /></svg>)}
        {s === "fail" && (<svg className="p-ab__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M13 8a5 5 0 1 1-1.5-3.6M13 2.5V5h-2.5" /></svg>)}
        <Chars text={labels[s]} />
      </motion.span>
    </motion.button>
  );
}
export function ActionButtonPage() {
  const [n, setN] = useState(0);
  return (<div><Pair>{(v) => <SaveButton v={v} onReq={() => setN((x) => x + 1)} />}</Pair><p className="p-sr" aria-live="polite">Requests sent {n}</p></div>);
}

/* ================= Segmented Control ================= */
const SEG_OPTS = ["List", "Board", "Calendar", "Timeline", "Gallery"];
export function Seg({ v, choices, onPick, initial = 1 }: { v: Variant; choices?: string[]; onPick?: (i: number) => void; initial?: number }) {
  const optCount = useOpt("Options", "3");
  const count = choices?.length ? choices.length : Math.max(2, Math.min(5, Number(optCount)));
  const speed = useOpt("Marker speed", 230), back = useOpt("Back edge speed (lower trails more)", 150), stretch = useOpt("Stretch while moving", 0.28);
  const pull = useOpt("Pull towards the cursor", 0.25), light = useOpt("Light that follows the cursor", 0.35), drop = useFlag("Drop under the option you point at");
  const opts = choices?.length ? choices : SEG_OPTS.slice(0, count);
  const [i, setI] = useState(initial);
  const group = useId();
  const pick = (n: number) => { const next = Math.max(0, Math.min(opts.length - 1, n)); setI(next); onPick?.(next); };
  const [hover, setHover] = useState<number | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const span = useSpan(box, "label", Math.min(i, count - 1), "x", [count]);
  const [a, b] = useEdges(span, speed * 2.4, back * 1.6, Math.min(1, stretch * 3));
  const nudge = useMotionValue(0);
  const left = useTransform([a, nudge], ([x, n]: number[]) => x + n);
  const w = useTransform([a, b], ([x, y]: number[]) => y - x);
  const move = (e: React.PointerEvent<HTMLDivElement>) => {
    lit(light).onPointerMove(e);
    if (!span) return; const r = e.currentTarget.getBoundingClientRect(); const c = (span[0] + span[1]) / 2; animate(nudge, Math.max(-6, Math.min(6, (e.clientX - r.left - c) * pull * 0.08)), { type: "spring", stiffness: 300, damping: 20 });
  };
  return (
    <div className={`p-seg p-lit ${v}`} role="radiogroup" aria-label="View" ref={box} onPointerMove={move} onPointerLeave={(e) => { lit().onPointerLeave(e); animate(nudge, 0, { type: "spring", stiffness: 300, damping: 20 }); setHover(null); }}
      onKeyDown={(e) => { if (e.key === "ArrowRight") pick(i + 1); if (e.key === "ArrowLeft") pick(i - 1); }}>
      <motion.span className="p-seg__mark" style={{ x: left, width: w }} aria-hidden="true" />
      {opts.map((o, k) => (
        <label key={o} className={i === k ? "on" : ""} onPointerEnter={() => setHover(k)}>
          <input type="radio" name={`seg-${v}-${group}`} checked={i === k} onChange={() => pick(k)} />
          <span>{o}</span>
          {drop && <motion.i className="p-seg__drop" animate={{ opacity: hover === k && i !== k ? 1 : 0, scale: hover === k && i !== k ? 1 : 0.2 }} transition={{ type: "spring", stiffness: 500, damping: 26 }} />}
        </label>
      ))}
    </div>
  );
}
export function SegmentedPage() { return <Pair>{(v) => <Seg v={v} />}</Pair>; }

/* ================= Switch ================= */
export function Sw({ v, label, init }: { v: Variant; label: string; init: boolean }) {
  const stretch = useOpt("How far the thumb stretches", 6), leanPx = useOpt("Lean towards the cursor", 3), light = useOpt("Light that follows the cursor", 0.35);
  const k = useSpeed();
  const [on, setOn] = useState(init);
  const [press, setPress] = useState(false);
  const l = lean(leanPx), g = lit(light);
  return (
    <label className={`p-sw ${v}`} data-on={on} onPointerMove={(e) => { l.onPointerMove(e); }} onPointerLeave={(e) => { l.onPointerLeave(e); setPress(false); }}>
      <span className="p-sw__label">{label}</span>
      <input type="checkbox" role="switch" checked={on} onChange={() => setOn(!on)} onPointerDown={() => setPress(true)} onPointerUp={() => setPress(false)} />
      <span className="p-sw__track p-lit" {...g}>
        <motion.span className="p-sw__thumb" animate={{ x: on ? 24 - (press ? stretch : 0) : 0, width: 26 + (press ? stretch : 0) }} transition={fast({ type: "spring" as const, stiffness: 640, damping: 34 }, k)} />
      </span>
    </label>
  );
}
export function SwitchPage() {
  const label = useOpt("Label", "Email me product updates");
  return <Pair>{(v) => (<div className="p-sw-list">{([[label, true], ["Weekly summary", false], ["Offers from partners", false]] as [string, boolean][]).map(([t, o], i) => (<Sw key={i} v={v} label={t} init={o} />))}</div>)}</Pair>;
}

/* ================= Hold to confirm ================= */
export function Hold({ v }: { v: Variant }) {
  const holdMs = useOpt("How long to hold", 1200), drain = useOpt("How fast it drains", 5), wave = useOpt("Wave on the liquid", 7), light = useOpt("Light that follows the cursor", 0.35);
  const rest = useOpt("Wording at rest", "Hold to delete"), doneT = useOpt("Wording when done", "Deleted");
  const k = useSpeed();
  const p = useMotionValue(0);
  const [state, setState] = useState<"idle" | "hold" | "done">("idle");
  const anim = useRef<ReturnType<typeof animate> | null>(null);
  const clip = useTransform(p, (x) => `inset(0 ${((1 - x) * 100).toFixed(2)}% 0 0 round 999px)`);
  const waveY = useTransform(p, (x) => Math.sin(x * 18) * wave * 0.25 * (x > 0 && x < 1 ? 1 : 0));
  const start = () => {
    if (state === "done") return; setState("hold"); anim.current?.stop();
    anim.current = animate(p, 1, { duration: ((1 - p.get()) * holdMs) / 1000 / k, ease: "linear", onComplete: () => { setState("done"); setTimeout(() => { setState("idle"); animate(p, 0, { duration: 0.4, ease: E1 }); }, 1600); } });
  };
  const stop = () => { if (state !== "hold") return; anim.current?.stop(); setState("idle"); anim.current = animate(p, 0, { duration: (p.get() * 1.2) / Math.max(1, drain), ease: [0.4, 0, 0.6, 1] }); };
  const face = (t: string, icon: boolean) => (<span className="p-hold__face">{icon && <svg viewBox="0 0 16 16" aria-hidden="true"><path d={TICK} /></svg>}{t}</span>);
  const text = state === "done" ? doneT : rest;
  return (
    <button type="button" className={`p-btn p-hold p-lit ${v} ${state}`} {...lit(light)} onPointerDown={start} onPointerUp={stop} onPointerLeave={(e) => { lit().onPointerLeave(e); stop(); }}
      onKeyDown={(e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); start(); } }} onKeyUp={stop} aria-label={text}>
      {face(text, state === "done")}
      <motion.span className="p-hold__liquid" style={{ clipPath: clip, y: waveY }} aria-hidden="true">{face(text, state === "done")}</motion.span>
    </button>
  );
}
export function HoldConfirmPage() { return <Pair>{(v) => <Hold v={v} />}</Pair>; }

/* ================= Quantity stepper ================= */
export function Qty({ v }: { v: Variant }) {
  const max = useOpt("Highest count", 99), gap = useOpt("Space between the parts", 6), split = useOpt("Splitting speed", 11), leanPx = useOpt("Lean towards the cursor", 3), zero = useOpt("Wording at zero", "Add to bag");
  const k = useSpeed();
  const [n, setN] = useState(0);
  const [dir, setDir] = useState(1);
  const gid = gooId(useId());
  const hold = useRef<ReturnType<typeof setTimeout>>(undefined);
  const set = (d: number) => { setDir(d); setN((x) => Math.max(0, Math.min(max, x + d))); };
  const press = (d: number) => { set(d); let t = 400; const go = () => { set(d); t = Math.max(60, t * 0.8); hold.current = setTimeout(go, t); }; hold.current = setTimeout(go, t); };
  const release = () => clearTimeout(hold.current);
  const open = n > 0;
  const sp = fast({ type: "spring" as const, stiffness: 110 + split * 15, damping: 19 }, k);
  const W = 168, side = 44, mid = W - 2 * side - 2 * gap;
  return (
    <div className={`p-qty ${v}`} style={{ width: W }} {...lean(leanPx)}>
      <Goo id={gid} blur={6} />
      <div className="p-qty__shapes" style={{ filter: `url(#${gid})` }} aria-hidden="true">
        <motion.span className="p-qty__blob" animate={{ x: open ? 0 : 0, width: open ? side : W }} transition={sp} />
        <motion.span className="p-qty__blob" animate={{ x: open ? side + gap : 0, width: open ? mid : W, opacity: 1 }} transition={sp} />
        <motion.span className="p-qty__blob" animate={{ x: open ? W - side : 0, width: open ? side : W }} transition={sp} />
      </div>
      <AnimatePresence initial={false}>
        {!open ? (
          <motion.button key="add" type="button" className="p-qty__add" onClick={() => set(1)} initial={{ opacity: 0, filter: "blur(4px)" }} animate={{ opacity: 1, filter: "blur(0px)" }} exit={{ opacity: 0, filter: "blur(4px)" }} transition={{ duration: 0.2 / k }}>{zero}</motion.button>
        ) : (
          <motion.div key="row" className="p-qty__row" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 / k, delay: 0.05 / k }}>
            <button type="button" aria-label="Remove one" style={{ width: side }} onPointerDown={() => press(-1)} onPointerUp={release} onPointerLeave={release}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8h9" /></svg></button>
            <span className="p-qty__n" style={{ width: mid }} aria-live="polite"><AnimatePresence mode="popLayout" initial={false}><motion.span key={n} initial={{ y: dir * 16, opacity: 0, filter: "blur(3px)" }} animate={{ y: 0, opacity: 1, filter: "blur(0px)" }} exit={{ y: -dir * 16, opacity: 0, filter: "blur(3px)" }} transition={fast({ type: "spring" as const, stiffness: 520, damping: 34 }, k)}>{n}</motion.span></AnimatePresence></span>
            <button type="button" aria-label="Add one" style={{ width: side }} disabled={n >= max} onPointerDown={() => press(1)} onPointerUp={release} onPointerLeave={release}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8h9M8 3.5v9" /></svg></button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
export function QuantityPage() { return <Pair>{(v) => <Qty v={v} />}</Pair>; }

/* ================= Tabs ================= */
const TAB_DATA: [string, string, string][] = [
  ["Overview", "Where things stand", "Design is signed off and the build is two weeks in. Launch is planned for the first week of March."],
  ["Activity", "What changed lately", "Three files were updated this week, and the homepage copy was approved on Tuesday."],
  ["Files", "Everything in one place", "Twelve files in four folders. The newest is the launch checklist, added yesterday."],
  ["Members", "Who is involved", "Five people can edit this project and two more can view it."],
  ["Settings", "How it is set up", "The project is private. Only invited people can open it."],
  ["Billing", "What it costs", "The team plan renews on 1 April. Nothing is due today."],
];
function TabsUI({ v }: { v: Variant }) {
  const count = Number(useOpt("Tabs", "4"));
  const k = useSpeed();
  const tabs = TAB_DATA.slice(0, count);
  const [i, setI] = useState(0);
  const list = useRef<HTMLDivElement>(null);
  const span = useSpan(list, "button", Math.min(i, count - 1), "x", [count]);
  const [a, b] = useEdges(span, 560, 240, 0.9);
  const w = useTransform([a, b], ([x, y]: number[]) => y - x);
  const sel = tabs[Math.min(i, count - 1)];
  return (
    <div className={`p-tabs ${v}`}>
      <div className="p-tabs__list" role="tablist" aria-label="Project" ref={list}
        onKeyDown={(e) => { if (e.key === "ArrowRight") setI((x) => (x + 1) % count); if (e.key === "ArrowLeft") setI((x) => (x - 1 + count) % count); }}>
        <motion.span className="p-tabs__ink" style={{ x: a, width: w }} aria-hidden="true" />
        {tabs.map(([t], kk) => (<button key={t} role="tab" type="button" aria-selected={i === kk} tabIndex={i === kk ? 0 : -1} onClick={() => setI(kk)}>{t}</button>))}
      </div>
      <div className="p-tabs__panels">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div key={sel[0]} role="tabpanel" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} transition={{ opacity: { duration: 0.22 / k, ease: E1 }, x: { duration: 0.32 / k, ease: E1 } }}>
            <h4>{sel[1]}</h4><p>{sel[2]}</p>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
export function TabsPage() { return <Pair>{(v) => <TabsUI v={v} />}</Pair>; }

/* ================= Accordion ================= */
function Acc({ v }: { v: Variant }) {
  const qa: [string, string][] = [[useOpt("Question 1", "How long does delivery take?"), useOpt("Answer 1", "Most orders arrive in 3 to 5 working days. You get a tracking link as soon as it ships.")],
    [useOpt("Question 2", "Can I return an order?"), useOpt("Answer 2", "Yes. Send it back within 30 days and we refund you in full.")],
    [useOpt("Question 3", "Do you ship abroad?"), useOpt("Answer 3", "We ship to over 40 countries. Duties are shown at checkout.")]];
  const one = useFlag("Only one open at a time"), speed = useOpt("Opening speed", 14), stretch = useOpt("How far the highlight stretches", 0.6), leanPx = useOpt("Plus leans to the cursor", 3);
  const k = useSpeed();
  const [open, setOpen] = useState<number[]>([0]);
  const box = useRef<HTMLDivElement>(null);
  const first = open.length ? open[open.length - 1] : -1;
  const [hl, setHl] = useState<[number, number] | null>(null);
  useLayoutEffect(() => {
    let raf = 0; const t0 = performance.now();
    const m = () => { const el = box.current?.querySelectorAll<HTMLElement>(".p-acc__item")[first]; if (el) setHl([el.offsetTop, el.offsetTop + el.offsetHeight]); else setHl(null); if (performance.now() - t0 < 700) raf = requestAnimationFrame(m); };
    m(); return () => cancelAnimationFrame(raf);
  }, [first, open.length]);
  const [a, b] = useEdges(hl, 520, 200, stretch);
  const h = useTransform([a, b], ([x, y]: number[]) => y - x);
  const toggle = (i: number) => setOpen((o) => (o.includes(i) ? o.filter((x) => x !== i) : one ? [i] : [...o, i]));
  const spring = fast({ type: "spring" as const, stiffness: 120 + speed * 14, damping: 26 }, k);
  return (
    <div className={`p-acc ${v}`} ref={box}>
      {hl && <motion.span className="p-acc__flow" style={{ y: a, height: h }} animate={{ opacity: open.length ? 1 : 0 }} aria-hidden="true" />}
      {qa.map(([q, ans], i) => {
        const isOpen = open.includes(i);
        return (
          <div key={i} className={`p-acc__item ${isOpen ? "open" : ""}`}>
            <button type="button" className="p-acc__q" aria-expanded={isOpen} onClick={() => toggle(i)} {...lean(leanPx)}>
              <span>{q}</span>
              <span className="p-acc__icon" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M4 8h8" /><motion.path d="M8 4v8" animate={{ scaleY: isOpen ? 0 : 1, opacity: isOpen ? 0 : 1 }} transition={spring} /></svg></span>
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (<motion.div className="p-acc__panel" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ height: spring, opacity: { duration: 0.2 / k } }}><p className="p-acc__a">{ans}</p></motion.div>)}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
export function AccordionPage() { return <Pair>{(v) => <Acc v={v} />}</Pair>; }

/* ================= Range slider ================= */
function Rng({ v }: { v: Variant }) {
  const label = useOpt("Label", "Monthly budget"), sign = useOpt("Sign before the number", "$");
  const min = Number(useOpt("Lowest value", "0")) || 0, max = Number(useOpt("Highest value", "500")) || 500;
  const rise = useOpt("How high the bubble rises", 30), trail = useOpt("Bubble trail (lower is longer)", 180), swell = useFlag("Thumb swells near the cursor"), sheen = useOpt("Sheen that follows the cursor", 0.35);
  const k = useSpeed();
  const [n, setN] = useState(Math.min(max, Math.max(min, 200)));
  const [drag, setDrag] = useState(false);
  const [near, setNear] = useState(false);
  const pv = useMotionValue((n - min) / (max - min));
  const bub = useMotionValue((n - min) / (max - min));
  useEffect(() => { const t = (n - min) / (max - min); const c1 = animate(pv, t, { type: "spring", stiffness: 260 * k * k, damping: 30 * k }); const c2 = animate(bub, t, { type: "spring", stiffness: trail * k * k, damping: 22 * k }); return () => { c1.stop(); c2.stop(); }; }, [n, min, max]); // eslint-disable-line react-hooks/exhaustive-deps
  const fill = useTransform(pv, (x) => `${x * 100}%`);
  const bubLeft = useTransform(bub, (x) => `${x * 100}%`);
  const shown = useTransform(pv, (x) => Math.round(min + x * (max - min)));
  const [label2, setLabel2] = useState(n);
  useEffect(() => shown.on("change", (x) => setLabel2(x)), [shown]);
  return (
    <div className={`p-rng ${v}`} {...lit(sheen)}>
      <div className="p-rng__top"><span>{label}</span><output>{sign}{n}</output></div>
      <div className="p-rng__box" onPointerEnter={() => setNear(true)} onPointerLeave={() => setNear(false)}>
        <span className="p-rng__track"><motion.span className="p-rng__fill" style={{ width: fill }} /></span>
        <motion.span className="p-rng__thumb" style={{ left: fill }} animate={{ scale: drag ? 1.1 : near && swell ? 1.15 : 1 }} transition={{ type: "spring", stiffness: 500, damping: 26 }} />
        <motion.span className="p-rng__bubble" style={{ left: bubLeft }} animate={{ opacity: drag ? 1 : 0, y: drag ? -rise : -6, scale: drag ? 1 : 0.6 }} transition={{ type: "spring", stiffness: 420, damping: 24 }} aria-hidden="true">{sign}{label2}</motion.span>
        <input type="range" min={min} max={max} value={n} aria-label={label} onChange={(e) => setN(+e.target.value)} onPointerDown={() => setDrag(true)} onPointerUp={() => setDrag(false)} onBlur={() => setDrag(false)} />
      </div>
    </div>
  );
}
export function RangeSliderPage() { return <Pair>{(v) => <Rng v={v} />}</Pair>; }

/* ================= Checkbox and radio ================= */
export function Checks({ v, allLabel }: { v: Variant; allLabel?: string }) {
  const items = lines(useOpt("Checkboxes, one per line", "Extra cheese\nMushrooms\nOlives\nJalapeños")).map((x) => x[0]);
  const q = useOpt("Radio question", "Delivery");
  const opts = lines(useOpt("Radio options, one per line. Add a hint after |", "Standard|3 to 5 days\nExpress|Tomorrow\nPick up in store|Today"));
  const dragOn = useFlag("Drag across to tick several"), stretch = useOpt("How far the radio dot stretches", 0.5);
  const k = useSpeed();
  const [c, setC] = useState<boolean[]>(() => items.map((_, i) => i === 1));
  const [r, setR] = useState(0);
  const id = useId();
  const paint = useRef<boolean | null>(null);
  useEffect(() => { const up = () => { paint.current = null; }; addEventListener("pointerup", up); return () => removeEventListener("pointerup", up); }, []);
  const cc = items.map((_, i) => c[i] ?? false);
  const all = cc.length > 0 && cc.every(Boolean), some = cc.some(Boolean);
  const box = useRef<HTMLDivElement>(null);
  const span = useSpan(box, ".p-radio__ring", Math.min(r, opts.length - 1), "y", [opts.length]);
  const [a, b] = useEdges(span ? [span[0] + 6, span[1] - 6] : null, 620, 260, stretch);
  const dotH = useTransform([a, b], ([x, y]: number[]) => y - x);
  const tick = (on: boolean) => (<svg viewBox="0 0 16 16" aria-hidden="true"><motion.path d={TICK} initial={false} animate={{ pathLength: on ? 1 : 0 }} transition={{ duration: 0.22 / k, ease: E1 }} /></svg>);
  return (
    <div className={`p-check ${v}`}>
      <div className="p-check__list">
        <label className="p-cb"><input type="checkbox" checked={all} onChange={() => setC(items.map(() => !all))} />
          <span className={`p-cb__box ${all ? "on" : ""} ${some && !all ? "mixed" : ""}`}>{some && !all ? <i className="p-cb__dash" /> : tick(all)}</span><span>{allLabel ?? "All toppings"}</span></label>
        {items.map((l, i) => (
          <label key={l + i} className="p-cb" onPointerDown={(e) => { if (!dragOn) return; e.preventDefault(); const to = !cc[i]; paint.current = to; setC(items.map((_, kk) => (kk === i ? to : cc[kk]))); }}
            onPointerEnter={() => { if (paint.current !== null) setC((s) => items.map((_, kk) => (kk === i ? paint.current! : s[kk] ?? false))); }}>
            <input type="checkbox" checked={cc[i]} onChange={() => { if (!dragOn) setC(items.map((_, kk) => (kk === i ? !cc[kk] : cc[kk]))); }} onKeyDown={(e) => { if (dragOn && e.key === " ") { e.preventDefault(); setC(items.map((_, kk) => (kk === i ? !cc[kk] : cc[kk]))); } }} />
            <motion.span className={`p-cb__box ${cc[i] ? "on" : ""}`} animate={{ scale: cc[i] ? [1, 0.86, 1.06, 1] : 1 }} transition={{ duration: 0.42 / k }}>{tick(cc[i])}</motion.span><span>{l}</span>
          </label>
        ))}
      </div>
      <fieldset className="p-radio-group" ref={box as unknown as React.RefObject<HTMLFieldSetElement>}>
        <legend>{q}</legend>
        {span && <motion.span className="p-radio__dot" style={{ y: a, height: dotH }} aria-hidden="true" />}
        {opts.map(([l, h], i) => (
          <label key={l + i} className={`p-radio ${r === i ? "on" : ""}`}>
            <input type="radio" name={id} checked={r === i} onChange={() => setR(i)} />
            <span className="p-radio__ring" /><span className="p-radio__label">{l}{h && <small>{h}</small>}</span>
          </label>
        ))}
      </fieldset>
    </div>
  );
}
export function CheckboxRadioPage() { return <Pair>{(v) => <Checks v={v} />}</Pair>; }

/* ================= Dropdown select ================= */
export function Select({ v, initial, label: labelProp, options, onPick }: { v: Variant; initial: number; label?: string; options?: string; onPick?: (i: number) => void }) {
  const optLabel = useOpt("Label", "Country"), optList = useOpt("Options, one per line. Add a hint after |", "India|+91\nUnited States|+1\nUnited Kingdom|+44\nGermany|+49\nJapan|+81\nBrazil|+55\nCanada|+1\nAustralia|+61\nSingapore|+65");
  const label = labelProp ?? optLabel;
  const opts = lines(options ?? optList);
  const liquid = useOpt("How liquid the opening is", 0.6), pull = useOpt("Marker pull towards the cursor", 0.25);
  const k = useSpeed();
  const [open, setOpen] = useState(false);
  const [i, setI] = useState(Math.min(initial, opts.length - 1));
  const [hi, setHi] = useState(i);
  const lid = `${v}-sel-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const ref = useRef<HTMLDivElement>(null), list = useRef<HTMLUListElement>(null);
  useEffect(() => { if (!open) return; const off = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); }; addEventListener("pointerdown", off); return () => removeEventListener("pointerdown", off); }, [open]);
  const span = useSpan(list, "li", Math.min(hi, opts.length - 1), "y", [open, opts.length]);
  const [a, b] = useEdges(open ? span : null, 700, 320, 0.7);
  const mh = useTransform([a, b], ([x, y]: number[]) => y - x);
  const nudge = useMotionValue(0);
  const my = useTransform([a, nudge], ([x, n]: number[]) => x + n);
  return (
    <div className={`p-sel ${v}`} ref={ref}>
      <span className="p-sel__label" id={lid}>{label}</span>
      <button type="button" className="p-sel__trigger" aria-haspopup="listbox" aria-expanded={open} aria-labelledby={lid} onClick={() => { setOpen(!open); setHi(i); }}
        onKeyDown={(e) => { if (e.key === "ArrowDown") { e.preventDefault(); if (!open) setOpen(true); else setHi((h) => Math.min(opts.length - 1, h + 1)); } if (e.key === "ArrowUp") { e.preventDefault(); setHi((h) => Math.max(0, h - 1)); } if (e.key === "Enter" && open) { e.preventDefault(); setI(hi); onPick?.(hi); setOpen(false); } if (e.key === "Escape") setOpen(false); }}>
        <span className="p-sel__value">{opts[i]?.[0]}</span>
        <motion.svg viewBox="0 0 16 16" aria-hidden="true" animate={{ rotate: open ? 180 : 0 }} transition={fast({ type: "spring" as const, stiffness: 500, damping: 30 }, k)}><path d="M4 6l4 4 4-4" /></motion.svg>
      </button>
      <AnimatePresence>
        {open && (
          <motion.ul role="listbox" ref={list} className="p-sel__list" style={{ originY: 0 }}
            initial={{ opacity: 0, scaleY: 0.3, scaleX: 0.92, y: -8, borderRadius: 26 }} animate={{ opacity: 1, scaleY: 1, scaleX: 1, y: 0, borderRadius: 20 }} exit={{ opacity: 0, scaleY: 0.5, scaleX: 0.95, y: -6 }}
            transition={fast({ type: "spring" as const, stiffness: 520, damping: 40 - liquid * 18 }, k)}
            onPointerMove={(e) => { if (!span) return; const r = e.currentTarget.getBoundingClientRect(); const c = (span[0] + span[1]) / 2; nudge.set(Math.max(-5, Math.min(5, (e.clientY - r.top + e.currentTarget.scrollTop - c) * pull * 0.2))); }}
            onPointerLeave={() => { nudge.set(0); setHi(i); }}>
            {span && <motion.span className="p-sel__mark" style={{ y: my, height: mh }} aria-hidden="true" />}
            {opts.map(([o, hint], kk) => (
              <li key={o + kk} role="option" aria-selected={i === kk} className={hi === kk ? "hi" : ""} onPointerEnter={() => setHi(kk)} onClick={() => { setI(kk); onPick?.(kk); setOpen(false); }}>
                <span>{o}</span>{hint && <small>{hint}</small>}{i === kk ? <svg viewBox="0 0 16 16" aria-hidden="true"><path d={TICK} /></svg> : <i className="p-sel__nocheck" />}
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
export function DropdownSelectPage() { return <Pair>{(v) => <Select v={v} initial={v === "filled" ? 0 : 4} />}</Pair>; }

/* ================= OTP ================= */
export function Otp({ v, label: labelProp, note: noteProp }: { v: Variant; label?: string; note?: string }) {
  const optLabel = useOpt("Label", "Enter the code we sent to your phone"), optNote = useOpt("Note under the boxes", "Try 123456. Any other code shakes.");
  const label = labelProp ?? optLabel, note = noteProp ?? optNote;
  const count = Math.max(4, Math.min(8, Math.round(useOpt("Number of boxes", 6)))), split = useFlag("Split into two groups", false), stretch = useOpt("How far the ring stretches", 0.5);
  const k = useSpeed();
  const good = "12345678".slice(0, count).replace(/(\d)$/, (d) => d); // 123456 for six boxes
  const [val, setVal] = useState("");
  const [focus, setFocus] = useState(false);
  const [shake, setShake] = useState(0);
  const [ok, setOk] = useState(false);
  const inp = useRef<HTMLInputElement>(null), boxes = useRef<HTMLDivElement>(null);
  const cur = Math.min(val.length, count - 1);
  const span = useSpan(boxes, ".p-otp__box", cur, "x", [count, split]);
  const [a, b] = useEdges(focus && !ok ? span : null, 640, 260, stretch);
  const rw = useTransform([a, b], ([x, y]: number[]) => y - x);
  const change = (s: string) => {
    const d = s.replace(/\D/g, "").slice(0, count); setVal(d); setOk(false);
    if (d.length === count) { if (d === good) setOk(true); else { setShake((x) => x + 1); setTimeout(() => setVal(""), 520); } }
  };
  return (
    <div className={`p-otp ${v} ${ok ? "ok" : ""}`}>
      <label className="p-otp__label" htmlFor={`${v}-otp`}>{label}</label>
      <motion.div className="p-otp__field" key={shake} animate={shake ? { x: [0, -10, 9, -7, 5, -3, 0] } : {}} transition={{ duration: 0.45 / k }} onClick={() => inp.current?.focus()}>
        <input id={`${v}-otp`} ref={inp} inputMode="numeric" autoComplete="one-time-code" value={val} maxLength={count} onChange={(e) => change(e.target.value)} onFocus={() => setFocus(true)} onBlur={() => setFocus(false)} />
        <div className="p-otp__boxes" ref={boxes}>
          {span && <motion.span className="p-otp__ring" style={{ x: a, width: rw }} animate={{ opacity: focus && !ok ? 1 : 0 }} transition={{ duration: 0.22 / k }} aria-hidden="true" />}
          {Array.from({ length: count }, (_, i) => (
            <span key={i} className={`p-otp__box ${val[i] ? "on" : ""} ${split && i === Math.floor(count / 2) - 1 ? "gap" : ""}`}>
              <AnimatePresence>{val[i] && (<motion.b initial={{ y: 12, opacity: 0, scale: 0.7, filter: "blur(4px)" }} animate={{ y: 0, opacity: 1, scale: ok ? [1, 1.15, 1] : 1, filter: "blur(0px)" }} exit={{ opacity: 0, scale: 0.6 }} transition={fast({ type: "spring" as const, stiffness: 520, damping: 30, delay: ok ? i * 0.04 : 0 }, k)}>{val[i]}</motion.b>)}</AnimatePresence>
            </span>
          ))}
        </div>
      </motion.div>
      <p className="p-otp__note">{ok ? "Code accepted." : note}</p>
    </div>
  );
}
export function OtpPage() { return <Pair>{(v) => <Otp v={v} />}</Pair>; }

/* ================= Merging chips ================= */
export function Chips({ v, label: labelProp, options }: { v: Variant; label?: string; options?: string }) {
  const optLabel = useOpt("Label above the chips", "Sizes in stock"), optList = useOpt("Options", "Small, Medium, Large, Extra large");
  const label = labelProp ?? optLabel;
  const opts = (options ?? optList).split(",").map((s) => s.trim()).filter(Boolean);
  const join = useFlag("Chosen neighbours join"), speed = useOpt("Filling speed", 12), swell = useOpt("Swell towards the cursor", 3), sheen = useOpt("Sheen that follows the cursor", 0.35);
  const k = useSpeed();
  const [on, setOn] = useState<boolean[]>(() => opts.map((_, i) => i === 1 || i === 2));
  const gid = gooId(useId());
  const row = useRef<HTMLDivElement>(null);
  const [rects, setRects] = useState<[number, number][]>([]);
  useLayoutEffect(() => {
    let raf = 0; const t0 = performance.now();
    const m = () => { const els = row.current?.querySelectorAll<HTMLElement>(".p-chip"); if (els) setRects([...els].map((e) => [e.offsetLeft, e.offsetWidth])); if (performance.now() - t0 < 500) raf = requestAnimationFrame(m); };
    m(); return () => cancelAnimationFrame(raf);
  }, [on, opts.length]);
  const sp = fast({ type: "spring" as const, stiffness: 200 + speed * 22, damping: 26 }, k);
  return (
    <fieldset className={`p-chips ${v}`} {...lit(sheen)}>
      <legend>{label}</legend>
      <div className="p-chips__row" ref={row}>
        <Goo id={gid} blur={join ? 5 : 0.01} />
        <div className="p-chips__shapes" style={{ filter: join ? `url(#${gid})` : undefined }} aria-hidden="true">
          {rects.map(([x, w], i) => (
            <motion.span key={i} className={`p-chips__blob ${on[i] ? "on" : ""}`} initial={false} animate={{ x, width: w, scale: on[i] ? 1 : 0.6, opacity: on[i] ? 1 : 0 }} transition={sp} />
          ))}
          {join && rects.map(([x, w], i) => (on[i] && on[i + 1] && rects[i + 1] ? <motion.span key={`b${i}`} className="p-chips__bridge" initial={{ opacity: 0, scaleX: 0 }} animate={{ opacity: 1, scaleX: 1 }} transition={sp} style={{ left: x + w - 10, width: rects[i + 1][0] - (x + w) + 20 }} /> : null))}
        </div>
        {opts.map((o, i) => (
          <label key={o + i} className={`p-chip ${on[i] ? "on" : ""}`} {...lean(swell)}>
            <input type="checkbox" checked={!!on[i]} onChange={() => setOn((s) => opts.map((_, kk) => (kk === i ? !s[kk] : !!s[kk])))} />
            <motion.span className="p-chip__tick" initial={false} animate={{ width: on[i] ? 14 : 0, marginRight: on[i] ? 6 : 0, opacity: on[i] ? 1 : 0 }} transition={sp}><svg viewBox="0 0 16 16" aria-hidden="true"><path d={TICK} /></svg></motion.span>
            {o}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
export function MergingChipsPage() { return <Pair>{(v) => <Chips v={v} />}</Pair>; }

/* ================= Tooltip ================= */
const TIP_ICONS: Record<string, React.ReactNode> = {
  bold: <path d="M5 3.5h4a2.5 2.5 0 0 1 0 5H5zM5 8.5h4.6a2.6 2.6 0 0 1 0 5.2H5z" />,
  italic: <path d="M10.5 3H7M9 13H5.5M8.8 3 7.2 13" />,
  link: <path d="M7 9a2.5 2.5 0 0 0 3.5 0l2-2A2.5 2.5 0 0 0 9 3.5l-.7.7M9 7a2.5 2.5 0 0 0-3.5 0l-2 2A2.5 2.5 0 0 0 7 12.5l.7-.7" />,
  list: <path d="M6.5 4.5h6.5M6.5 8h6.5M6.5 11.5h6.5M3.2 4.5h.01M3.2 8h.01M3.2 11.5h.01" />,
  image: <><rect x="2.5" y="3.5" width="11" height="9" rx="2" /><path d="m3.5 11.5 3-3 2.5 2.5 1.5-1.5 2 2" /><circle cx="10.5" cy="6.5" r="1" /></>,
  more: <path d="M8 3.5v9M3.5 8h9" />,
};
const tipIcon = (name: string) => { const n = name.toLowerCase(); return TIP_ICONS[Object.keys(TIP_ICONS).find((k) => n.includes(k)) ?? "more"]; };
export function Toolbar({ v }: { v: Variant }) {
  const items = lines(useOpt("Buttons, one per line. Add a shortcut after |", "Bold|⌘B\nItalic|⌘I\nAdd a link|⌘K\nBulleted list\nInsert an image\nMore options"));
  const wait = useOpt("Wait before it shows", 450), glide = useFlag("Glide between buttons"), gap = useOpt("Gap to the button", 8);
  const k = useSpeed();
  const [tip, setTip] = useState<number | null>(null);
  const [instant, setInstant] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const bar = useRef<HTMLDivElement>(null);
  const span = useSpan(bar, "button", tip ?? 0, "x", [items.length]);
  const enter = (i: number) => { clearTimeout(timer.current); if (tip !== null && glide) { setTip(i); return; } timer.current = setTimeout(() => setTip(i), wait); };
  const x = useMotionValue(0);
  useEffect(() => { if (!span) return; const c = (span[0] + span[1]) / 2; if (instant || !glide) x.set(c); else animate(x, c, fast({ type: "spring" as const, stiffness: 520, damping: 36 }, k)); setInstant(false); }, [span?.[0]]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className={`p-tips ${v}`} ref={bar} onPointerLeave={() => { clearTimeout(timer.current); setTip(null); setInstant(true); }} role="toolbar" aria-label="Formatting">
      {items.map(([n], i) => (
        <span key={n + i} style={{ display: "contents" }}>
          {i === 3 && <span className="p-tips__sep" aria-hidden="true" />}
          <button type="button" aria-label={n} onPointerEnter={() => enter(i)} onFocus={() => { setInstant(true); setTip(i); }} onBlur={() => setTip(null)}><svg viewBox="0 0 16 16" aria-hidden="true">{tipIcon(n)}</svg></button>
        </span>
      ))}
      <AnimatePresence>
        {tip !== null && items[tip] && (
          <motion.span role="tooltip" className="p-tip" style={{ x, bottom: `calc(100% + ${gap}px)` }} initial={{ opacity: 0, scale: 0.6, y: 6 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.8, y: 3 }} transition={fast({ type: "spring" as const, stiffness: 560, damping: 32 }, k)}>
            <motion.span layout className="p-tip__in">{items[tip][0]}{items[tip][1] && <kbd>{items[tip][1]}</kbd>}</motion.span>
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  );
}
export function TooltipPage() { return <Pair>{(v) => <Toolbar v={v} />}</Pair>; }

/* ================= Popover ================= */
export function Pop({ v }: { v: Variant }) {
  const btn = useOpt("Button", "Share"), title = useOpt("Title", "Share this page"), words = useOpt("Words", "Anyone with the link can view it."), link = useOpt("Link", "debugged.ui/c/popover");
  const liquid = useOpt("How liquid the opening is", 0.6), gap = useOpt("Gap to the button", 12);
  const k = useSpeed();
  const [open, setOpen] = useState<null | "share" | "more">(null);
  const [copied, setCopied] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return; const off = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(null); }; const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    addEventListener("pointerdown", off); addEventListener("keydown", esc); return () => { removeEventListener("pointerdown", off); removeEventListener("keydown", esc); };
  }, [open]);
  const sp = fast({ type: "spring" as const, stiffness: 460, damping: 36 - liquid * 16 }, k);
  return (
    <div className={`p-pop ${v}`} ref={ref}>
      <button type="button" className="p-pop__btn" aria-expanded={open === "share"} onClick={() => setOpen(open === "share" ? null : "share")}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V4m0 0L8 8m4-4 4 4M6 12v6.5A1.5 1.5 0 0 0 7.5 20h9a1.5 1.5 0 0 0 1.5-1.5V12" /></svg>{btn}
      </button>
      <button type="button" className="p-pop__btn icon" aria-label="More actions" aria-expanded={open === "more"} onClick={() => setOpen(open === "more" ? null : "more")}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="12" r="1.4" /><circle cx="12" cy="12" r="1.4" /><circle cx="18" cy="12" r="1.4" /></svg>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div key={open} className={`p-pop__panel ${open}`} role="dialog" aria-label={open === "share" ? title : "More actions"} style={{ top: `calc(100% + ${gap}px)`, originY: 0, originX: open === "more" ? 0.85 : 0.2 }}
            initial={{ opacity: 0, scaleY: 0.25, scaleX: 0.55, y: -12, borderRadius: 30 }} animate={{ opacity: 1, scaleY: 1, scaleX: 1, y: 0, borderRadius: 20 }} exit={{ opacity: 0, scaleY: 0.4, scaleX: 0.7, y: -8 }} transition={sp}>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.08 / k, duration: 0.2 / k }}>
              {open === "share" ? (<><b>{title}</b><p>{words}</p><div className="p-pop__link"><span>{link}</span><button type="button" onClick={() => { setCopied(true); setTimeout(() => setCopied(false), 1400); }}>{copied ? "Copied" : "Copy"}</button></div></>)
                : (<><button type="button" className="p-pop__item">Rename</button><button type="button" className="p-pop__item">Duplicate</button><button type="button" className="p-pop__item danger">Delete</button></>)}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
export function PopoverPage() { return <Pair>{(v) => <Pop v={v} />}</Pair>; }
