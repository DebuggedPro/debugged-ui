"use client";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, animate, useMotionValue } from "framer-motion";
import { Pair, SPRING, type DemoProps, type Variant } from "./shared";

/* ---------------- Dialog: the button grows into the dialog ---------------- */
function Dlg({ v, label, title, body, ok }: { v: Variant; label: string; title: string; body: string; ok: string }) {
  const [open, setOpen] = useState(false);
  useEffect(() => { if (!open) return; const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false); addEventListener("keydown", k); return () => removeEventListener("keydown", k); }, [open]);
  return (
    <div className={`d-dlg ${v}`}>
      <motion.button type="button" layout className={`d-btn sm ${v}`} onClick={() => setOpen(true)} style={{ visibility: open ? "hidden" : "visible" }} transition={SPRING}>{label}</motion.button>
      <AnimatePresence>
        {open && (
          <motion.div className="d-dlg__scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)}>
            <motion.div role="dialog" aria-modal="true" className={`d-dlg__panel ${v}`} onClick={(e) => e.stopPropagation()}
              initial={{ width: 96, height: 36, borderRadius: 18 }} animate={{ width: 280, height: 150, borderRadius: 20 }} exit={{ width: 96, height: 36, borderRadius: 18, opacity: 0 }}
              transition={{ type: "spring", stiffness: 360, damping: 28 }}>
              <motion.div className="d-dlg__in" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0, transition: { delay: 0.12 } }} exit={{ opacity: 0, transition: { duration: 0.08 } }}>
                <b>{title}</b><p>{body}</p>
                <div className="d-dlg__acts"><button type="button" className="d-btn sm bordered" onClick={() => setOpen(false)}>Not yet</button><button type="button" className="d-btn sm filled" onClick={() => setOpen(false)}>{ok}</button></div>
              </motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
export function Dialog({ mode }: DemoProps) {
  if (mode === "card") return <Dlg v="filled" label="Publish…" title="Publish your changes?" body="Everyone with the link will see them." ok="Publish" />;
  return <Pair>{(v) => (<div className="d-row"><Dlg v={v} label="Publish…" title="Publish your changes?" body="Everyone with the link will see them." ok="Publish" /><Dlg v={v} label="Delete project…" title="Delete this project?" body="It moves to Trash for 30 days." ok="Delete" /></div>)}</Pair>;
}

/* ---------------- Toast: stacked, swipe to dismiss ---------------- */
type T = { id: number; text: string; kind: "ok" | "load" | "err" };
function ToastStack({ toasts, dismiss }: { toasts: T[]; dismiss: (id: number) => void }) {
  return (
    <div className="d-toasts" aria-live="polite">
      <AnimatePresence initial={false}>
        {toasts.slice(-3).map((t, i, arr) => {
          const depth = arr.length - 1 - i;
          return (
            <motion.div key={t.id} className={`d-toast ${t.kind}`} layout drag="x" dragSnapToOrigin onDragEnd={(_, info) => Math.abs(info.offset.x) > 80 && dismiss(t.id)}
              initial={{ y: 40, opacity: 0, scale: 0.9 }} animate={{ y: -depth * 10, opacity: 1 - depth * 0.25, scale: 1 - depth * 0.05, zIndex: 10 - depth }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }} transition={SPRING}>
              <i className="d-toast__ic" aria-hidden="true" />{t.text}
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
export function Toast({ mode }: DemoProps) {
  const [toasts, setToasts] = useState<T[]>([]);
  const n = useRef(0);
  const push = (text: string, kind: T["kind"], ms = 2600) => { const id = ++n.current; setToasts((s) => [...s, { id, text, kind }]); setTimeout(() => setToasts((s) => s.filter((t) => t.id !== id)), ms); return id; };
  const dismiss = (id: number) => setToasts((s) => s.filter((t) => t.id !== id));
  const run = (k: number) => {
    if (k === 0) push("Changes saved", "ok");
    if (k === 1) push("Moved to Trash · Undo", "ok");
    if (k === 2) { const id = push("Uploading 3 photos…", "load", 1500); setTimeout(() => { dismiss(id); push("3 photos uploaded", "ok"); }, 1500); }
    if (k === 3) { const id = push("Sending…", "load", 1200); setTimeout(() => { dismiss(id); push("Could not send. Try again", "err"); }, 1200); }
  };
  useEffect(() => { if (mode !== "card") return; let k = 0; const t = setInterval(() => run(k++ % 4), 2200); return () => clearInterval(t); }, [mode]); // eslint-disable-line react-hooks/exhaustive-deps
  const labels = ["Save", "Move to Trash", "Upload 3 photos", "Send (fails)"];
  if (mode === "card") return (<div className="d-toast-card"><ToastStack toasts={toasts} dismiss={dismiss} /></div>);
  return (<div className="d-toast-page"><Pair stack>{(v) => (<div className="d-row">{labels.map((l, i) => (<button key={l} type="button" className={`d-btn sm ${v}`} onClick={() => run(i)}>{l}</button>))}</div>)}</Pair><ToastStack toasts={toasts} dismiss={dismiss} /></div>);
}

/* ---------------- Command menu ---------------- */
const CMDS: { g: string; items: [string, string?][] }[] = [{ g: "Pages", items: [["Home"], ["Pricing"], ["Components"]] }, { g: "Actions", items: [["Copy link", "⌘C"], ["Dark mode", "⌘D"]] }];
const CMDS_PAGE: { g: string; items: [string, string?][] }[] = [{ g: "Pages", items: [["Home"], ["Pricing"], ["Components"], ["Changelog"]] }, { g: "Actions", items: [["Copy link", "⌘C"], ["Dark mode", "⌘D"], ["Sign out"]] }];
function Command({ v, typed }: { v: Variant; typed?: string }) {
  const [q, setQ] = useState(typed ?? "");
  const [hi, setHi] = useState(0);
  useEffect(() => {
    if (typed === undefined) return; const seq = ["", "p", "pr", "p", ""]; let i = 0;
    const t = setInterval(() => { i = (i + 1) % seq.length; setQ(seq[i]); setHi(0); }, 1400); return () => clearInterval(t);
  }, [typed]);
  const src = typed === undefined ? CMDS_PAGE : CMDS;
  const groups = useMemo(() => src.map((g) => ({ ...g, items: g.items.filter(([n]) => n.toLowerCase().includes(q.toLowerCase())) })).filter((g) => g.items.length), [q, src]);
  const flat = groups.flatMap((g) => g.items.map(([n]) => n));
  const id = "cmd" + useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <div className={`d-cmd ${v}`} onKeyDown={(e) => { if (e.key === "ArrowDown") { e.preventDefault(); setHi((h) => Math.min(flat.length - 1, h + 1)); } if (e.key === "ArrowUp") { e.preventDefault(); setHi((h) => Math.max(0, h - 1)); } if (e.key === "Escape") setQ(""); }}>
      <div className="d-cmd__field">
        <svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.5" /><path d="m10.5 10.5 3 3" /></svg>
        <input value={q} placeholder={typed === undefined ? "Search or jump to" : "Search"} onChange={(e) => { setQ(e.target.value); setHi(0); }} readOnly={typed !== undefined} aria-label="Search" />
        <kbd>Esc</kbd>
      </div>
      <div className="d-cmd__list" role="listbox">
        {groups.map((g) => (
          <div key={g.g}><span className="d-cmd__g">{g.g}</span>
            {g.items.map(([n, k]) => { const idx = flat.indexOf(n); return (
              <div key={n} role="option" aria-selected={hi === idx} className="d-cmd__item" onPointerEnter={() => setHi(idx)}>
                {hi === idx && <motion.span layoutId={id} className="d-cmd__hl" transition={SPRING} />}
                <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 2.5h5l2.5 2.5v8.5h-7.5z" /></svg><span>{n}</span>{k && <kbd>{k}</kbd>}
              </div>); })}
          </div>
        ))}
        {!groups.length && <p className="d-cmd__none">No results for “{q}”</p>}
      </div>
    </div>
  );
}
export function CommandMenu({ mode }: DemoProps) {
  if (mode === "card") return <Command v="filled" typed="" />;
  return <Pair>{(v) => <Command v={v} />}</Pair>;
}

/* ---------------- Smart field ---------------- */
export function Field({ v, label, hint, value: init = "", suggest }: { v: Variant; label: string; hint?: string; value?: string; suggest?: string[] }) {
  const [val, setVal] = useState(init);
  const [focus, setFocus] = useState(false);
  const sug = suggest && val.includes("@") ? suggest.filter((s) => s.startsWith(val.split("@")[1] ?? "") && !val.endsWith(s)).slice(0, 3) : [];
  return (
    <label className={`d-field ${v} ${focus ? "focus" : ""}`}>
      <span className="d-field__label">{label}</span>
      <span className="d-field__box">
        <input value={val} onChange={(e) => setVal(e.target.value)} onFocus={() => setFocus(true)} onBlur={() => setTimeout(() => setFocus(false), 120)} />
        {focus && sug.length > 0 && (<motion.span className="d-field__ghost" initial={{ opacity: 0 }} animate={{ opacity: 0.45 }}>{val}{sug[0].slice((val.split("@")[1] ?? "").length)}</motion.span>)}
      </span>
      <AnimatePresence>{focus && sug.length > 0 && (
        <motion.span className="d-field__sug" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={SPRING}>
          {sug.map((s) => (<button key={s} type="button" onMouseDown={(e) => { e.preventDefault(); setVal(val.split("@")[0] + "@" + s); }}>@{s}</button>))}
        </motion.span>)}
      </AnimatePresence>
      {hint && <span className="d-field__hint">{hint}</span>}
    </label>
  );
}
export function SmartField({ mode }: DemoProps) {
  const domains = ["studio.com", "gmail.com", "icloud.com", "outlook.com"];
  if (mode === "card") return (<div className="d-stack left w"><Field v="filled" label="Email" value="maya@studi" suggest={domains} /><Field v="bordered" label="Username" /></div>);
  return <Pair>{(v) => (<div className="d-stack left w"><Field v={v} label="Email" hint="We only email you about receipts." suggest={domains} /><Field v={v} label="Username" hint="3 to 20 letters or numbers." /></div>)}</Pair>;
}

/* ---------------- Password field ---------------- */
export function Pwd({ v, value: init = "", rules = false }: { v: Variant; value?: string; rules?: boolean }) {
  const [val, setVal] = useState(init);
  const [show, setShow] = useState(!!init);
  const [caps, setCaps] = useState(false);
  const checks: [string, boolean][] = [["At least 8 characters", val.length >= 8], ["A number and a symbol", /\d/.test(val) && /[^\w\s]/.test(val)], ["Not a common password", val.length > 0 && !["password", "12345678", "qwerty"].includes(val.toLowerCase())]];
  const score = checks.filter((c) => c[1]).length / 3;
  return (
    <div className={`d-pwd ${v}`}>
      <span className="d-field__label">Password</span>
      <span className="d-pwd__box" style={{ "--s": val ? Math.max(0.25, score) : 0 } as React.CSSProperties}>
        <span className="d-pwd__meter" aria-hidden="true" />
        <input type={show ? "text" : "password"} value={val} onChange={(e) => setVal(e.target.value)} onKeyUp={(e) => setCaps(e.getModifierState("CapsLock"))} aria-label="Password" />
        <button type="button" className="d-pwd__eye" aria-label={show ? "Hide password" : "Show password"} aria-pressed={show} onClick={() => setShow(!show)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><motion.path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z" animate={{ scaleY: show ? 1 : 0.15 }} style={{ originY: "50%" }} transition={SPRING} /><motion.circle cx="12" cy="12" r="2.6" animate={{ scale: show ? 1 : 0 }} transition={SPRING} /></svg>
        </button>
      </span>
      {caps && <span className="d-field__hint">Caps Lock is on</span>}
      {rules && (<ul className="d-pwd__rules">{checks.map(([l, ok]) => (<li key={l} className={ok ? "ok" : ""}><i aria-hidden="true" />{l}</li>))}</ul>)}
    </div>
  );
}
export function PasswordField({ mode }: DemoProps) {
  if (mode === "card") return (<div className="d-stack left w"><Pwd v="filled" value="sunrise" /><Pwd v="bordered" /></div>);
  return <Pair>{(v) => <Pwd v={v} rules />}</Pair>;
}

/* ---------------- Carousel ---------------- */
const SLIDES: [string, string, string][] = [["01", "Plan", "Agree what is being built, who it is for, and what done looks like."], ["02", "Design", "Sketch the screens and test them with five real people."], ["03", "Build", "Ship small pieces every day behind a flag."], ["04", "Test", "Check it on slow phones, screen readers and bad networks."], ["05", "Launch", "Turn it on for everyone and watch the numbers."]];
function Carousel({ v, compact }: { v: Variant; compact?: boolean }) {
  const [i, setI] = useState(0);
  const x = useMotionValue(0);
  const wrap = useRef<HTMLDivElement>(null);
  const slideW = () => (wrap.current?.clientWidth ?? 220) * (compact ? 0.62 : 0.76) + 12;
  useEffect(() => { const c = animate(x, -i * slideW(), SPRING); return c.stop; }, [i]); // eslint-disable-line react-hooks/exhaustive-deps
  const go = (k: number) => setI(Math.max(0, Math.min(SLIDES.length - 1, k)));
  return (
    <div className={`d-car ${v} ${compact ? "compact" : ""}`}>
      <div className="d-car__view" ref={wrap}>
        <motion.div className="d-car__track" style={{ x }} drag="x" dragConstraints={{ left: -slideW() * (SLIDES.length - 1), right: 0 }}
          onDragEnd={(_, info) => { const d = info.offset.x + info.velocity.x * 0.2; go(i + (d < -40 ? 1 : d > 40 ? -1 : 0)); animate(x, -Math.max(0, Math.min(SLIDES.length - 1, i + (d < -40 ? 1 : d > 40 ? -1 : 0))) * slideW(), SPRING); }}>
          {SLIDES.map(([n, t, d], k) => (
            <motion.div key={n} className="d-car__slide" animate={{ scale: k === i ? 1 : 0.94, opacity: k === i ? 1 : 0.55 }} transition={SPRING}>
              <span className="d-car__n">{n}</span><b>{t}</b>{!compact && <p>{d}</p>}
            </motion.div>
          ))}
        </motion.div>
      </div>
      <div className="d-car__bar">
        {!compact && <span className="d-car__count">{i + 1} of {SLIDES.length}</span>}
        <div className="d-car__dots">{SLIDES.map((s, k) => (<button key={s[0]} type="button" aria-label={`Slide ${k + 1}`} className={k === i ? "on" : ""} onClick={() => go(k)}>{k === i && <motion.i layoutId={`car-dot-${v}-${compact}`} transition={SPRING} />}</button>))}</div>
        <div className="d-car__arrows">
          <button type="button" aria-label="Previous" disabled={i === 0} onClick={() => go(i - 1)}><svg viewBox="0 0 16 16"><path d="M10 3.5 5.5 8l4.5 4.5" /></svg></button>
          <button type="button" aria-label="Next" disabled={i === SLIDES.length - 1} onClick={() => go(i + 1)}><svg viewBox="0 0 16 16"><path d="M6 3.5 10.5 8 6 12.5" /></svg></button>
        </div>
      </div>
    </div>
  );
}
export function CarouselDemo({ mode }: DemoProps) {
  if (mode === "card") return <Carousel v="filled" compact />;
  return <Pair>{(v) => <Carousel v={v} />}</Pair>;
}
