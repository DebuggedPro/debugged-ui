"use client";
import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { Pair, SPRING, type DemoProps, type Variant } from "./shared";

const PICS = [
  { src: "/media/highland.jpg", title: "Above the Clouds", place: "Unsplash" },
  { src: "/media/alpine.jpg", title: "High Peaks", place: "Unsplash" },
  { src: "/media/bali.jpg", title: "Lake Temple", place: "Bali" },
];

/* ---------------- Liquid Gallery: SVG displacement wobble between pictures, glass drop under the pointer ---------------- */
export function LiquidGallery({ mode }: DemoProps) {
  const [i, setI] = useState(mode === "card" ? 1 : 0);
  const [prev, setPrev] = useState<number | null>(null);
  const disp = useRef<SVGFEDisplacementMapElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const [drop, setDrop] = useState<{ x: number; y: number } | null>(mode === "card" ? { x: 0.42, y: 0.38 } : null);
  const fid = "lg" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const go = (k: number) => { const n = (k + PICS.length) % PICS.length; setPrev(i); setI(n);
    const t0 = performance.now(); const tick = () => { const p = Math.min(1, (performance.now() - t0) / 900); const s = Math.sin(p * Math.PI) * 60 * (1 - p * 0.3);
      disp.current?.setAttribute("scale", s.toFixed(1)); if (p < 1) requestAnimationFrame(tick); else setPrev(null); }; requestAnimationFrame(tick); };
  useEffect(() => { if (mode !== "card") return; const t = setInterval(() => go(i + 1), 3200); return () => clearInterval(t); });
  const dragX = useRef<number | null>(null);
  const pic = PICS[i];
  return (
    <div className={`d-lg ${mode}`}>
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
        <filter id={fid}><feTurbulence type="fractalNoise" baseFrequency="0.008 0.02" numOctaves="2" seed="3" /><feDisplacementMap ref={disp} in="SourceGraphic" scale="0" xChannelSelector="R" yChannelSelector="G" /></filter>
      </svg>
      <div className="d-lg__frame" ref={box} style={{ filter: `url(#${fid})` }}
        onPointerMove={(e) => { const r = box.current!.getBoundingClientRect(); if (mode === "page") setDrop({ x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height }); if (dragX.current !== null && Math.abs(e.clientX - dragX.current) > 60) { go(i + (e.clientX < dragX.current ? 1 : -1)); dragX.current = null; } }}
        onPointerLeave={() => mode === "page" && setDrop(null)} onPointerDown={(e) => { dragX.current = e.clientX; }} onPointerUp={() => { dragX.current = null; }}>
        {prev !== null && <img className="d-lg__img" src={PICS[prev].src} alt="" draggable={false} />}
        <motion.img key={pic.src} className="d-lg__img" src={pic.src} alt={pic.title} draggable={false} initial={prev !== null ? { opacity: 0, scale: 1.08 } : false} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8, ease: [0.2, 0.8, 0.2, 1] }} />
        <div className="d-lg__shade" />
        {drop && (<motion.span className="d-lg__drop" animate={{ left: drop.x * 100 + "%", top: drop.y * 100 + "%" }} transition={{ type: "spring", stiffness: 300, damping: 24 }} />)}
        <AnimatePresence mode="wait"><motion.div key={pic.title} className="d-lg__cap" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.35 }}><b>{pic.title}</b><span>{pic.place}</span></motion.div></AnimatePresence>
        <div className="d-lg__dots">{PICS.map((p, k) => (<button key={p.src} type="button" aria-label={`Show ${p.title}`} className={k === i ? "on" : ""} onClick={() => go(k)} />))}</div>
      </div>
      {mode === "page" && (<div className="d-lg__arrows"><button type="button" aria-label="Previous" onClick={() => go(i - 1)}>‹</button><button type="button" aria-label="Next" onClick={() => go(i + 1)}>›</button></div>)}
    </div>
  );
}

