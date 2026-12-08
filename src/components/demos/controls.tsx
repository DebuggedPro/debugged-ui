"use client";
import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Pair, SPRING, SOFT, type DemoProps, type Variant } from "./shared";

/* ---------------- Action Button ---------------- */
type ABState = "idle" | "saving" | "saved" | "fail";
const AB_LABEL: Record<ABState, string> = { idle: "Save changes", saving: "Saving", saved: "Saved", fail: "Try again" };
function SaveButton({ v, onReq }: { v: Variant; onReq?: () => void }) {
  const [s, setS] = useState<ABState>("idle");
  const [p, setP] = useState(0);
  const busy = useRef(false);
  const click = () => {
    if (busy.current) return; busy.current = true; onReq?.();
    setS("saving"); setP(0);
    const t0 = performance.now();
    const tick = () => { const k = Math.min(1, (performance.now() - t0) / 1400); setP(k); if (k < 1) requestAnimationFrame(tick); else { setS("saved"); setTimeout(() => { setS("idle"); setP(0); busy.current = false; }, 1600); } };
    setTimeout(() => requestAnimationFrame(tick), 150);
  };
  const label = AB_LABEL[s];
  return (
    <button type="button" className={`d-btn d-ab ${v}`} data-state={s} onClick={click} style={{ "--p": p } as React.CSSProperties}>
      <span className="d-ab__fill" aria-hidden="true" />
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span key={label} className="d-ab__label" aria-live="polite">
          {s === "saved" && (<svg className="d-ab__tick" viewBox="0 0 16 16" aria-hidden="true"><motion.path d="M3.5 8.5 6.5 11.5 12.5 4.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.35 }} /></svg>)}
          <span className="d-ab__chars">{[...label].map((ch, i) => (
            <motion.span key={i} initial={{ y: "0.9em", opacity: 0, filter: "blur(3px)" }} animate={{ y: 0, opacity: 1, filter: "blur(0px)" }} exit={{ y: "-0.9em", opacity: 0, filter: "blur(3px)" }}
              transition={{ ...SPRING, delay: i * 0.018 }} style={{ display: "inline-block", whiteSpace: "pre" }}>{ch}</motion.span>
          ))}</span>
        </motion.span>
      </AnimatePresence>
    </button>
  );
}
export function ActionButton({ mode }: DemoProps) {
  const [n, setN] = useState(0);
  if (mode === "card") return (<div className="d-stack"><SaveButton v="filled" /><SaveButton v="bordered" /></div>);
  return (<div><Pair>{(v) => <SaveButton v={v} onReq={() => setN((x) => x + 1)} />}</Pair><p className="upk-status" aria-live="polite">Clicks {n} · Requests sent {n}</p></div>);
}

/* ---------------- Segmented Control ---------------- */
export function Seg({ v, opts, initial = 0, size = "md" }: { v: Variant; opts: string[]; initial?: number; size?: string }) {
  const [i, setI] = useState(initial);
  const id = useId();
  return (
    <div className={`d-seg ${v} ${size}`} role="radiogroup" onKeyDown={(e) => { if (e.key === "ArrowRight") setI((x) => Math.min(opts.length - 1, x + 1)); if (e.key === "ArrowLeft") setI((x) => Math.max(0, x - 1)); }}>
      {opts.map((o, k) => (
        <button key={o} type="button" role="radio" aria-checked={i === k} tabIndex={i === k ? 0 : -1} onClick={() => setI(k)}>
          {i === k && <motion.span layoutId={id} className="d-seg__mark" transition={SPRING} style={{ borderRadius: 999 }} />}
          <span className="d-seg__t">{o}</span>
        </button>
      ))}
    </div>
  );
}
export function Segmented({ mode }: DemoProps) {
  if (mode === "card") return (<div className="d-stack"><Seg v="filled" opts={["Day", "Week", "Month"]} /><Seg v="bordered" opts={["Day", "Week", "Month"]} initial={1} /></div>);
  return <Pair>{(v) => <Seg v={v} opts={["List", "Board", "Calendar"]} initial={1} />}</Pair>;
}

/* ---------------- Switch ---------------- */
export function Sw({ v, label, on: init = false, block = false }: { v: Variant; label: string; on?: boolean; block?: boolean }) {
  const [on, setOn] = useState(init);
  const [press, setPress] = useState(false);
  return (
    <label className={`d-sw ${v} ${block ? "block" : ""}`}>
      <span className="d-sw__label">{label}</span>
      <input type="checkbox" role="switch" checked={on} onChange={() => setOn(!on)} onPointerDown={() => setPress(true)} onPointerUp={() => setPress(false)} onPointerLeave={() => setPress(false)} />
      <span className="d-sw__track" data-on={on}>
        <motion.span className="d-sw__thumb" animate={{ x: on ? 20 : 0, width: press ? 30 : 24 }} transition={{ type: "spring", stiffness: 600, damping: 30 }} style={{ originX: on ? 1 : 0 }} />
      </span>
    </label>
  );
}
export function Switch({ mode }: DemoProps) {
  if (mode === "card") return (<div className="d-list">{[["Product updates", true], ["Weekly summary", false], ["Partner offers", false]].map(([l, o], i) => (<Sw key={i} v={i === 1 ? "bordered" : "filled"} label={l as string} on={o as boolean} block />))}</div>);
  return <Pair>{(v) => (<div className="d-list wide">{[["Email me product updates", true], ["Weekly summary", false], ["Offers from partners", false]].map(([l, o]) => (<Sw key={l as string} v={v} label={l as string} on={o as boolean} block />))}</div>)}</Pair>;
}

/* ---------------- Hold to confirm ---------------- */
function Hold({ v, label, done: doneLabel = "Deleted" }: { v: Variant; label: string; done?: string }) {
  const [p, setP] = useState(0);
  const [state, setState] = useState<"idle" | "hold" | "done">("idle");
  const raf = useRef(0);
  const start = () => { if (state === "done") return; setState("hold"); const t0 = performance.now() - p * 1200;
    const step = () => { const k = Math.min(1, (performance.now() - t0) / 1200); setP(k); if (k >= 1) { setState("done"); setTimeout(() => { setState("idle"); setP(0); }, 1400); return; } raf.current = requestAnimationFrame(step); };
    raf.current = requestAnimationFrame(step); };
  const stop = () => { cancelAnimationFrame(raf.current); if (state !== "hold") return; setState("idle"); const from = p, t0 = performance.now();
    const back = () => { const k = Math.min(1, (performance.now() - t0) / 300); setP(from * (1 - k) * (1 - k)); if (k < 1) raf.current = requestAnimationFrame(back); }; raf.current = requestAnimationFrame(back); };
  const text = state === "done" ? doneLabel : state === "hold" ? "Keep holding" : label;
  return (
    <button type="button" className={`d-btn d-hold ${v} ${state}`} style={{ "--p": p } as React.CSSProperties} onPointerDown={start} onPointerUp={stop} onPointerLeave={stop}
      onKeyDown={(e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); start(); } }} onKeyUp={stop}>
      <span className="d-hold__fill" aria-hidden="true" />
      <span className="d-hold__t">{text}</span>
      <span className="d-hold__t on" aria-hidden="true">{text}</span>
    </button>
  );
}
export function HoldConfirm({ mode }: DemoProps) {
  if (mode === "card") return (<div className="d-stack"><Hold v="filled" label="Hold to delete" /><Hold v="bordered" label="Hold to cancel plan" done="Cancelled" /></div>);
  return <Pair>{(v) => <Hold v={v} label="Hold to delete" />}</Pair>;
}

