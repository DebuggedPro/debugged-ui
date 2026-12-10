"use client";
import { useContext, useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, animate, motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { OptsCtx, Pair, useFlag, useOpt, useSpeed, type Variant } from "./shared";

/* ================= Fire Cursor: a small ring of fire follows the pointer and leaves a short smear ================= */
export function FireCursorPage() {
  const ring = useOpt("Ring size", 13), embers = useOpt("Embers", 160), refl = useOpt("Glass reflection", 0.25), hide = useFlag("Hide the normal cursor", true);
  const cv = useRef<HTMLCanvasElement>(null);
  const area = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const ptr = useRef({ x: 0, y: 0, px: 0, py: 0, in: false, fresh: true });
  const cfg = useRef({ ring, embers, refl });
  cfg.current = { ring, embers, refl };
  useEffect(() => {
    const c = cv.current!, ctx = c.getContext("2d")!;
    type P = { x: number; y: number; vx: number; vy: number; l: number; m: number; r: number; e: boolean };
    const ps: P[] = [];
    let raf = 0, last = performance.now(), spin = 0, heat = 0;
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const w = c.clientWidth, h = c.clientHeight, dpr = Math.min(2, devicePixelRatio || 1);
      if (c.width !== Math.round(w * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
      const p = ptr.current, R = cfg.current.ring, sc = R / 13;
      heat += ((p.in ? 1 : 0) - heat) * Math.min(1, dt * 10);
      if (p.in) {
        const dx = p.x - p.px, dy = p.y - p.py, dist = Math.hypot(dx, dy);
        const steps = Math.max(1, Math.ceil(dist / 3));
        spin += dt * 9;
        for (let s = 1; s <= steps; s++) {
          const cx = p.px + (dx * s) / steps, cy = p.py + (dy * s) / steps;
          const n = s === steps ? 9 : 4;
          for (let i = 0; i < n; i++) {
            const a = spin + (i / n) * Math.PI * 2 + Math.random() * 0.6;
            const rr = R * (0.75 + Math.random() * 0.4);
            ps.push({ x: cx + Math.cos(a) * rr, y: cy + Math.sin(a) * rr * 0.92, vx: Math.cos(a) * 8 + (Math.random() - 0.5) * 10, vy: Math.sin(a) * 8 - 18 - Math.random() * 26, l: 0, m: 0.16 + Math.random() * 0.2, r: (2.6 + Math.random() * 2.6) * sc, e: false });
          }
        }
        const rate = (cfg.current.embers / 160) * (8 + Math.min(40, dist * 0.8));
        for (let i = 0; i < rate * dt * 10; i++) if (Math.random() < 0.1 * 10 && ps.filter((q) => q.e).length < cfg.current.embers)
          ps.push({ x: p.x + (Math.random() - 0.5) * R * 2, y: p.y + (Math.random() - 0.5) * R * 2, vx: (Math.random() - 0.5) * 40 - dx * 0.6, vy: -20 - Math.random() * 50, l: 0, m: 0.5 + Math.random() * 0.8, r: 0.7 + Math.random() * 0.9, e: true });
        p.px = p.x; p.py = p.y;
      }
      for (let i = ps.length - 1; i >= 0; i--) {
        const q = ps[i]; q.l += dt; if (q.l > q.m) { ps.splice(i, 1); continue; }
        q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= 0.92; q.vy -= (q.e ? 10 : 30) * dt;
        const k = 1 - q.l / q.m;
        if (q.e) { ctx.fillStyle = `rgba(${200 + 55 * k | 0},${60 + 120 * k * k | 0},20,${0.9 * k})`; ctx.fillRect(q.x, q.y, q.r, q.r); continue; }
        const r = q.r * (0.55 + k * 0.6);
        const g = ctx.createRadialGradient(q.x, q.y, 0, q.x, q.y, r);
        g.addColorStop(0, `rgba(255,${200 + 55 * k | 0},${90 + 120 * k * k | 0},${0.95 * k + 0.05})`);
        g.addColorStop(0.45, `rgba(255,${70 + 110 * k | 0},10,${0.8 * k})`);
        g.addColorStop(1, `rgba(${120 + 100 * k | 0},10,0,0)`);
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(q.x, q.y, r, 0, Math.PI * 2); ctx.fill();
      }
      // the glass card reflects the fire
      const cd = card.current;
      if (cd) { const ar = area.current!.getBoundingClientRect(), cr = cd.getBoundingClientRect();
        cd.style.setProperty("--fx", `${p.x - (cr.left - ar.left)}px`); cd.style.setProperty("--fy", `${p.y - (cr.top - ar.top)}px`); cd.style.setProperty("--fa", String(heat * cfg.current.refl)); }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);
  const move = (e: React.PointerEvent) => { const r = area.current!.getBoundingClientRect(); const p = ptr.current; p.x = e.clientX - r.left; p.y = e.clientY - r.top; if (!p.in) { p.px = p.x; p.py = p.y; } p.in = true; };
  return (
    <div className="p-fire" ref={area} onPointerMove={move} onPointerEnter={move} onPointerLeave={() => { ptr.current.in = false; }} style={{ cursor: hide ? "none" : undefined }}>
      <div className="p-fire__card" ref={card}>
        <b>Play with fire</b>
        <p>Move the cursor around. Buttons catch small flames on their edges, and the glass card reflects the fire.</p>
        <div className="p-fire__row"><button type="button" className="p-fire__btn">Get started</button><button type="button" className="p-fire__btn line">Learn more</button></div>
      </div>
      <canvas ref={cv} aria-hidden="true" />
    </div>
  );
}

/* ================= Water Cursor: droplets fall and ripples spread from the pointer ================= */
export function WaterCursorPage() {
  const ring = useOpt("Ring size", 18), droplets = useOpt("Droplets", 140), refl = useOpt("Glass reflection", 0.35), hide = useFlag("Hide the normal cursor", true);
  const cv = useRef<HTMLCanvasElement>(null);
  const area = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const ptr = useRef({ x: 0, y: 0, px: 0, py: 0, in: false });
  const cfg = useRef({ ring, droplets, refl });
  cfg.current = { ring, droplets, refl };
  useEffect(() => {
    const c = cv.current!, ctx = c.getContext("2d")!;
    type D = { x: number; y: number; vx: number; vy: number; l: number; m: number; r: number };
    const drops: D[] = [];
    const rings: { x: number; y: number; l: number; m: number }[] = [];
    let raf = 0, last = performance.now(), heat = 0, since = 1;
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now; since += dt;
      const w = c.clientWidth, h = c.clientHeight, dpr = Math.min(2, devicePixelRatio || 1);
      if (c.width !== Math.round(w * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
      const p = ptr.current, R = cfg.current.ring;
      heat += ((p.in ? 1 : 0) - heat) * Math.min(1, dt * 8);
      if (p.in) {
        const dx = p.x - p.px, dy = p.y - p.py, dist = Math.hypot(dx, dy);
        if (since > 0.08) { rings.push({ x: p.x, y: p.y, l: 0, m: 0.85 }); since = 0; if (rings.length > 14) rings.shift(); }
        const budget = cfg.current.droplets;
        const n = Math.min(16, 3 + dist * 0.15);
        for (let i = 0; i < n && drops.length < budget; i++) {
          const a = Math.random() * Math.PI * 2;
          drops.push({ x: p.x + Math.cos(a) * R * Math.random(), y: p.y + Math.sin(a) * R * 0.4, vx: Math.cos(a) * (10 + dist * 0.4) + dx * 0.4, vy: 16 + Math.random() * 36 + Math.abs(dy) * 0.3, l: 0, m: 0.55 + Math.random() * 0.55, r: 2.4 + Math.random() * 3.4 });
        }
        p.px = p.x; p.py = p.y;
      }
      for (let i = rings.length - 1; i >= 0; i--) {
        const q = rings[i]; q.l += dt; if (q.l > q.m) { rings.splice(i, 1); continue; }
        const k = 1 - q.l / q.m;
        ctx.strokeStyle = `rgba(150,214,255,${0.55 * k})`; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(q.x, q.y, 6 + q.l * (40 + R), 0, Math.PI * 2); ctx.stroke();
      }
      ctx.globalCompositeOperation = "lighter";
      for (let i = drops.length - 1; i >= 0; i--) {
        const q = drops[i]; q.l += dt; if (q.l > q.m) { drops.splice(i, 1); continue; }
        q.vy += 140 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= 0.99;
        const k = 1 - q.l / q.m;
        const g = ctx.createRadialGradient(q.x - q.r * 0.2, q.y - q.r * 0.3, 0, q.x, q.y, q.r * 1.4);
        g.addColorStop(0, `rgba(245,252,255,${0.9 * k})`);
        g.addColorStop(0.35, `rgba(90,186,255,${0.75 * k})`);
        g.addColorStop(1, "rgba(16,70,160,0)");
        ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(q.x, q.y, q.r * 0.62, q.r * 1.15, 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalCompositeOperation = "source-over";
      const cd = card.current;
      if (cd) { const ar = area.current!.getBoundingClientRect(), cr = cd.getBoundingClientRect();
        cd.style.setProperty("--fx", `${p.x - (cr.left - ar.left)}px`); cd.style.setProperty("--fy", `${p.y - (cr.top - ar.top)}px`); cd.style.setProperty("--fa", String(heat * cfg.current.refl)); }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);
  const move = (e: React.PointerEvent) => { const r = area.current!.getBoundingClientRect(); const p = ptr.current; p.x = e.clientX - r.left; p.y = e.clientY - r.top; if (!p.in) { p.px = p.x; p.py = p.y; } p.in = true; };
  return (
    <div className="p-water" ref={area} onPointerMove={move} onPointerEnter={move} onPointerLeave={() => { ptr.current.in = false; }} style={{ cursor: hide ? "none" : undefined }}>
      <div className="p-water__card" ref={card}>
        <b>Play with water</b>
        <p>Move slowly and a ripple opens. Flick across the glass and the droplets splash, then fall.</p>
        <div className="p-water__row"><button type="button" className="p-water__btn">Dive in</button><button type="button" className="p-water__btn line">Stay dry</button></div>
      </div>
      <canvas ref={cv} aria-hidden="true" />
    </div>
  );
}

/* ================= Ice Cursor: crystals tumble away from the pointer and a frost mist settles ================= */
export function IceCursorPage() {
  const ring = useOpt("Ring size", 16), crystals = useOpt("Crystals", 90), refl = useOpt("Glass reflection", 0.4), hide = useFlag("Hide the normal cursor", true);
  const cv = useRef<HTMLCanvasElement>(null);
  const area = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const ptr = useRef({ x: 0, y: 0, px: 0, py: 0, in: false });
  const cfg = useRef({ ring, crystals, refl });
  cfg.current = { ring, crystals, refl };
  useEffect(() => {
    const c = cv.current!, ctx = c.getContext("2d")!;
    type S = { x: number; y: number; vx: number; vy: number; l: number; m: number; r: number; rot: number; spin: number; mist: boolean };
    const shards: S[] = [];
    let raf = 0, last = performance.now(), heat = 0;
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const w = c.clientWidth, h = c.clientHeight, dpr = Math.min(2, devicePixelRatio || 1);
      if (c.width !== Math.round(w * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
      const p = ptr.current, R = cfg.current.ring;
      heat += ((p.in ? 1 : 0) - heat) * Math.min(1, dt * 6);
      if (p.in) {
        const dx = p.x - p.px, dy = p.y - p.py, dist = Math.hypot(dx, dy);
        const cap = cfg.current.crystals;
        for (let i = 0; i < 6; i++) {
          const a = -Math.PI / 2 + (i / 6) * Math.PI * 2;
          ctx.fillStyle = `rgba(230,246,255,${0.35 + heat * 0.4})`;
          ctx.fillRect(p.x + Math.cos(a) * R - 1.2, p.y + Math.sin(a) * R - 1.2, 2.4, 2.4);
        }
        const n = Math.min(10, 2 + dist * 0.12);
        for (let i = 0; i < n && shards.length < cap; i++) {
          const a = Math.random() * Math.PI * 2;
          const mist = Math.random() < 0.28;
          shards.push({ x: p.x + Math.cos(a) * R * 0.3, y: p.y + Math.sin(a) * R * 0.3, vx: Math.cos(a) * (8 + dist * 0.25), vy: Math.sin(a) * 8 + 10, l: 0, m: mist ? 0.7 : 0.9 + Math.random() * 0.6, r: mist ? 10 + Math.random() * 8 : 3 + Math.random() * 4, rot: a, spin: (Math.random() - 0.5) * 5, mist });
        }
        p.px = p.x; p.py = p.y;
      }
      for (let i = shards.length - 1; i >= 0; i--) {
        const q = shards[i]; q.l += dt; if (q.l > q.m) { shards.splice(i, 1); continue; }
        q.vy += (q.mist ? 4 : 22) * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= 0.985; q.rot += q.spin * dt;
        const k = 1 - q.l / q.m;
        if (q.mist) {
          const g = ctx.createRadialGradient(q.x, q.y, 0, q.x, q.y, q.r);
          g.addColorStop(0, `rgba(236,246,255,${0.28 * k})`); g.addColorStop(1, "rgba(200,230,255,0)");
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, Math.PI * 2); ctx.fill();
          continue;
        }
        ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.rot);
        ctx.fillStyle = `rgba(244,250,255,${0.92 * k})`;
        ctx.fillRect(-q.r, -q.r * 0.22, q.r * 2, q.r * 0.44);
        ctx.fillStyle = `rgba(170,214,240,${0.8 * k})`;
        ctx.fillRect(-q.r * 0.22, -q.r, q.r * 0.44, q.r * 2);
        ctx.restore();
      }
      const cd = card.current;
      if (cd) { const ar = area.current!.getBoundingClientRect(), cr = cd.getBoundingClientRect();
        cd.style.setProperty("--fx", `${p.x - (cr.left - ar.left)}px`); cd.style.setProperty("--fy", `${p.y - (cr.top - ar.top)}px`); cd.style.setProperty("--fa", String(heat * cfg.current.refl)); }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);
  const move = (e: React.PointerEvent) => { const r = area.current!.getBoundingClientRect(); const p = ptr.current; p.x = e.clientX - r.left; p.y = e.clientY - r.top; if (!p.in) { p.px = p.x; p.py = p.y; } p.in = true; };
  return (
    <div className="p-ice" ref={area} onPointerMove={move} onPointerEnter={move} onPointerLeave={() => { ptr.current.in = false; }} style={{ cursor: hide ? "none" : undefined }}>
      <div className="p-ice__card" ref={card}>
        <b>Play with ice</b>
        <p>Crystals leave the pointer and tumble as they fall. A pale frost stays on the glass where you linger.</p>
        <div className="p-ice__row"><button type="button" className="p-ice__btn">Freeze</button><button type="button" className="p-ice__btn line">Thaw</button></div>
      </div>
      <canvas ref={cv} aria-hidden="true" />
    </div>
  );
}

/* ================= Wave Preloader: a blurred colour ribbon drifts over a counter ================= */
type Style = "Drift" | "Sway" | "Halo" | "Tide" | "Whirl" | "Smoke";
type Pt = [number, number];
const RIBBON: Record<Style, { strand: (f: number, u: number, t: number) => Pt; col: (f: number, u: number) => [number, number, number]; width: (u: number) => number }> = {
  Drift: {
    strand: (f, u, t) => { const a = -0.62 + Math.sin(t * 0.45) * 0.16; const L = 1.15; const x0 = -0.55 + Math.sin(t * 0.3) * 0.05, y0 = -0.62;
      const bend = 0.32 + Math.sin(t * 0.6 + u * 2) * 0.06; const w = (1 - u) * 0.62 + 0.1;
      const cx = x0 + u * L * Math.cos(a + 1.35) + Math.sin(u * Math.PI) * bend, cy = y0 + u * L * Math.sin(a + 1.35) * 0.95;
      const off = (f - 0.5) * w; return [cx + off * Math.cos(a) + Math.sin(t + f * 6) * 0.015, cy + off * Math.sin(a) + Math.cos(t * 0.8 + f * 5) * 0.015]; },
    col: (_f, u) => (u < 0.55 ? mix([30, 90, 255], [140, 110, 230], u / 0.55) : mix([200, 120, 200], [255, 150, 40], (u - 0.55) / 0.45)),
    width: (u) => 0.5 + u * 0.5,
  },
  Sway: {
    strand: (f, u, t) => [(u - 0.5) * 1.5, (f - 0.5) * 0.36 + Math.sin(u * 3 + t * 1.1) * 0.16 + Math.sin(t * 0.4) * 0.05],
    col: (f) => mix([255, 70, 170], [120, 80, 255], f), width: () => 1,
  },
  Halo: {
    strand: (f, u, t) => { const a = u * Math.PI * 2 + t * 0.3, r = 0.42 + (f - 0.5) * 0.22 + Math.sin(a * 3 + t) * 0.03; return [Math.cos(a) * r, Math.sin(a) * r]; },
    col: (f) => (f < 0.5 ? mix([40, 200, 120], [40, 120, 255], f * 2) : mix([40, 120, 255], [255, 210, 60], (f - 0.5) * 2)), width: () => 1,
  },
  Tide: {
    strand: (f, u, t) => [(u - 0.5) * 1.4, (f - 0.5) * 0.5 + Math.sin(u * 5 - t * 1.4 + f * 2) * 0.06],
    col: (f) => (f < 0.5 ? mix([255, 40, 30], [255, 120, 20], f * 2) : mix([255, 120, 20], [255, 220, 60], (f - 0.5) * 2)), width: () => 1,
  },
  Whirl: {
    strand: (f, u, t) => { const a = u * Math.PI * 3 + t * 0.8 + f * 0.6, r = 0.08 + u * 0.42; return [Math.cos(a) * r, Math.sin(a) * r]; },
    col: (_f, u) => mix([255, 220, 60], [40, 90, 255], u), width: () => 1,
  },
  Smoke: {
    strand: (f, u, t) => [(u - 0.5) * 1.3 + Math.sin(t * 0.3 + f) * 0.05, (f - 0.5) * 0.18 + Math.sin(u * 2.5 + t * 0.7 + f * 3) * 0.08],
    col: (f) => mix([150, 150, 156], [220, 220, 226], f), width: () => 1,
  },
};
function mix(a: number[], b: number[], k: number): [number, number, number] { const t = Math.max(0, Math.min(1, k)); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }

export function WavePreloaderPage() {
  const style = useOpt("Style", "Drift") as Style, light = useOpt<string>("Mode", "Dark") === "Light";
  const rSpeed = useOpt("Ripple speed", 1), rSize = useOpt("Ripple size", 1), dot = useOpt("Dot size", 2.5);
  const dots = useFlag("Dots near the pointer", true), counter = useFlag("Counter", true), bar = useFlag("Progress bar", true);
  const k = useSpeed();
  const cv = useRef<HTMLCanvasElement>(null);
  const [pct, setPct] = useState(0);
  const [done, setDone] = useState(false);
  const ptr = useRef({ x: -1, y: -1, s: 0 });
  const cfg = useRef({ style, rSpeed, rSize, dot, dots, light });
  cfg.current = { style, rSpeed, rSize, dot, dots, light };
  // the count runs 0 -> 100, fades out, then starts again
  useEffect(() => {
    let raf = 0, t0 = performance.now(), hold = 0;
    const dur = 3400 / k;
    const tick = (now: number) => {
      if (hold) { if (now - hold > 2200 / k) { hold = 0; t0 = now; setDone(false); } }
      else { const p = Math.min(1, (now - t0) / dur); const e = 1 - Math.pow(1 - p, 2.2); setPct(Math.round(e * 100)); if (p >= 1) { hold = now; setDone(true); } }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf);
  }, [k]);
  useEffect(() => {
    const c = cv.current!, ctx = c.getContext("2d")!;
    const off = document.createElement("canvas"), o = off.getContext("2d")!;
    let raf = 0; const t0 = performance.now();
    const frame = (now: number) => {
      const cf = cfg.current, rib = RIBBON[cf.style] ?? RIBBON.Drift;
      const t = ((now - t0) / 1000) * cf.rSpeed;
      const w = c.clientWidth, h = c.clientHeight, dpr = Math.min(2, devicePixelRatio || 1);
      if (c.width !== Math.round(w * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
      const q = 0.25, ow = Math.max(1, Math.round(w * q)), oh = Math.max(1, Math.round(h * q));
      if (off.width !== ow) { off.width = ow; off.height = oh; }
      o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, ow, oh);
      o.globalCompositeOperation = cf.light ? "multiply" : "lighter";
      const S = Math.min(w, h * 1.4) * 0.27 * cf.rSize * q, cx = ow * 0.52, cy = oh * 0.4;
      const p = ptr.current; ptr.current.s += ((p.x >= 0 ? 1 : 0) - p.s) * 0.08;
      const F = 22, U = 48;
      for (let fi = 0; fi < F; fi++) {
        const f = fi / (F - 1);
        o.beginPath();
        for (let ui = 0; ui <= U; ui++) {
          const u = ui / U; const [nx, ny] = rib.strand(f, u, t);
          let x = cx + nx * S, y = cy + ny * S;
          if (p.s > 0.01) { const px = p.x * q, py = p.y * q, dx = x - px, dy = y - py, d = Math.hypot(dx, dy) + 0.001, R = 40 * q * cf.rSize * 2;
            if (d < R) { const push = (1 - d / R) ** 2 * R * 0.45 * p.s; x += (dx / d) * push; y += (dy / d) * push; } }
          if (ui === 0) o.moveTo(x, y); else o.lineTo(x, y);
        }
        const [r, g, b] = rib.col(f, 0.5);
        const grad = o.createLinearGradient(cx + rib.strand(f, 0, t)[0] * S, cy + rib.strand(f, 0, t)[1] * S, cx + rib.strand(f, 1, t)[0] * S, cy + rib.strand(f, 1, t)[1] * S);
        for (const u of [0, 0.35, 0.7, 1]) { const [cr, cg, cb] = rib.col(f, u); grad.addColorStop(u, `rgba(${cr | 0},${cg | 0},${cb | 0},${cf.light ? 0.5 : 0.32})`); }
        o.strokeStyle = cf.style === "Drift" ? grad : `rgba(${r | 0},${g | 0},${b | 0},${cf.light ? 0.45 : 0.3})`;
        o.lineWidth = Math.max(0.6, S * 0.035 * rib.width(f)); o.lineCap = "round"; o.stroke();
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
      ctx.filter = `blur(${Math.round(Math.min(w, h) * 0.022)}px)`; ctx.drawImage(off, 0, 0, w, h); ctx.filter = "none";
      if (cf.dots && p.x >= 0) {
        ctx.fillStyle = cf.light ? "rgba(29,29,31,.55)" : "rgba(242,240,234,.7)";
        const G = 14; for (let gx = Math.floor((p.x - 90) / G) * G; gx < p.x + 90; gx += G) for (let gy = Math.floor((p.y - 90) / G) * G; gy < p.y + 90; gy += G) {
          const d = Math.hypot(gx - p.x, gy - p.y); if (d > 90) continue; const s = cf.dot * (1 - d / 90) * p.s; if (s < 0.2) continue;
          ctx.beginPath(); ctx.arc(gx + Math.sin(t * 2 + gy) * 1.5, gy + Math.cos(t * 2 + gx) * 1.5, s / 2, 0, Math.PI * 2); ctx.fill(); }
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame); return () => cancelAnimationFrame(raf);
  }, []);
  const status = pct < 40 ? "PREPARING INTERFACE" : pct < 80 ? "LOADING CONTENT" : "ALMOST THERE";
  return (
    <div className={`p-wave ${light ? "light" : ""} ${done ? "done" : ""}`} role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Loading"
      onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); ptr.current.x = e.clientX - r.left; ptr.current.y = e.clientY - r.top; }} onPointerLeave={() => { ptr.current.x = -1; }}>
      <canvas ref={cv} aria-hidden="true" />
      <div className="p-wave__foot">
        {counter && <span className="p-wave__count">{String(pct).padStart(3, "0")}<sup>%</sup></span>}
        <span className="p-wave__status">{status}</span>
        {bar && <span className="p-wave__bar"><i style={{ transform: `scaleX(${pct / 100})` }} /></span>}
      </div>
    </div>
  );
}

/* ================= Web Loader: dots roam, strings stretch between near neighbours ================= */
export function Web({ v }: { v: Variant }) {
  const colour = useOpt("Colour", ""), size = useOpt("Loader size", 200), dotS = useOpt("Dot size", 1), thick = useOpt("String thickness", 1), alpha = useOpt("String opacity", 0.5);
  const speed = useOpt("Animation speed", 2.2), rnd = useOpt("Randomness", 1), mov = useOpt("Movement", 1.2);
  const tension = useOpt("Tension", 1), elastic = useOpt("Elasticity", 1), stiff = useOpt("Stiffness", 1), damp = useOpt("Damping", 1);
  const cv = useRef<HTMLCanvasElement>(null);
  const cfg = useRef({ colour, dotS, thick, alpha, speed, rnd, mov, tension, elastic, stiff, damp });
  cfg.current = { colour, dotS, thick, alpha, speed, rnd, mov, tension, elastic, stiff, damp };
  useEffect(() => {
    const c = cv.current!, ctx = c.getContext("2d")!, dpr = Math.min(2, devicePixelRatio || 1);
    c.width = size * dpr; c.height = size * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const N = 58, R = size * 0.4, cx = size / 2, cy = size / 2;
    const nodes = Array.from({ length: N }, (_, i) => { const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * R; const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.92; return { x, y, hx: x, hy: y, vx: 0, vy: 0, big: i < 9, ph: Math.random() * 10 }; });
    let raf = 0, t = 0, last = performance.now();
    const frame = (now: number) => {
      const cf = cfg.current; const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt * cf.speed * 0.45;
      ctx.clearRect(0, 0, size, size);
      const kS = 0.03 * cf.stiff, kT = 0.05 * cf.tension, dmp = Math.max(0.6, Math.min(0.97, 1 - 0.12 * cf.damp)), el = cf.elastic;
      for (const n of nodes) {
        if (n.big) { const tx = n.hx + Math.cos(t * (0.9 + n.ph * 0.05) + n.ph) * R * 0.2 * cf.mov * (0.6 + 0.4 * cf.rnd * Math.sin(n.ph * 3)), ty = n.hy + Math.sin(t * (1.1 + n.ph * 0.04) + n.ph * 1.7) * R * 0.18 * cf.mov;
          n.vx += (tx - n.x) * kS * 1.4; n.vy += (ty - n.y) * kS * 1.4; }
        else { n.vx += (n.hx - n.x) * kS; n.vy += (n.hy - n.y) * kS;
          for (const b of nodes) if (b.big) { const dx = b.x - n.x, dy = b.y - n.y, d = Math.hypot(dx, dy); if (d < size * 0.2 && d > 0.1) { n.vx += (dx / d) * kT * el; n.vy += (dy / d) * kT * el; } } }
        n.vx *= dmp; n.vy *= dmp; n.x += n.vx; n.y += n.vy;
      }
      const ink = cf.colour || "#F5F5F7";
      ctx.strokeStyle = ink; ctx.lineWidth = 0.6 * cf.thick;
      const lim = size * 0.27;
      for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) { const a = nodes[i], b = nodes[j], d = Math.hypot(a.x - b.x, a.y - b.y); if (d < lim) { ctx.globalAlpha = Math.min(1, (1 - d / lim) * cf.alpha * 2); ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); } }
      ctx.globalAlpha = 1;
      for (const n of nodes) { const r = (n.big ? 3.6 : 1.2) * cf.dotS * (size / 200); ctx.beginPath(); ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
        if (n.big && v === "bordered") { ctx.fillStyle = "#0D0D0F"; ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = ink; ctx.stroke(); ctx.lineWidth = 0.6 * cf.thick; } else { ctx.fillStyle = ink; ctx.fill(); } }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame); return () => cancelAnimationFrame(raf);
  }, [size, v]);
  return <canvas ref={cv} className="p-web" style={{ width: size, height: size }} role="progressbar" aria-label="Loading" />;
}
export function WebLoaderPage() { return <Pair>{(v) => <Web v={v} />}</Pair>; }

/* ================= Glass Tab Bar: frosted bar over a photo, a mercury bead floats to the hovered tab ================= */
const GTABS: [string, React.ReactNode][] = [
  ["Home", <path key="h" d="M4.5 10.5 12 4.5l7.5 6V19a1 1 0 0 1-1 1h-4v-5h-5v5h-4a1 1 0 0 1-1-1z" />],
  ["Sleep", <path key="s" d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5Z" />],
  ["Nutrition", <path key="n" d="M6 18c0-7 4.5-11.5 13-12.5-1 8.5-5.5 12.5-13 12.5Zm0 0 6.5-6.5" />],
  ["Activity", <path key="a" d="M3 12h4l2.5-6 5 12 2.5-6h4" />],
];
export function GlassTabBarPage() {
  const refr = useOpt("Refraction", 100), fringe = useOpt("Colour fringe", 48), frost = useOpt("Frost", 0), rim = useOpt("Rim light", 80), angle = useOpt("Light angle", -45);
  const magnet = useOpt("Magnetism", 0.3), float = useFlag("Float toward the cursor", true);
  const k = useSpeed();
  const [sel, setSel] = useState(2);
  const [hov, setHov] = useState<number | null>(null);
  const nav = useRef<HTMLElement>(null);
  const bx = useMotionValue(0);
  const sx = useSpring(bx, { stiffness: 260 * k * k, damping: 22 * k, mass: 0.9 });
  const vel = useTransform(() => sx.getVelocity());
  const stretch = useTransform(vel, (v) => 1 + Math.min(0.35, Math.abs(v) / 2400));
  const squash = useTransform(stretch, (s) => 1 / Math.sqrt(s));
  const tabX = (i: number) => { const el = nav.current?.querySelectorAll<HTMLElement>(".p-gtb__tab")[i]; return el ? el.offsetLeft + el.offsetWidth / 2 : 0; };
  useEffect(() => { bx.jump(tabX(sel)); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const shown = hov !== null;
  return (
    <div className="p-gtb" style={{ "--fringe": fringe / 48, "--rim": rim / 100, "--ang": `${angle}deg`, "--frost": `${frost}px`, "--refr": refr / 100 } as React.CSSProperties}>
      <nav className="p-gtb__bar" ref={nav} aria-label="Tabs"
        onPointerMove={(e) => { if (hov === null) return; const r = nav.current!.getBoundingClientRect(); const px = e.clientX - r.left, tx = tabX(hov); bx.set(float ? tx + (px - tx) * (1 - Math.min(1, magnet * 2.4)) * 0.5 : tx); }}
        onPointerLeave={() => { setHov(null); bx.set(tabX(sel)); }}>
        <span className="p-gtb__sheen" aria-hidden="true" />
        <motion.span className="p-gtb__bead" aria-hidden="true" style={{ x: sx, scaleX: stretch, scaleY: squash }} initial={false} animate={{ opacity: shown ? 1 : 0, scale: shown ? 1 : 0.55 }} transition={{ type: "spring", stiffness: 420 * k * k, damping: 24 * k }}>
          <i /><b className="l" /><b className="r" />
        </motion.span>
        {GTABS.map(([n, ic], i) => (
          <button key={n} type="button" className="p-gtb__tab" aria-current={sel === i ? "page" : undefined} onPointerEnter={() => { setHov(i); bx.set(tabX(i)); }} onFocus={() => { setHov(i); bx.set(tabX(i)); }} onBlur={() => setHov(null)} onClick={() => setSel(i)}>
            <svg viewBox="0 0 24 24" aria-hidden="true">{ic}</svg><span>{n}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}

/* ================= Magnetic Smear: cards lean after the pointer and smear while they move ================= */
const SMEAR = [
  { src: "/media/highland.jpg", title: "Above the Clouds", place: "Unsplash" },
  { src: "/media/alpine.jpg", title: "High Peaks", place: "Unsplash" },
  { src: "/media/bali.jpg", title: "Lake Temple", place: "Bali" },
];
function SmearCard({ pic, live, dark }: { pic: (typeof SMEAR)[number]; live: boolean; dark: boolean }) {
  const x = useMotionValue(0), y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 170, damping: 15 }), sy = useSpring(y, { stiffness: 170, damping: 15 });
  const rot = useTransform(sx, [-40, 40], [-4, 4]);
  const vx = useTransform(() => sx.getVelocity()), vy = useTransform(() => sy.getVelocity());
  const blur = useTransform(() => { const v = Math.hypot(vx.get(), vy.get()); return v < 20 ? "none" : `blur(${Math.min(5, v / 160).toFixed(2)}px)`; });
  const ghostX = useTransform(vx, (v) => Math.max(-26, Math.min(26, -v / 22)));
  const ghostY = useTransform(vy, (v) => Math.max(-18, Math.min(18, -v / 22)));
  return (
    <motion.span className={`p-ms__card ${dark ? "dark" : ""}`} style={{ x: sx, y: sy, rotate: rot }}
      onPointerMove={(e) => { if (!live) return; const r = e.currentTarget.getBoundingClientRect(); x.set((e.clientX - r.left - r.width / 2) * 0.22); y.set((e.clientY - r.top - r.height / 2) * 0.16); }}
      onPointerLeave={() => { x.set(0); y.set(0); }}>
      <motion.img className="p-ms__ghost" src={pic.src} alt="" draggable={false} style={{ x: ghostX, y: ghostY, filter: blur }} />
      <motion.img src={pic.src} alt="" draggable={false} style={{ filter: blur }} />
      <span className="p-ms__text"><span className="p-ms__title">{pic.title}</span><span className="p-ms__place">{pic.place}</span><button type="button" className="p-ms__cta" tabIndex={live ? 0 : -1}>Let’s explore</button></span>
    </motion.span>
  );
}
export function MagneticSmearPage() {
  const [i, setI] = useState(0);
  const [single, setSingle] = useState(false);
  const [dark, setDark] = useState(false);
  const pos = (k: number) => ((k - i + 4) % 3) - 1; // -1 left, 0 centre, 1 right
  return (
    <div className="p-ms">
      <div className="p-ms__gallery">
        {SMEAR.map((p, k) => { const at = pos(k); if (single && at !== 0) return null; return (
          <motion.span key={p.src} className="p-ms__slot" initial={false} animate={{ x: at * 132, scale: at ? 0.78 : 1, zIndex: at ? 1 : 2, opacity: 1, filter: at ? "brightness(.86)" : "brightness(1)" }}
            transition={{ duration: 0.62, ease: [0.22, 0.9, 0.24, 1] }} onClick={() => at && setI(k)}>
            <SmearCard pic={p} live={at === 0} dark={dark} />
          </motion.span>); })}
        <span className="p-ms__arrows">
          <button type="button" className="p-ms__arrow" aria-label="Previous" onClick={() => setI((i + 2) % 3)}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3.5 5.5 8l4.5 4.5" /></svg></button>
          <button type="button" className="p-ms__arrow" aria-label="Next" onClick={() => setI((i + 1) % 3)}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3.5 10.5 8 6 12.5" /></svg></button>
        </span>
      </div>
      <div className="p-ms__bar">
        <MiniSeg opts={["Gallery", "Single"]} on={single ? 1 : 0} set={(n) => setSingle(n === 1)} />
        <MiniSeg opts={["Light", "Dark"]} on={dark ? 1 : 0} set={(n) => setDark(n === 1)} />
      </div>
    </div>
  );
}
function MiniSeg({ opts, on, set }: { opts: string[]; on: number; set: (n: number) => void }) {
  return (
    <span className="p-ms__switch" role="group">
      {opts.map((o, n) => (<button key={o} type="button" aria-pressed={on === n} onClick={() => set(n)}>{on === n && <motion.i layoutId={`ms-${opts[0]}`} className="p-ms__pill" transition={{ type: "spring", stiffness: 500, damping: 34 }} />}<span>{o}</span></button>))}
    </span>
  );
}

/* ================= Liquid Gallery: the next picture washes in behind a curved glass edge ================= */
export function LiquidGalleryPage() {
  const shape = useOpt<string>("Shape", "Square"), radius = useOpt("Rounded corners", 28), edge = useOpt("Thickness of the glass edge", 1), split = useOpt("Colour split when moving fast", 1);
  const bounce = useOpt("Bounce when it settles", 0.35), every = useOpt("Plays by itself every", 0), dropOn = useFlag("Glass drop under the pointer", true), dropSize = useOpt("Size of the drop", 150);
  const pics = [1, 2, 3].map((n, k) => ({ src: useOpt(`Picture ${n}`, ["/media/highland.jpg", "/media/alpine.jpg", "/media/bali.jpg"][k]), title: useOpt(`Title ${n}`, ["Above the Clouds", "High Peaks", "Lake Temple"][k]) })); // eslint-disable-line react-hooks/rules-of-hooks
  const places = ["Unsplash", "Unsplash", "Bali"];
  const k = useSpeed();
  const [i, setI] = useState(0);
  const [next, setNext] = useState<{ to: number; dir: 1 | -1 } | null>(null);
  const prog = useMotionValue(0);
  const box = useRef<HTMLDivElement>(null);
  const [dim, setDim] = useState({ w: 520, h: 520 });
  const [drop, setDrop] = useState<{ x: number; y: number } | null>(null);
  const dragX = useRef<number | null>(null);
  const W = shape === "Wide" ? 640 : shape === "Portrait" ? 420 : 520, H = shape === "Wide" ? 400 : 520;
  useEffect(() => { const m = () => box.current && setDim({ w: box.current.offsetWidth, h: box.current.offsetHeight }); m(); const ro = new ResizeObserver(m); if (box.current) ro.observe(box.current); return () => ro.disconnect(); }, []);
  const go = (to: number, dir: 1 | -1) => {
    if (next) return; const t = (to + 3) % 3; setNext({ to: t, dir }); prog.set(0);
    animate(prog, 1, { type: "spring", stiffness: 70 * k * k, damping: (18 - bounce * 12) * k, mass: 1, restDelta: 0.002, onComplete: () => { setI(t); setNext(null); prog.set(0); } });
  };
  useEffect(() => { if (!every) return; const t = setInterval(() => go(i + 1, 1), every * 1000); return () => clearInterval(t); });
  // the moving edge is a curve; the new picture shows on one side of it
  const path = useTransform(prog, (p) => {
    const { w, h } = dim; const dir = next?.dir ?? 1; const pp = Math.min(1.08, p);
    const base = dir === 1 ? w * (1.1 - pp * 1.3) : w * (-0.1 + pp * 1.3);
    const bulge = Math.sin(Math.min(1, pp) * Math.PI) * w * 0.22 * dir;
    const c = base - bulge;
    return dir === 1 ? `M${w + 2},-2 L${base},-2 Q${c},${h / 2} ${base},${h + 2} L${w + 2},${h + 2} Z` : `M-2,-2 L${base},-2 Q${c},${h / 2} ${base},${h + 2} L-2,${h + 2} Z`;
  });
  const rimPath = useTransform(path, (d) => d.split(" L")[1] ? "M" + d.split(" L")[1].split(" L")[0] : "");
  const fid = "lgx" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const pic = pics[i], np = next ? pics[next.to] : null;
  return (
    <div className="p-lg" ref={box} style={{ width: W, height: H, borderRadius: radius }}
      onPointerMove={(e) => { const r = box.current!.getBoundingClientRect(); if (dropOn) setDrop({ x: e.clientX - r.left, y: e.clientY - r.top }); if (dragX.current !== null && Math.abs(e.clientX - dragX.current) > 50) { go(i + (e.clientX < dragX.current ? 1 : -1), e.clientX < dragX.current ? 1 : -1); dragX.current = null; } }}
      onPointerLeave={() => { setDrop(null); dragX.current = null; }} onPointerDown={(e) => { dragX.current = e.clientX; }} onPointerUp={() => { dragX.current = null; }}>
      <img className="p-lg__img" src={pic.src} alt={pic.title} draggable={false} />
      {np && (
        <svg className="p-lg__wash" viewBox={`0 0 ${dim.w} ${dim.h}`} aria-hidden="true">
          <defs><clipPath id={fid}><motion.path d={path} /></clipPath>
            <filter id={fid + "f"} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={1.2 * edge} /></filter></defs>
          <image href={np.src} width={dim.w} height={dim.h} preserveAspectRatio="xMidYMid slice" clipPath={`url(#${fid})`} />
          {split > 0 && <motion.path d={rimPath} fill="none" stroke="rgba(255,60,60,.55)" strokeWidth={3 * edge} transform={`translate(${-3 * split} 0)`} filter={`url(#${fid}f)`} />}
          {split > 0 && <motion.path d={rimPath} fill="none" stroke="rgba(60,140,255,.55)" strokeWidth={3 * edge} transform={`translate(${3 * split} 0)`} filter={`url(#${fid}f)`} />}
          <motion.path d={rimPath} fill="none" stroke="rgba(255,255,255,.95)" strokeWidth={5 * edge} filter={`url(#${fid}f)`} />
          <motion.path d={rimPath} fill="none" stroke="rgba(255,255,255,.35)" strokeWidth={22 * edge} style={{ filter: "blur(6px)" }} />
        </svg>
      )}
      <AnimatePresence>
        {drop && (<motion.span className="p-lg__drop" initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1, left: drop.x, top: drop.y }} exit={{ opacity: 0, scale: 0.6 }}
          transition={{ type: "spring", stiffness: 320, damping: 26 }} style={{ width: dropSize, height: dropSize, marginLeft: -dropSize / 2, marginTop: -dropSize / 2 }} aria-hidden="true" />)}
      </AnimatePresence>
      <div className="p-lg__cap">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span key={(np ?? pic).title} className="p-lg__t" initial={{ opacity: 0, y: 8, filter: "blur(4px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0, y: -4, filter: "blur(4px)" }} transition={{ duration: 0.28 }}>
            <b>{(np ?? pic).title}</b><span>{places[next ? next.to : i]}</span>
          </motion.span>
        </AnimatePresence>
        <span className="p-lg__dots">{pics.map((p, n) => (<button key={n} type="button" aria-label={`Show ${p.title}`} aria-current={(next ? next.to : i) === n} onClick={() => n !== i && go(n, n > i ? 1 : -1)}><motion.i animate={{ width: (next ? next.to : i) === n ? 16 : 5, opacity: (next ? next.to : i) === n ? 1 : 0.55 }} /></button>))}</span>
      </div>
      <button type="button" className="p-lg__nav l" aria-label="Previous picture" onClick={() => go(i - 1, -1)}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3.5 5.5 8l4.5 4.5" /></svg></button>
      <button type="button" className="p-lg__nav r" aria-label="Next picture" onClick={() => go(i + 1, 1)}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3.5 10.5 8 6 12.5" /></svg></button>
    </div>
  );
}

/* ================= Site Loader: a full-screen preloader, inline spinners and skeleton placeholders ================= */
/** A ring spinner for buttons, rows and cards. */
export function Spinner({ size = 20, label = "Loading" }: { size?: number; label?: string }) {
  return (
    <span className="p-ring" role="status" aria-label={label} style={{ width: size, height: size }}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><circle className="p-ring__track" cx="12" cy="12" r="9.5" /><circle className="p-ring__arc" cx="12" cy="12" r="9.5" pathLength={100} /></svg>
    </span>
  );
}
/** Three dots that take turns, for "typing" or "syncing". */
export function Dots({ label = "Loading" }: { label?: string }) {
  return (<span className="p-dots" role="status" aria-label={label}><i /><i /><i /></span>);
}
/** A placeholder bar with a soft shimmer. */
export function Skel({ w = "100%", h = 12, r = 6 }: { w?: number | string; h?: number; r?: number }) {
  return <span className="p-skel" aria-hidden="true" style={{ width: w, height: h, borderRadius: r }} />;
}
/** Progress that eases toward 100% over `ms`, slowing near the end like a real page load. */
export function useLoadProgress(run: number, ms: number) {
  const [pct, setPct] = useState(0);
  useEffect(() => {
    let raf = 0; const t0 = performance.now(); setPct(0);
    const tick = (now: number) => { const p = Math.min(1, (now - t0) / ms); const e = p < 0.8 ? (p / 0.8) * 0.9 : 0.9 + ((p - 0.8) / 0.2) * 0.1; setPct(Math.round(e * 100)); if (p < 1) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf);
  }, [run, ms]);
  return pct;
}
/** The full-screen cover: brand mark, a counter, a bar and a status line. Covers its nearest positioned parent. */
export function Preloader({ v, pct, brand, messages, mark }: { v: Variant; pct: number; brand: string; messages: string[]; mark: string }) {
  const outer = useContext(OptsCtx);
  const accent = String(outer["Colour"] ?? "");
  const ink = v === "filled" ? (accent && accent !== "#F5B800" ? "#FFFFFF" : "#1D1D1F") : (accent || "#F5F5F7");
  const msg = messages.length ? messages[Math.min(messages.length - 1, Math.floor((pct / 100) * messages.length))] : "";
  return (
    <motion.div className={`p-pre ${v}`} role="progressbar" aria-label={`Loading ${brand}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}
      initial={{ opacity: 1 }} exit={{ clipPath: "inset(0 0 100% 0)", transition: { duration: 0.6, ease: [0.7, 0, 0.2, 1] } }} style={{ clipPath: "inset(0 0 0% 0)" }}>
      <div className="p-pre__mark">
        {mark === "Web" && <OptsCtx.Provider value={{ ...outer, "Loader size": 84, Colour: ink }}><Web v={v} /></OptsCtx.Provider>}
        {mark === "Ring" && <Spinner size={44} label={`Loading ${brand}`} />}
        <b className="p-pre__brand">{brand}</b>
      </div>
      <div className="p-pre__foot">
        <span className="p-pre__count">{pct}<sup>%</sup></span>
        <span className="p-pre__msg">{msg}</span>
        <span className="p-pre__bar"><motion.i animate={{ scaleX: pct / 100 }} transition={{ type: "spring", stiffness: 220, damping: 30 }} /></span>
      </div>
    </motion.div>
  );
}
const splitList = (s: string) => s.split(",").map((x) => x.trim()).filter(Boolean);
function FullScreenLoad({ v }: { v: Variant }) {
  const brand = useOpt("Brand", "DUI"), messages = splitList(useOpt("Messages", "Loading fonts, Fetching data, Almost there")), mark = useOpt<string>("Mark", "Web");
  const k = useSpeed(), ms = useOpt("Load time", 2400) / k;
  const [run, setRun] = useState(0);
  const pct = useLoadProgress(run, ms);
  const [shown, setShown] = useState(true);
  useEffect(() => { setShown(true); }, [run]);
  useEffect(() => { if (pct >= 100) { const t = setTimeout(() => setShown(false), 260); return () => clearTimeout(t); } }, [pct]);
  return (
    <div className="p-sl">
      <div className="p-sl__frame">
        <div className="p-sl__site" aria-hidden={shown}>
          <div className="p-sl__nav"><b>{brand}</b><span /><span /><span /></div>
          <motion.h4 initial={false} animate={{ opacity: shown ? 0 : 1, y: shown ? 12 : 0 }} transition={{ delay: 0.25, type: "spring", stiffness: 260, damping: 26 }}>Your site is ready.</motion.h4>
          <motion.p initial={false} animate={{ opacity: shown ? 0 : 1, y: shown ? 12 : 0 }} transition={{ delay: 0.35, type: "spring", stiffness: 260, damping: 26 }}>Everything loaded in the background while the cover held the stage.</motion.p>
          <div className="p-sl__tiles"><i /><i /><i /></div>
        </div>
        <AnimatePresence>{shown && <Preloader key={run} v={v} pct={pct} brand={brand} messages={messages} mark={mark} />}</AnimatePresence>
      </div>
      <button type="button" className={`p-btn p-sl__again ${v}`} onClick={() => setRun((r) => r + 1)}>Replay</button>
    </div>
  );
}
function SpinnerSet({ v }: { v: Variant }) {
  const k = useSpeed(), ms = useOpt("Load time", 2400) / k;
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const go = () => { if (busy) return; setBusy(true); setDone(false); setTimeout(() => { setBusy(false); setDone(true); setTimeout(() => setDone(false), 1400); }, ms * 0.7); };
  return (
    <div className="p-sl p-sl--set">
      <div className="p-sl__row"><Spinner size={16} /><Spinner size={24} /><Spinner size={36} /><Dots /></div>
      <button type="button" className={`p-btn p-sl__load ${v}`} onClick={go} aria-busy={busy}>
        {busy ? <><Spinner size={16} label="Loading more" /><span>Loading</span></> : <span>{done ? "Loaded 24 more" : "Load more"}</span>}
      </button>
      <div className={`p-sl__status ${v}`}><Spinner size={14} label="Syncing" /><span>Syncing 3 changes</span></div>
    </div>
  );
}
function SkeletonCard({ v }: { v: Variant }) {
  const k = useSpeed(), ms = useOpt("Load time", 2400) / k, shimmer = useFlag("Shimmer", true);
  const [run, setRun] = useState(0);
  const [ready, setReady] = useState(false);
  useEffect(() => { setReady(false); const t = setTimeout(() => setReady(true), ms); return () => clearTimeout(t); }, [run, ms]);
  return (
    <div className="p-sl">
      <div className={`p-skc ${v}`} data-shimmer={shimmer} aria-busy={!ready}>
        <AnimatePresence mode="wait" initial={false}>
          {ready ? (
            <motion.div key="c" className="p-skc__in" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <div className="p-skc__head"><span className="p-skc__av">AK</span><div><b>Asha Kapoor</b><small>Shift lead · 6 min ago</small></div></div>
              <div className="p-skc__img" />
              <p>Opening checklist done. Fridge logs are in, and the float is counted.</p>
            </motion.div>
          ) : (
            <motion.div key="s" className="p-skc__in" exit={{ opacity: 0 }}>
              <div className="p-skc__head"><Skel w={36} h={36} r={18} /><div className="p-skc__lines"><Skel w={120} h={11} /><Skel w={80} h={9} /></div></div>
              <Skel h={108} r={12} />
              <div className="p-skc__lines"><Skel h={10} /><Skel w="72%" h={10} /></div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <button type="button" className={`p-btn p-sl__again ${v}`} onClick={() => setRun((r) => r + 1)}>Reload</button>
    </div>
  );
}
function SiteLoad({ v }: { v: Variant }) {
  const type = useOpt<string>("Type", "Full screen");
  if (type === "Spinner") return <SpinnerSet v={v} />;
  if (type === "Skeleton") return <SkeletonCard v={v} />;
  return <FullScreenLoad v={v} />;
}
export function SiteLoaderPage() { return <Pair>{(v) => <SiteLoad v={v} />}</Pair>; }