/* ---------------- Wave Preloader: flowing colour ribbons over a counter ---------------- */
export function WavePreloader({ mode }: DemoProps) {
  const cv = useRef<HTMLCanvasElement>(null);
  const [pct, setPct] = useState(0);
  const pointer = useRef({ x: -1, y: -1, down: false });
  useEffect(() => {
    const c = cv.current!, ctx = c.getContext("2d")!; let raf = 0; const t0 = performance.now();
    const frame = (now: number) => {
      const t = (now - t0) / 1000, w = c.clientWidth, h = c.clientHeight, dpr = Math.min(2, devicePixelRatio || 1);
      if (c.width !== Math.round(w * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
      const prog = (t % 6) / 6; setPct(Math.min(99, Math.floor(prog * 100)));
      {
        ctx.globalCompositeOperation = "lighter";
        const sc = mode === "page" ? Math.min(1, w / (w < 560 ? 420 : 760)) : 0.55;
        const cx = w * (mode === "page" ? 0.42 : 0.45), cy = h * 0.45, n = 70;
        for (let k = 0; k < n; k++) {
          const f = k / n, hue = 220 - f * 200, a = Math.sin(t * 0.9 + f * 5) * 0.5 + 0.5;
          ctx.beginPath();
          for (let s = 0; s <= 40; s++) {
            const u = s / 40, ang = -0.9 + u * 1.6 + Math.sin(t * 0.6 + f * 3) * 0.2;
            const r = (40 + f * 110 + Math.sin(u * 6 + t * 1.3 + f * 4) * 18) * sc;
            let x = cx + Math.cos(ang) * r * 1.2, y = cy + Math.sin(ang) * r * 0.9 + Math.sin(u * 4 + t) * 20 * sc;
            const p = pointer.current; if (p.x >= 0) { const dx = x - p.x, dy = y - p.y, d = Math.hypot(dx, dy); if (d < 90) { x += (dx / d) * (90 - d) * 0.4; y += (dy / d) * (90 - d) * 0.4; } }
            if (s === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          ctx.strokeStyle = `hsla(${hue},95%,60%,${0.05 + a * 0.08})`; ctx.lineWidth = (6 + f * 8) * sc; ctx.filter = `blur(${6 * sc}px)`; ctx.stroke();
        }
        ctx.filter = "none"; ctx.globalCompositeOperation = "source-over";
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame); return () => cancelAnimationFrame(raf);
  }, [mode]);
  return (
    <div className={`d-wave ${mode}`} onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); pointer.current.x = e.clientX - r.left; pointer.current.y = e.clientY - r.top; }} onPointerLeave={() => { pointer.current.x = -1; }}>
      <canvas ref={cv} />
      {mode === "page" && <span className="d-wave__n">{String(pct).padStart(2, "0")}<sup>%</sup></span>}
      <span className="d-wave__bar"><i style={{ width: pct + "%" }} /></span>
    </div>
  );
}

/* ---------------- Magnetic Smear: the card leans and smears after the pointer ---------------- */
function SmearCard({ pic, active = true, small }: { pic: (typeof PICS)[number]; active?: boolean; small?: boolean }) {
  const x = useMotionValue(0), y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 180, damping: 14 }), sy = useSpring(y, { stiffness: 180, damping: 14 });
  const skew = useTransform(sx, [-60, 60], [8, -8]);
  const ghost = useTransform(sx, (v) => v * -0.35);
  const blur = useTransform(sx, (v) => `blur(${Math.min(6, Math.abs(v) / 10)}px)`);
  return (
    <motion.div className={`d-ms__card ${active ? "on" : ""} ${small ? "sm" : ""}`} style={{ x: sx, y: sy, skewX: skew }}
      onPointerMove={(e) => { if (!active) return; const r = e.currentTarget.getBoundingClientRect(); x.set((e.clientX - r.left - r.width / 2) * 0.25); y.set((e.clientY - r.top - r.height / 2) * 0.15); }}
      onPointerLeave={() => { x.set(0); y.set(0); }}>
      <motion.img src={pic.src} alt="" draggable={false} className="d-ms__ghost" style={{ x: ghost, filter: blur }} />
      <img src={pic.src} alt={pic.title} draggable={false} />
      <div className="d-ms__shade" />
      <div className="d-ms__cap"><b>{pic.title}</b><span>{pic.place}</span><button type="button">LET’S EXPLORE</button></div>
    </motion.div>
  );
}
export function MagneticSmear({ mode }: DemoProps) {
  const [i, setI] = useState(0);
  const [single, setSingle] = useState(false);
  const [dark, setDark] = useState(false);
  if (mode === "card") return <div className="d-ms card"><SmearCard pic={PICS[0]} small /></div>;
  const order = [(i + 1) % 3, i, (i + 2) % 3];
  return (
    <div className={`d-ms page ${dark ? "dark" : ""}`}>
      <div className="d-ms__gallery">
        {single ? <SmearCard pic={PICS[i]} /> : order.map((k, pos) => (
          <motion.div key={k} layout className={`d-ms__slot p${pos}`} transition={SPRING}><SmearCard pic={PICS[k]} active={pos === 1} /></motion.div>
        ))}
        <div className="d-ms__arrows"><button type="button" aria-label="Previous" onClick={() => setI((i + 2) % 3)}>‹</button><button type="button" aria-label="Next" onClick={() => setI((i + 1) % 3)}>›</button></div>
      </div>
      <div className="d-ms__opts">
        <div className="d-mini-seg">{["Gallery", "Single"].map((t, k) => (<button key={t} type="button" aria-pressed={single === (k === 1)} onClick={() => setSingle(k === 1)}>{t}</button>))}</div>
        <div className="d-mini-seg">{["Light", "Dark"].map((t, k) => (<button key={t} type="button" aria-pressed={dark === (k === 1)} onClick={() => setDark(k === 1)}>{t}</button>))}</div>
      </div>
    </div>
  );
}