/* ---------------- Quantity stepper ---------------- */
export function Qty({ v, start = 0 }: { v: Variant; start?: number }) {
  const [n, setN] = useState(start);
  const [dir, setDir] = useState(1);
  const hold = useRef<ReturnType<typeof setInterval>>(undefined);
  const set = (d: number) => { setDir(d); setN((x) => Math.max(0, Math.min(99, x + d))); };
  const press = (d: number) => { set(d); let t = 380; const go = () => { set(d); t = Math.max(60, t * 0.8); hold.current = setTimeout(go, t); }; hold.current = setTimeout(go, t); };
  const release = () => clearTimeout(hold.current);
  return (
    <div className={`d-qty ${v}`}>
      <AnimatePresence initial={false} mode="popLayout">
        {n === 0 ? (
          <motion.button key="add" type="button" className={`d-btn ${v}`} layout initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} transition={SPRING} onClick={() => set(1)}>Add to bag</motion.button>
        ) : (
          <motion.div key="step" className="d-qty__row" layout initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} transition={SPRING}>
            <button type="button" className="d-qty__b" aria-label="Less" onPointerDown={() => press(-1)} onPointerUp={release} onPointerLeave={release}>−</button>
            <span className="d-qty__n"><AnimatePresence mode="popLayout" initial={false}><motion.span key={n} initial={{ y: dir * 18, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -dir * 18, opacity: 0 }} transition={SPRING}>{n}</motion.span></AnimatePresence></span>
            <button type="button" className="d-qty__b" aria-label="More" onPointerDown={() => press(1)} onPointerUp={release} onPointerLeave={release}>+</button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
export function Quantity({ mode }: DemoProps) {
  if (mode === "card") return (<div className="d-stack"><Qty v="filled" start={1} /><button type="button" className="d-btn bordered wide">Add to bag</button></div>);
  return <Pair>{(v) => <Qty v={v} />}</Pair>;
}

/* ---------------- Tabs ---------------- */
function TabsUI({ v, tabs, panel = false }: { v: Variant; tabs: string[]; panel?: boolean }) {
  const [i, setI] = useState(0);
  const [hover, setHover] = useState<number | null>(null);
  const id = useId();
  const lean = hover === null ? 0 : Math.sign(hover - i) * 4;
  return (
    <div className={`d-tabs ${v}`}>
      <div className="d-tabs__list" role="tablist" onPointerLeave={() => setHover(null)}>
        {tabs.map((t, k) => (
          <button key={t} role="tab" aria-selected={i === k} type="button" onClick={() => setI(k)} onPointerEnter={() => setHover(k)}>
            {i === k && <motion.span layoutId={id} className="d-tabs__mark" animate={{ x: lean }} transition={SPRING} />}
            <span>{t}</span>
          </button>
        ))}
      </div>
      {panel && (
        <AnimatePresence mode="wait"><motion.div key={i} className="d-tabs__panel" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.2 }}>
          <h4>{["Where things stand", "Recent activity", "Shared files", "People on this project"][i]}</h4>
          <p>{["Design is signed off and the build is two weeks in. Launch is planned for the first week of March.", "Maya left three comments on the checkout flow and approved the new icons.", "Brief.pdf, Wireframes.fig and Launch plan.docx, updated yesterday.", "Six people: two designers, three engineers and a product lead."][i]}</p>
        </motion.div></AnimatePresence>
      )}
    </div>
  );
}
export function Tabs({ mode }: DemoProps) {
  if (mode === "card") return (<div className="d-stack"><TabsUI v="filled" tabs={["Overview", "Activity", "Files"]} /><TabsUI v="bordered" tabs={["Overview", "Activity", "Files"]} /></div>);
  return <Pair>{(v) => <TabsUI v={v} tabs={["Overview", "Activity", "Files", "Members"]} panel />}</Pair>;
}

