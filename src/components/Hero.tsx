"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import DotField, { type FieldState } from "./DotField";
import FireButton from "./FireButton";
import { useWaitlist } from "./Waitlist";

const CELLS = [28, 22, 17, 13, 10];
// Home spots for the six panels on wide screens: [x fraction of width, y fraction of hero height]
const SPOTS: [number, number][] = [[0.146, 0.3], [0.854, 0.27], [0.107, 0.625], [0.89, 0.6], [0.299, 0.87], [0.704, 0.85]];
const FACES = [1, 2, 3, 4, 5].map((i) => `/media/face${i}.jpg`);

type Body = { x: number; y: number; vx: number; vy: number; hx: number; hy: number; w: number; h: number; drag: null | { dx: number; dy: number }; el: HTMLDivElement };

export default function Hero({ libraryRef }: { libraryRef: React.RefObject<HTMLDivElement | null> }) {
  const { open } = useWaitlist();
  const field = useRef<FieldState>({ mode: 0, pull: 0.6, cell: CELLS[2], light: 0, pulseAt: -1, boxes: [] });
  const wrap = useRef<HTMLDivElement>(null);
  const hero = useRef<HTMLElement>(null);
  const panels = useRef<(HTMLDivElement | null)[]>([]);
  const bodies = useRef<Body[]>([]);
  const [light, setLight] = useState(false);
  const [mode, setMode] = useState(0);
  const [pull, setPull] = useState(60);
  const [hold, setHold] = useState(0);
  const [holdDone, setHoldDone] = useState(false);
  const [dens, setDens] = useState(3);
  const [grav, setGrav] = useState(false);
  const [fresh, setFresh] = useState(true);
  const [here, setHere] = useState(3);
  const [wide, setWide] = useState(true);
  const gravRef = useRef(false);

  // Live controls change the page
  useEffect(() => { document.documentElement.dataset.upTheme = light ? "light" : "dark"; field.current.light = light ? 1 : 0; }, [light]);
  useEffect(() => () => { document.documentElement.dataset.upTheme = "dark"; }, []);
  useEffect(() => { field.current.mode = mode; }, [mode]);
  useEffect(() => { field.current.pull = pull / 100; }, [pull]);
  useEffect(() => { field.current.cell = CELLS[dens - 1]; }, [dens]);
  useEffect(() => { gravRef.current = grav; }, [grav]);
  useEffect(() => { const t = setInterval(() => setHere((n) => Math.max(2, Math.min(6, n + (Math.random() < 0.5 ? -1 : 1)))), 9000); return () => clearInterval(t); }, []);
  const touched = () => setFresh(false);

  // Hold to pulse
  const holdRaf = useRef(0);
  const startHold = () => {
    touched(); const t0 = performance.now();
    const step = () => { const p = Math.min(1, (performance.now() - t0) / 900); setHold(p);
      if (p >= 1) { field.current.pulseAt = performance.now(); setHoldDone(true); setTimeout(() => setHoldDone(false), 520); setTimeout(() => setHold(0), 200); return; }
      holdRaf.current = requestAnimationFrame(step); };
    holdRaf.current = requestAnimationFrame(step);
  };
  const endHold = () => { cancelAnimationFrame(holdRaf.current); if (!holdDone) { const from = hold; const t0 = performance.now(); const back = () => { const k = Math.min(1, (performance.now() - t0) / 250); setHold(from * (1 - k)); if (k < 1) requestAnimationFrame(back); }; requestAnimationFrame(back); } };

  // Panels: spring physics, dragging, gravity, and the scroll hand-over to the library
  const layout = useCallback(() => {
    const h = hero.current!, W = h.clientWidth, H = h.offsetHeight, isWide = innerWidth >= 1024;
    setWide(isWide);
    bodies.current = panels.current.map((el, i) => {
      const prev = bodies.current[i];
      const w = el!.offsetWidth, hh = el!.offsetHeight;
      const hx = SPOTS[i][0] * W, hy = SPOTS[i][1] * Math.min(H, 900);
      return { x: prev ? prev.x : hx, y: prev ? prev.y : hy + 70, vx: 0, vy: 0, hx, hy, w, h: hh, drag: null, el: el! };
    });
  }, []);

  useEffect(() => {
    const h = hero.current!, wr = wrap.current!;
    let raf = 0, last = performance.now();
    const VH = () => innerHeight;
    const onScroll = () => {
      const H = h.offsetHeight, dist = Math.round(VH() * 0.7);
      wr.style.height = H + dist + "px"; h.style.top = Math.min(0, VH() - H) + "px";
      const lib = libraryRef.current; if (lib) lib.style.marginTop = -dist + "px";
      const pinned = -wr.getBoundingClientRect().top - Math.max(0, H - VH());
      const p = Math.min(1, Math.max(0, pinned / (dist * 0.75))), ph = Math.min(1, p / 0.8), e = ph * ph * (3 - 2 * ph);
      h.style.opacity = p > 0 ? String(1 - e) : "";
      h.style.transform = p > 0 ? `translate3d(0,${(-28 * e).toFixed(1)}px,0) scale(${(1 - 0.04 * e).toFixed(4)})` : "";
      h.style.pointerEvents = p > 0.5 ? "none" : "";
      const q = Math.min(1, Math.max(0, (p - 0.22) / 0.68)), f = q * q * (3 - 2 * q);
      if (lib) { lib.style.opacity = f >= 1 ? "" : String(f); lib.style.transform = f < 1 ? `translate3d(0,${(56 * (1 - f)).toFixed(1)}px,0)` : ""; lib.style.pointerEvents = f < 0.4 ? "none" : ""; }
      if (p > 0.05) for (const b of bodies.current) if (b.drag) { b.drag = null; b.el.classList.remove("drag"); }
    };
    const resize = () => { layout(); onScroll(); };
    layout(); onScroll();
    addEventListener("scroll", onScroll, { passive: true }); addEventListener("resize", resize);
    const timers = panels.current.map((el, i) => setTimeout(() => el?.classList.add("in"), 350 + i * 90));

    const frame = (now: number) => {
      const dt = Math.min(0.033, (now - last) / 1000); last = now;
      const W = h.clientWidth, H = h.offsetHeight, isWide = innerWidth >= 1024;
      const boxes: number[][] = [];
      const hr = h.getBoundingClientRect();
      for (const b of bodies.current) {
        if (isWide) {
          if (!b.drag) {
            if (gravRef.current) {
              b.vy += 2200 * dt; b.vx *= 0.995;
              const floor = H - b.h / 2 - 14;
              if (b.y > floor) { b.y = floor; b.vy *= -0.42; b.vx *= 0.85; if (Math.abs(b.vy) < 40) b.vy = 0; }
              if (b.x < b.w / 2 + 8) { b.x = b.w / 2 + 8; b.vx *= -0.5; } if (b.x > W - b.w / 2 - 8) { b.x = W - b.w / 2 - 8; b.vx *= -0.5; }
            } else {
              const k = 170, c = 2 * Math.sqrt(k) * 0.62; // underdamped spring, overshoots a little
              b.vx += (-(b.x - b.hx) * k - b.vx * c) * dt; b.vy += (-(b.y - b.hy) * k - b.vy * c) * dt;
            }
            b.x += b.vx * dt; b.y += b.vy * dt;
          }
          const tilt = Math.max(-8, Math.min(8, b.vx * 0.01));
          b.el.style.transform = `translate3d(${(b.x - b.w / 2).toFixed(1)}px,${(b.y - b.h / 2).toFixed(1)}px,0) rotate(${tilt.toFixed(2)}deg)`;
          boxes.push([hr.left + b.x, hr.top + b.y, b.w / 2, b.h / 2]);
        } else {
          b.el.style.transform = "";
          const r = b.el.getBoundingClientRect(); boxes.push([r.left + r.width / 2, r.top + r.height / 2, r.width / 2, r.height / 2]);
        }
      }
      field.current.boxes = boxes;
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); removeEventListener("scroll", onScroll); removeEventListener("resize", resize); timers.forEach(clearTimeout); };
  }, [layout, libraryRef]);

  const grab = (i: number) => (e: React.PointerEvent) => {
    if (innerWidth < 1024) return;
    if ((e.target as HTMLElement).closest("button,input")) return;
    const b = bodies.current[i]; if (!b) return;
    const hr = hero.current!.getBoundingClientRect();
    b.drag = { dx: e.clientX - hr.left - b.x, dy: e.clientY - hr.top - b.y }; b.el.classList.add("drag"); touched();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    let lx = e.clientX, ly = e.clientY, lt = performance.now();
    const move = (ev: PointerEvent) => { if (!b.drag) return; const now = performance.now(), dt = Math.max(1, now - lt) / 1000;
      b.vx = (ev.clientX - lx) / dt; b.vy = (ev.clientY - ly) / dt; lx = ev.clientX; ly = ev.clientY; lt = now;
      const r = hero.current!.getBoundingClientRect(); b.x = ev.clientX - r.left - b.drag.dx; b.y = ev.clientY - r.top - b.drag.dy; };
    const up = () => { if (b.drag) { b.drag = null; b.el.classList.remove("drag");
        // dropping a panel makes that its new home, kept below the nav and inside the hero
        const H = hero.current!.offsetHeight, W = hero.current!.clientWidth;
        b.hx = Math.min(W - b.w / 2 - 8, Math.max(b.w / 2 + 8, b.x + b.vx * 0.08)); b.hy = Math.min(H - b.h / 2 - 14, Math.max(b.h / 2 + 84, b.y + b.vy * 0.08)); }
      removeEventListener("pointermove", move); removeEventListener("pointerup", up); };
    addEventListener("pointermove", move); addEventListener("pointerup", up);
  };

  const P = (i: number) => ({ ref: (el: HTMLDivElement | null) => { panels.current[i] = el; }, onPointerDown: grab(i), className: "wdg" });
  const segKeys = (e: React.KeyboardEvent) => { if (e.key === "ArrowRight") setMode((m) => (m + 1) % 3); if (e.key === "ArrowLeft") setMode((m) => (m + 2) % 3); };

  return (
    <>
      <DotField state={field} />
      <div className="uph-wrap" ref={wrap}>
        <section className="uph" ref={hero}>
          <div className="copy">
            <h1>Interfaces you can <em>feel.</em></h1>
            <p className="sub">Components built on shaders, springs and physics. Copy the code. Ship the feeling.</p>
            <div className="cta">
              <FireButton onClick={open}>Get early access</FireButton>
              <button className="pill" onClick={() => libraryRef.current?.scrollIntoView({ behavior: "smooth" })}>Browse the library</button>
            </div>
            <p className="proof" aria-label={`258 people on the waitlist, ${here} here now`}>
              <span className="proof-list">
                <span className="proof-faces" aria-hidden="true">{FACES.map((f) => (<i key={f}><img src={f} alt="" /></i>))}</span>
                <span><b>258</b> <span data-p>people </span>on the waitlist</span>
              </span>
              <span className="proof-live"><i /><span><b key={here} className="tick">{here}</b> here now</span></span>
            </p>
            <p className={`hint ${fresh ? "fresh" : ""}`}>Everything here is live. Try it.</p>
          </div>
          <section className={`uph-live ${wide ? "" : "flow"}`} aria-label="Live controls for this page" onPointerDown={touched}>
            <div {...P(0)}>
              <div className="grip">Switch</div>
              <div className="wrow"><span>Light</span><button className="wsw" role="switch" aria-checked={light} aria-label="Light mode" onClick={() => setLight((v) => !v)} /></div>
            </div>
            <div {...P(1)}>
              <div className="grip">Segmented</div>
              <div className="wseg" role="radiogroup" aria-label="Background pattern" style={{ "--i": mode } as React.CSSProperties} onKeyDown={segKeys}>
                {["Dots", "Lines", "Mesh"].map((t, i) => (<button key={t} role="radio" aria-checked={mode === i} tabIndex={mode === i ? 0 : -1} onClick={() => setMode(i)}>{t}</button>))}
              </div>
            </div>
            <div {...P(2)}>
              <div className="grip">Range <span style={{ marginLeft: "auto", marginRight: 8 }}>{pull}</span></div>
              <input className="wrng" type="range" min={0} max={100} value={pull} aria-label="Pull strength" style={{ "--v": pull + "%" } as React.CSSProperties} onChange={(e) => setPull(+e.target.value)} />
            </div>
            <div {...P(3)}>
              <div className="grip">Hold to confirm</div>
              <button className={`whold ${holdDone ? "done" : ""}`} style={{ "--p": hold } as React.CSSProperties} onPointerDown={startHold} onPointerUp={endHold} onPointerLeave={endHold}
                onKeyDown={(e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) startHold(); }} onKeyUp={endHold}>
                <b>Hold to pulse</b><b aria-hidden="true">Hold to pulse</b>
              </button>
            </div>
            <div {...P(4)}>
              <div className="grip">Stepper</div>
              <div className="wstep" role="group" aria-label="Density">
                <button aria-label="Less dense" disabled={dens <= 1} onClick={() => setDens((d) => d - 1)}>&minus;</button>
                <output aria-live="polite"><span style={{ "--n": dens - 1 } as React.CSSProperties}>1<br />2<br />3<br />4<br />5</span></output>
                <button aria-label="More dense" disabled={dens >= 5} onClick={() => setDens((d) => d + 1)}>+</button>
              </div>
            </div>
            <div {...P(5)}>
              <div className="grip">Switch</div>
              <div className="wrow"><span>Gravity</span><button className="wsw" role="switch" aria-checked={grav} aria-label="Gravity" onClick={() => setGrav((v) => !v)} /></div>
            </div>
          </section>
        </section>
      </div>
    </>
  );
}