/* ---------------- Fire Cursor: flame particles trail the pointer; buttons catch fire at their edges ---------------- */
export function FireCursor({ mode }: DemoProps) {
  const cv = useRef<HTMLCanvasElement>(null);
  const area = useRef<HTMLDivElement>(null);
  const ptr = useRef({ x: -999, y: -999, px: -999, py: -999, in: false });
  useEffect(() => {
    const c = cv.current!, ctx = c.getContext("2d")!; let raf = 0, last = performance.now();
    type P = { x: number; y: number; vx: number; vy: number; l: number; m: number; r: number };
    const ps: P[] = [];
    let auto = 0;
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const w = c.clientWidth, h = c.clientHeight, dpr = Math.min(2, devicePixelRatio || 1);
      if (c.width !== Math.round(w * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
      const p = ptr.current;
      if (!p.in) { auto += dt; p.x = w / 2 + Math.cos(auto * 1.4) * w * 0.28; p.y = h / 2 + Math.sin(auto * 2.1) * h * 0.22; }
      const sp = Math.hypot(p.x - p.px, p.y - p.py);
      const n = 3 + Math.min(10, sp * 0.3);
      for (let i = 0; i < n; i++) ps.push({ x: p.x + (Math.random() - 0.5) * 8, y: p.y + (Math.random() - 0.5) * 8, vx: (p.x - p.px) * 2 + (Math.random() - 0.5) * 30, vy: -30 - Math.random() * 70, l: 0, m: 0.4 + Math.random() * 0.5, r: 5 + Math.random() * 9 });
      p.px = p.x; p.py = p.y;
      ctx.globalCompositeOperation = "lighter";
      for (let i = ps.length - 1; i >= 0; i--) {
        const q = ps[i]; q.l += dt; if (q.l > q.m) { ps.splice(i, 1); continue; }
        q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= 0.94; q.vy -= 40 * dt;
        const k = 1 - q.l / q.m, r = q.r * (0.3 + k);
        const g = ctx.createRadialGradient(q.x, q.y, 0, q.x, q.y, r);
        g.addColorStop(0, `rgba(255,${Math.round(200 * k + 40)},${Math.round(120 * k)},${0.5 * k})`); g.addColorStop(0.6, `rgba(255,${Math.round(80 + 60 * k)},10,${0.25 * k})`); g.addColorStop(1, "rgba(255,30,0,0)");
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(q.x, q.y, r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalCompositeOperation = "source-over";
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame); return () => cancelAnimationFrame(raf);
  }, []);
  const move = (e: React.PointerEvent) => { const r = area.current!.getBoundingClientRect(); const p = ptr.current; if (!p.in) { p.px = e.clientX - r.left; p.py = e.clientY - r.top; } p.in = true; p.x = e.clientX - r.left; p.y = e.clientY - r.top; };
  return (
    <div className={`d-fire ${mode}`} ref={area} onPointerMove={move} onPointerLeave={() => { ptr.current.in = false; }}>
      <canvas ref={cv} />
      {mode === "card" ? (<button type="button" className="d-btn sm filled d-fire__btn">Hover me</button>) : (
        <div className="d-fire__glass"><b>Play with fire</b><p>Move the cursor around. Buttons catch small flames on their edges, and the glass card refracts the fire.</p>
          <div className="d-row"><button type="button" className="d-btn sm filled">Get started</button><button type="button" className="d-btn sm bordered">Learn more</button></div></div>
      )}
    </div>
  );
}

/* ---------------- Water and ice cursors: the same stage as fire, with their own physics ---------------- */
function FluidCursor({ mode, kind }: DemoProps & { kind: "water" | "ice" }) {
  const cv = useRef<HTMLCanvasElement>(null);
  const area = useRef<HTMLDivElement>(null);
  const ptr = useRef({ x: -999, y: -999, px: -999, py: -999, in: false });
  useEffect(() => {
    const c = cv.current!, ctx = c.getContext("2d")!; let raf = 0, last = performance.now();
    type Drop = { x: number; y: number; vx: number; vy: number; l: number; m: number; r: number; rot: number; spin: number };
    const drops: Drop[] = [];
    const rings: { x: number; y: number; l: number; m: number }[] = [];
    let auto = 0;
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const w = c.clientWidth, h = c.clientHeight, dpr = Math.min(2, devicePixelRatio || 1);
      if (c.width !== Math.round(w * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
      const p = ptr.current;
      if (!p.in) { auto += dt; p.x = w / 2 + Math.cos(auto * 1.1) * w * 0.26; p.y = h / 2 + Math.sin(auto * 1.7) * h * 0.2; }
      const sp = Math.hypot(p.x - p.px, p.y - p.py);
      if (kind === "water") {
        if (rings.length < 8 && Math.random() < 0.35) rings.push({ x: p.x, y: p.y, l: 0, m: 0.7 });
        const n = 2 + Math.min(8, sp * 0.25);
        for (let i = 0; i < n; i++) drops.push({ x: p.x + (Math.random() - 0.5) * 10, y: p.y, vx: (p.x - p.px) * 1.4 + (Math.random() - 0.5) * 40, vy: 20 + Math.random() * 50, l: 0, m: 0.45 + Math.random() * 0.4, r: 3 + Math.random() * 4, rot: 0, spin: 0 });
      } else {
        const n = 2 + Math.min(6, sp * 0.2);
        for (let i = 0; i < n; i++) {
          const a = Math.random() * Math.PI * 2;
          drops.push({ x: p.x, y: p.y, vx: Math.cos(a) * (12 + Math.random() * 28), vy: Math.sin(a) * (8 + Math.random() * 16) + 8, l: 0, m: 0.6 + Math.random() * 0.5, r: 3 + Math.random() * 4, rot: Math.random() * Math.PI, spin: (Math.random() - 0.5) * 6 });
        }
      }
      p.px = p.x; p.py = p.y;
      if (kind === "water") {
        ctx.globalCompositeOperation = "lighter";
        for (let i = rings.length - 1; i >= 0; i--) {
          const q = rings[i]; q.l += dt; if (q.l > q.m) { rings.splice(i, 1); continue; }
          const k = 1 - q.l / q.m;
          ctx.strokeStyle = `rgba(140,210,255,${0.45 * k})`; ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.arc(q.x, q.y, q.l * 64, 0, Math.PI * 2); ctx.stroke();
        }
      }
      for (let i = drops.length - 1; i >= 0; i--) {
        const q = drops[i]; q.l += dt; if (q.l > q.m || drops.length > 280 && i < drops.length - 220) { drops.splice(i, 1); continue; }
        q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= 0.98; q.rot += q.spin * dt;
        const k = 1 - q.l / q.m;
        if (kind === "water") {
          q.vy += 90 * dt;
          const g = ctx.createRadialGradient(q.x, q.y, 0, q.x, q.y, q.r);
          g.addColorStop(0, `rgba(220,245,255,${0.7 * k})`); g.addColorStop(0.5, `rgba(70,160,255,${0.45 * k})`); g.addColorStop(1, "rgba(20,80,180,0)");
          ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(q.x, q.y, q.r * 0.55, q.r, 0, 0, Math.PI * 2); ctx.fill();
        } else {
          q.vy += 16 * dt;
          ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.rot);
          ctx.fillStyle = `rgba(236,248,255,${0.85 * k})`;
          ctx.fillRect(-q.r, -q.r * 0.28, q.r * 2, q.r * 0.56);
          ctx.restore();
        }
      }
      ctx.globalCompositeOperation = "source-over";
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame); return () => cancelAnimationFrame(raf);
  }, [kind]);
  const move = (e: React.PointerEvent) => { const r = area.current!.getBoundingClientRect(); const p = ptr.current; if (!p.in) { p.px = e.clientX - r.left; p.py = e.clientY - r.top; } p.in = true; p.x = e.clientX - r.left; p.y = e.clientY - r.top; };
  const cls = kind === "water" ? "d-water" : "d-ice";
  return (
    <div className={`${cls} ${mode}`} ref={area} onPointerMove={move} onPointerLeave={() => { ptr.current.in = false; }}>
      <canvas ref={cv} />
      {mode === "card" ? (<button type="button" className={`d-btn sm filled ${cls}__btn`}>{kind === "water" ? "Hover the water" : "Hover the ice"}</button>) : (
        <div className={`${cls}__glass`}><b>{kind === "water" ? "Play with water" : "Play with ice"}</b><p>{kind === "water" ? "Droplets fall and ripples spread from the pointer." : "Crystals tumble away from the pointer and settle."}</p></div>
      )}
    </div>
  );
}
export function WaterCursor(props: DemoProps) { return <FluidCursor {...props} kind="water" />; }
export function IceCursor(props: DemoProps) { return <FluidCursor {...props} kind="ice" />; }

/* ---------------- Web Loader: big dots roam, strings stretch between near neighbours ---------------- */
function Web({ v, size }: { v: Variant; size: number }) {
  const cv = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = cv.current!, ctx = c.getContext("2d")!, dpr = Math.min(2, devicePixelRatio || 1);
    c.width = size * dpr; c.height = size * dpr; ctx.scale(dpr, dpr);
    const N = 40, R = size * 0.46, cx = size / 2, cy = size / 2;
    const nodes = Array.from({ length: N }, (_, i) => { const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * R; return { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r, hx: cx + Math.cos(a) * r, hy: cy + Math.sin(a) * r, vx: 0, vy: 0, big: i < 7, ph: Math.random() * 10 }; });
    let raf = 0; const t0 = performance.now();
    const frame = (now: number) => {
      const t = (now - t0) / 1000; ctx.clearRect(0, 0, size, size);
      for (const n of nodes) {
        if (n.big) { const tx = cx + Math.cos(t * 0.7 + n.ph) * R * 0.6 * Math.sin(t * 0.3 + n.ph), ty = cy + Math.sin(t * 0.9 + n.ph * 1.3) * R * 0.6; n.vx += (tx - n.x) * 0.02; n.vy += (ty - n.y) * 0.02; }
        else { n.vx += (n.hx - n.x) * 0.03; n.vy += (n.hy - n.y) * 0.03; for (const b of nodes) if (b.big) { const dx = b.x - n.x, dy = b.y - n.y, d = Math.hypot(dx, dy); if (d < size * 0.22 && d > 0.1) { n.vx += (dx / d) * 0.06; n.vy += (dy / d) * 0.06; } } }
        n.vx *= 0.88; n.vy *= 0.88; n.x += n.vx; n.y += n.vy;
      }
      ctx.lineWidth = 0.6; ctx.strokeStyle = "rgba(245,245,247,.55)";
      for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) { const a = nodes[i], b = nodes[j], d = Math.hypot(a.x - b.x, a.y - b.y); if (d < size * 0.3) { ctx.globalAlpha = 1 - d / (size * 0.3); ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); } }
      ctx.globalAlpha = 1;
      for (const n of nodes) { ctx.beginPath(); ctx.arc(n.x, n.y, n.big ? 3.6 : 1.3, 0, Math.PI * 2);
        if (n.big && v === "bordered") { ctx.fillStyle = "#0D0D0F"; ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = "#F5F5F7"; ctx.stroke(); ctx.lineWidth = 0.6; ctx.strokeStyle = "rgba(245,245,247,.55)"; }
        else { ctx.fillStyle = "#F5F5F7"; ctx.fill(); } }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame); return () => cancelAnimationFrame(raf);
  }, [v, size]);
  return <canvas ref={cv} className="d-web" style={{ width: size, height: size }} role="progressbar" aria-label="Loading" />;
}
export function WebLoader({ mode }: DemoProps) {
  if (mode === "card") return <Web v="filled" size={150} />;
  return <Pair>{(v) => <Web v={v} size={190} />}</Pair>;
}