/* ---------------- Accordion ---------------- */
const QA: [string, string][] = [["How long is delivery?", "3 to 5 working days, with tracking."], ["Can I return it?", "Yes, within 30 days. Returns are free."], ["Do you ship abroad?", "To 40 countries. Duties are shown at checkout."]];
const QA_PAGE: [string, string][] = [["How long does delivery take?", "Most orders arrive in 3 to 5 working days. You get a tracking link as soon as it ships."], ["Can I return an order?", "Yes. Send it back within 30 days for a full refund."], ["Do you ship abroad?", "We ship to 40 countries. Duties are shown at checkout."]];
function Acc({ v, items }: { v: Variant; items: [string, string][] }) {
  const [open, setOpen] = useState<number | null>(0);
  const id = useId();
  return (
    <div className={`d-acc ${v}`}>
      {items.map(([q, a], i) => (
        <div key={q} className={`d-acc__item ${open === i ? "open" : ""}`}>
          {open === i && <motion.span layoutId={id} className="d-acc__hl" transition={SOFT} />}
          <button type="button" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}>
            <span>{q}</span><i className="d-acc__icon" aria-hidden="true" />
          </button>
          <AnimatePresence initial={false}>
            {open === i && (<motion.div className="d-acc__a" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={SOFT}><p>{a}</p></motion.div>)}
          </AnimatePresence>
        </div>
      ))}
    </div>
  );
}
export function Accordion({ mode }: DemoProps) {
  if (mode === "card") return <Acc v="filled" items={QA} />;
  return <Pair>{(v) => <Acc v={v} items={QA_PAGE} />}</Pair>;
}

/* ---------------- Range slider ---------------- */
function Rng({ v, label, min, max, val, fmt }: { v: Variant; label: string; min: number; max: number; val: number; fmt: (n: number) => string }) {
  const [n, setN] = useState(val);
  const [drag, setDrag] = useState(false);
  const p = (n - min) / (max - min);
  return (
    <label className={`d-rng ${v} ${drag ? "drag" : ""}`} style={{ "--p": p } as React.CSSProperties}>
      <span className="d-rng__head"><span>{label}</span><output>{fmt(n)}</output></span>
      <span className="d-rng__track"><span className="d-rng__fill" /><motion.span className="d-rng__thumb" animate={{ scale: drag ? 1.25 : 1 }} transition={SPRING} />
        <AnimatePresence>{drag && (<motion.span className="d-rng__bubble" initial={{ opacity: 0, y: 6, scale: 0.8 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 6, scale: 0.8 }} transition={SPRING}>{fmt(n)}</motion.span>)}</AnimatePresence>
      </span>
      <input type="range" min={min} max={max} value={n} onChange={(e) => setN(+e.target.value)} onPointerDown={() => setDrag(true)} onPointerUp={() => setDrag(false)} onBlur={() => setDrag(false)} />
    </label>
  );
}
export function RangeSlider({ mode }: DemoProps) {
  if (mode === "card") return (<div className="d-stack left"><Rng v="filled" label="Budget" min={0} max={500} val={200} fmt={(n) => "$" + n} /><Rng v="bordered" label="Team size" min={1} max={50} val={12} fmt={String} /></div>);
  return <Pair>{(v) => <Rng v={v} label="Monthly budget" min={0} max={500} val={200} fmt={(n) => "$" + n} />}</Pair>;
}

/* ---------------- Checkbox and radio ---------------- */
function Checks({ v, page }: { v: Variant; page?: boolean }) {
  const [c, setC] = useState([true, true, false]);
  const [r, setR] = useState(0);
  const id = useId();
  const painting = useRef<boolean | null>(null);
  useEffect(() => { const up = () => { painting.current = null; }; addEventListener("pointerup", up); return () => removeEventListener("pointerup", up); }, []);
  const checks = ["Cheese", "Olives", "Basil"];
  const radios = page ? ["Standard", "Express", "Pick up"] : ["Small", "Medium", "Large"];
  return (
    <div className={`d-check ${v} ${page ? "page" : ""}`}>
      <div className="d-check__col">
        {checks.map((l, i) => (
          <label key={l} className="d-cb" onPointerDown={(e) => { e.preventDefault(); const to = !c[i]; painting.current = to; setC((s) => s.map((x, k) => (k === i ? to : x))); }}
            onPointerEnter={() => { if (painting.current !== null) setC((s) => s.map((x, k) => (k === i ? painting.current! : x))); }}>
            <input type="checkbox" checked={c[i]} readOnly tabIndex={0} onKeyDown={(e) => { if (e.key === " ") { e.preventDefault(); setC((s) => s.map((x, k) => (k === i ? !x : x))); } }} />
            <span className="d-cb__box"><svg viewBox="0 0 16 16"><motion.path d="M3.5 8.5 6.5 11.5 12.5 4.5" initial={false} animate={{ pathLength: c[i] ? 1 : 0 }} transition={{ duration: 0.22 }} /></svg></span>{l}
          </label>
        ))}
      </div>
      <div className="d-check__col" role="radiogroup">
        {radios.map((l, i) => (
          <label key={l} className="d-rb" onClick={() => setR(i)}>
            <input type="radio" name={id} checked={r === i} onChange={() => setR(i)} />
            <span className="d-rb__ring">{r === i && <motion.span layoutId={id} className="d-rb__dot" transition={SPRING} />}</span>{l}
          </label>
        ))}
      </div>
    </div>
  );
}
function ChecksPage({ v }: { v: Variant }) {
  const items = ["Extra cheese", "Mushrooms", "Olives", "Jalapeños"];
  const [c, setC] = useState([false, true, false, false]);
  const [r, setR] = useState(0);
  const id = useId();
  const all = c.every(Boolean), some = c.some(Boolean);
  const opts: [string, string][] = [["Standard", "3 to 5 days"], ["Express", "Tomorrow"], ["Pick up in store", "Today"]];
  return (
    <div className={`d-check page ${v}`}>
      <div className="d-check__col">
        <label className="d-cb"><input type="checkbox" checked={all} onChange={() => setC(c.map(() => !all))} /><span className={`d-cb__box ${some && !all ? "mixed" : ""}`}><svg viewBox="0 0 16 16"><motion.path d="M3.5 8.5 6.5 11.5 12.5 4.5" initial={false} animate={{ pathLength: all ? 1 : 0 }} /></svg></span>All toppings</label>
        {items.map((l, i) => (<label key={l} className="d-cb"><input type="checkbox" checked={c[i]} onChange={() => setC(c.map((x, k) => (k === i ? !x : x)))} /><span className="d-cb__box"><svg viewBox="0 0 16 16"><motion.path d="M3.5 8.5 6.5 11.5 12.5 4.5" initial={false} animate={{ pathLength: c[i] ? 1 : 0 }} transition={{ duration: 0.22 }} /></svg></span>{l}</label>))}
      </div>
      <div className="d-check__col" role="radiogroup" aria-label="Delivery">
        <span className="d-check__legend">Delivery</span>
        {opts.map(([l, h], i) => (<label key={l} className="d-rb"><input type="radio" name={id} checked={r === i} onChange={() => setR(i)} /><span className="d-rb__ring">{r === i && <motion.span layoutId={id} className="d-rb__dot" transition={SPRING} />}</span><span>{l}<small>{h}</small></span></label>))}
      </div>
    </div>
  );
}
export function CheckboxRadio({ mode }: DemoProps) {
  if (mode === "card") return <Checks v="filled" />;
  return <Pair>{(v) => <ChecksPage v={v} />}</Pair>;
}