/* ---------------- Site Loader: a preloader cover counting up over skeleton rows ---------------- */
export function SiteLoader({ mode }: DemoProps) {
  const [pct, setPct] = useState(0);
  useEffect(() => { let raf = 0; const t0 = performance.now(); const tick = (now: number) => { const p = ((now - t0) % 3600) / 3000; setPct(Math.min(100, Math.round((1 - Math.pow(1 - Math.min(1, p), 2.2)) * 100))); raf = requestAnimationFrame(tick); }; raf = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf); }, []);
  return (
    <div className={`d-sl ${mode}`}>
      <div className="d-sl__rows" aria-hidden="true"><i /><i /><i /></div>
      <div className="d-sl__cover" role="progressbar" aria-label="Loading" aria-valuenow={pct}>
        <span className="d-sl__ring" />
        <b>{pct}<sup>%</sup></b>
        <span className="d-sl__bar"><i style={{ transform: `scaleX(${pct / 100})` }} /></span>
      </div>
    </div>
  );
}

/* ---------------- Glass Tab Bar: frosted glass bar over a photo, a liquid lens slides between tabs ---------------- */
const TABS: [string, React.ReactNode][] = [
  ["Home", <path key="h" d="M4 10.5 12 4l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5h-5v5H5a1 1 0 0 1-1-1z" />],
  ["Sleep", <path key="s" d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5Z" />],
  ["Nutrition", <path key="n" d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14Zm0 0 7-7" />],
  ["Activity", <path key="a" d="M3 12h4l2.5-6 5 12 2.5-6h4" />],
];
export function GlassTabBar({ mode }: DemoProps) {
  const [i, setI] = useState(0);
  const [moving, setMoving] = useState(false);
  return (
    <div className={`d-gtb ${mode}`}>
      <img src="/glass/backdrop.jpg" alt="" className="d-gtb__bg" draggable={false} />
      <nav className="d-gtb__bar" aria-label="Tabs">
        <motion.span className="d-gtb__lens" animate={{ left: `calc(${i * 25}% + 4px)`, scaleX: moving ? 1.25 : 1, scaleY: moving ? 0.88 : 1 }} transition={{ type: "spring", stiffness: 380, damping: 24 }} onAnimationComplete={() => setMoving(false)} />
        {TABS.map(([n, ic], k) => (
          <button key={n} type="button" aria-current={i === k ? "page" : undefined} onClick={() => { setMoving(true); setI(k); }}>
            <svg viewBox="0 0 24 24" aria-hidden="true">{ic}</svg><span>{n}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