/* ---------------- Dropdown select ---------------- */
export function Select({ v, opts, label, initial = 0, forceOpen = false }: { v: Variant; opts: string[]; label?: string; initial?: number; forceOpen?: boolean }) {
  const [open, setOpen] = useState(forceOpen);
  const [i, setI] = useState(initial);
  const [hi, setHi] = useState(initial);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { if (!open || forceOpen) return; const off = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); }; addEventListener("pointerdown", off); return () => removeEventListener("pointerdown", off); }, [open, forceOpen]);
  const id = useId();
  return (
    <div className={`d-sel ${v} ${forceOpen ? "static" : ""}`} ref={ref}>
      {label && <span className="d-sel__label">{label}</span>}
      {!forceOpen && (
        <button type="button" className="d-sel__field" aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen(!open)}
          onKeyDown={(e) => { if (e.key === "ArrowDown") { e.preventDefault(); setOpen(true); setHi((h) => Math.min(opts.length - 1, h + 1)); } if (e.key === "ArrowUp") { e.preventDefault(); setHi((h) => Math.max(0, h - 1)); } if (e.key === "Enter" && open) { e.preventDefault(); setI(hi); setOpen(false); } if (e.key === "Escape") setOpen(false); }}>
          <span>{opts[i]}</span><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4" /></svg>
        </button>
      )}
      <AnimatePresence>
        {open && (
          <motion.ul role="listbox" className="d-sel__list" initial={forceOpen ? false : { opacity: 0, scaleY: 0.6, y: -6 }} animate={{ opacity: 1, scaleY: 1, y: 0 }} exit={{ opacity: 0, scaleY: 0.7, y: -4 }} transition={SPRING} onPointerLeave={() => setHi(i)}>
            {opts.map((o, k) => (
              <li key={o} role="option" aria-selected={i === k} onPointerEnter={() => setHi(k)} onClick={() => { setI(k); if (!forceOpen) setOpen(false); }}>
                {hi === k && <motion.span layoutId={id} className="d-sel__hl" transition={SPRING} />}
                <span>{o}</span>{i === k && <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5 6.5 11.5 12.5 4.5" /></svg>}
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
export function DropdownSelect({ mode }: DemoProps) {
  if (mode === "card") return <Select v="filled" opts={["Day", "Week", "Month"]} forceOpen />;
  return <Pair>{(v) => <Select v={v} label="Country" opts={["India", "Japan", "Germany", "Brazil", "Canada"]} initial={v === "filled" ? 0 : 1} />}</Pair>;
}

/* ---------------- OTP ---------------- */
export function Otp({ v, auto }: { v: Variant; auto?: boolean }) {
  const [val, setVal] = useState(auto ? "" : "");
  const [shake, setShake] = useState(0);
  const [ok, setOk] = useState(false);
  const inp = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (!auto) return; let i = 0; const code = "418";
    const t = setInterval(() => { i = (i + 1) % 8; setVal(code.slice(0, Math.min(3, i))); }, 700);
    return () => clearInterval(t);
  }, [auto]);
  const change = (s: string) => { const d = s.replace(/\D/g, "").slice(0, 6); setVal(d); setOk(false);
    if (d.length === 6) { if (d === "123456") setOk(true); else { setShake((x) => x + 1); setTimeout(() => setVal(""), 450); } } };
  return (
    <motion.div className={`d-otp ${v} ${ok ? "ok" : ""}`} key={shake} animate={shake ? { x: [0, -8, 8, -6, 6, -3, 0] } : {}} transition={{ duration: 0.4 }} onClick={() => inp.current?.focus()}>
      <input ref={inp} inputMode="numeric" autoComplete="one-time-code" aria-label="Code" value={val} onChange={(e) => change(e.target.value)} maxLength={6} readOnly={auto} />
      {Array.from({ length: 6 }, (_, i) => (
        <span key={i} className={`d-otp__box ${i === val.length ? "cur" : ""} ${val[i] ? "on" : ""}`}>
          <AnimatePresence>{val[i] && (<motion.b initial={{ y: 10, opacity: 0, scale: 0.6 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.6 }} transition={SPRING}>{val[i]}</motion.b>)}</AnimatePresence>
        </span>
      ))}
    </motion.div>
  );
}
export function OtpInput({ mode }: DemoProps) {
  if (mode === "card") return <Otp v="filled" auto />;
  return <Pair>{(v) => (<div className="d-otp-wrap"><span>Enter the code we sent to your phone</span><Otp v={v} /><small>Try 123456, any other code shakes.</small></div>)}</Pair>;
}

/* ---------------- Merging chips ---------------- */
export function Chips({ v, opts, init, label }: { v: Variant; opts: string[]; init: boolean[]; label?: string }) {
  const [on, setOn] = useState(init);
  return (
    <div className={`d-chips ${v}`}>
      {label && <span className="d-chips__label">{label}</span>}
      <div className="d-chips__row">
        {opts.map((o, i) => {
          const L = on[i] && on[i - 1], R = on[i] && on[i + 1];
          return (
            <motion.button key={o} type="button" layout aria-pressed={on[i]} className={`d-chip ${on[i] ? "on" : ""} ${L ? "jl" : ""} ${R ? "jr" : ""}`}
              transition={SPRING} onClick={() => setOn((s) => s.map((x, k) => (k === i ? !x : x)))}>
              <AnimatePresence initial={false}>{on[i] && (<motion.svg viewBox="0 0 16 16" initial={{ width: 0, opacity: 0 }} animate={{ width: 12, opacity: 1 }} exit={{ width: 0, opacity: 0 }} transition={SPRING}><path d="M3.5 8.5 6.5 11.5 12.5 4.5" /></motion.svg>)}</AnimatePresence>
              {o}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
export function MergingChips({ mode }: DemoProps) {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri"];
  if (mode === "card") return (<div className="d-stack left"><Chips v="filled" opts={days} init={[false, true, true, false, false]} /><Chips v="bordered" opts={days} init={[false, false, false, true, false]} /></div>);
  return <Pair>{(v) => <Chips v={v} label="Sizes in stock" opts={["Small", "Medium", "Large", "Extra large"]} init={[false, true, true, false]} />}</Pair>;
}

/* ---------------- Tooltip ---------------- */
const TOOLS: [string, string, React.ReactNode][] = [
  ["Bold", "⌘B", <path key="b" d="M5 3.5h4a2.5 2.5 0 0 1 0 5H5zM5 8.5h4.6a2.6 2.6 0 0 1 0 5.2H5z" />],
  ["Italic", "⌘I", <path key="i" d="M10 3.5H7M9 12.5H6M8.6 3.5 7.4 12.5" />],
  ["Link", "⌘K", <path key="l" d="M7 9a2.5 2.5 0 0 0 3.5 0l2-2A2.5 2.5 0 0 0 9 3.5l-.7.7M9 7a2.5 2.5 0 0 0-3.5 0l-2 2A2.5 2.5 0 0 0 7 12.5l.7-.7" />],
  ["List", "⌘L", <path key="li" d="M6 4.5h7M6 8h7M6 11.5h7M3 4.5h.01M3 8h.01M3 11.5h.01" />],
];
function Toolbar({ v, demo }: { v: Variant; demo?: boolean }) {
  const [tip, setTip] = useState<number | null>(demo ? 0 : null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const enter = (i: number) => { clearTimeout(timer.current); if (tip !== null) setTip(i); else timer.current = setTimeout(() => setTip(i), 450); };
  const id = useId();
  return (
    <div className={`d-tb ${v}`} onPointerLeave={() => { clearTimeout(timer.current); if (!demo) setTip(null); }}>
      {TOOLS.map(([n, k, icon], i) => (
        <span key={n} className="d-tb__w">
          {i === 3 && <i className="d-tb__sep" />}
          <button type="button" aria-label={n} onPointerEnter={() => enter(i)} onFocus={() => setTip(i)} onBlur={() => !demo && setTip(null)}>
            <svg viewBox="0 0 16 16" aria-hidden="true">{icon}</svg>
          </button>
          <AnimatePresence>{tip === i && (
            <motion.span role="tooltip" layoutId={id} className="d-tip" initial={{ opacity: 0, y: 4, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 2, scale: 0.95 }} transition={SPRING}>
              {n}<kbd>{k}</kbd>
            </motion.span>)}
          </AnimatePresence>
        </span>
      ))}
    </div>
  );
}
export function Tooltip({ mode }: DemoProps) {
  if (mode === "card") return <Toolbar v="filled" demo />;
  return <Pair>{(v) => <Toolbar v={v} />}</Pair>;
}

/* ---------------- Popover ---------------- */
function Pop({ v, staticOpen }: { v: Variant; staticOpen?: boolean }) {
  const [open, setOpen] = useState<null | "share" | "more">(staticOpen ? "share" : null);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open || staticOpen) return;
    const off = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(null); };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    addEventListener("pointerdown", off); addEventListener("keydown", esc);
    return () => { removeEventListener("pointerdown", off); removeEventListener("keydown", esc); };
  }, [open, staticOpen]);
  return (
    <div className={`d-pop ${v} ${staticOpen ? "mini" : ""}`} ref={ref}>
      <div className="d-pop__row">
        <button type="button" className={`d-btn sm ${v}`} aria-expanded={open === "share"} onClick={() => setOpen(open === "share" ? null : "share")}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V4m0 0L8 8m4-4 4 4M6 12v6.5A1.5 1.5 0 0 0 7.5 20h9a1.5 1.5 0 0 0 1.5-1.5V12" /></svg>Share
        </button>
        {!staticOpen && (<button type="button" className={`d-btn sm icon ${v}`} aria-label="More" aria-expanded={open === "more"} onClick={() => setOpen(open === "more" ? null : "more")}>···</button>)}
      </div>
      <AnimatePresence>
        {open && (
          <motion.div className="d-pop__panel" role="dialog" style={{ originY: 0, originX: open === "more" ? 0.8 : 0.3 }}
            initial={{ opacity: 0, scaleY: 0.2, scaleX: 0.5, y: -10, borderRadius: 30 }} animate={{ opacity: 1, scaleY: 1, scaleX: 1, y: 0, borderRadius: 14 }}
            exit={{ opacity: 0, scaleY: 0.3, scaleX: 0.6, y: -8 }} transition={{ type: "spring", stiffness: 420, damping: 26 }}>
            {open === "share" ? (<><b>Share this page</b><div className="d-pop__link"><span>debugged.ui/c/popover</span><button type="button">Copy</button></div></>) : (<><button type="button">Rename</button><button type="button">Duplicate</button><button type="button" className="danger">Delete</button></>)}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
export function Popover({ mode }: DemoProps) {
  if (mode === "card") return <Pop v="bordered" staticOpen />;
  return <Pair>{(v) => <Pop v={v} />}</Pair>;
}
