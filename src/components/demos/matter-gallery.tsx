"use client";
import { useEffect, useRef, useState } from "react";
import { useOpt, type DemoProps } from "./shared";

/* Five galleries in the liquid-gallery frame. Each one changes picture a different way:
   a hard slab, a cloud of gas, a rising vapor, a woven texture, or beads of moisture. */

type Matter = "solid" | "gaseous" | "vapor" | "texture" | "moisture";
type Shot = {
  ctx: CanvasRenderingContext2D; w: number; h: number; t: number; p: number; dir: 1 | -1;
  px: number; py: number; tune: number; a: CanvasImageSource; b: CanvasImageSource | null;
};

function cover(ctx: CanvasRenderingContext2D, img: CanvasImageSource, w: number, h: number, ox = 0, oy = 0) {
  const iw = (img as HTMLImageElement).naturalWidth || w;
  const ih = (img as HTMLImageElement).naturalHeight || h;
  const ir = iw / ih, r = w / h;
  let dw = w, dh = h;
  if (ir > r) dw = h * ir; else dh = w / ir;
  ctx.drawImage(img, (w - dw) / 2 + ox, (h - dh) / 2 + oy, dw, dh);
}

function drawSolid(s: Shot) {
  const { ctx, w, h, p, dir, tune, a, b, px, py } = s;
  cover(ctx, a, w, h);
  if (b && p > 0 && p < 1) {
    const cut = dir > 0 ? w * (1 - p) : w * p;
    ctx.save();
    ctx.beginPath();
    ctx.rect(dir > 0 ? cut : 0, 0, dir > 0 ? w - cut : cut, h);
    ctx.clip();
    cover(ctx, b, w, h);
    ctx.restore();
    const bar = 7 * tune;
    ctx.fillStyle = "#141416";
    ctx.fillRect(cut - bar, 0, bar * 2, h);
    ctx.fillStyle = "#f4f5f7";
    ctx.fillRect(cut - 1, 0, 2, h);
  } else {
    ctx.strokeStyle = "#141416";
    ctx.lineWidth = 10;
    ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.strokeStyle = "rgb(255 255 255 / .85)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(14, 14, w - 28, h - 28);
  }
  if (px >= 0) {
    const x = px * w, y = py * h, s0 = 14 * tune;
    ctx.fillStyle = "#f4f5f7";
    ctx.fillRect(x - s0 / 2, y - s0 / 2, s0, s0);
    ctx.strokeStyle = "#141416";
    ctx.lineWidth = 2;
    ctx.strokeRect(x - s0 / 2, y - s0 / 2, s0, s0);
  }
}

function drawGaseous(s: Shot) {
  const { ctx, w, h, t, p, tune, a, b, px } = s;
  if (b && p > 0) { ctx.save(); ctx.globalAlpha = Math.min(1, p * 1.15); ctx.filter = `blur(${(1 - p) * 16}px)`; cover(ctx, b, w, h); ctx.filter = "none"; ctx.restore(); }
  ctx.save();
  ctx.globalAlpha = 1 - p * 0.92;
  cover(ctx, a, w, h);
  ctx.restore();
  ctx.save();
  ctx.globalCompositeOperation = "destination-out";
  const n = 16;
  for (let i = 0; i < n; i++) {
    const ang = t * 0.35 + i * 1.7;
    const rise = ((t * (18 + tune * 10) + i * 37) % (h + 80)) / (h + 80);
    const x = (px >= 0 && i % 3 === 0 ? px * w : w * (0.15 + 0.7 * ((i * 0.37) % 1))) + Math.sin(ang) * 24;
    const y = h * (1.05 - rise);
    const rad = (28 + (i % 5) * 16) * (0.7 + tune * 0.45) * (0.55 + p);
    const g = ctx.createRadialGradient(x, y, rad * 0.2, x, y, rad);
    g.addColorStop(0, "rgba(0,0,0,.55)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, 7);
    ctx.fill();
  }
  ctx.restore();
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < 8; i++) {
    const y = h - ((t * 22 + i * 48) % (h + 40));
    const x = (i / 7) * w + Math.sin(t + i) * 16;
    const g = ctx.createRadialGradient(x, y, 0, x, y, 36 * tune);
    g.addColorStop(0, "rgba(210,220,235,.18)");
    g.addColorStop(1, "rgba(210,220,235,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, 36 * tune, 0, 7);
    ctx.fill();
  }
  ctx.restore();
}

function drawVapor(s: Shot) {
  const { ctx, w, h, t, p, tune, a, b, px } = s;
  cover(ctx, a, w, h);
  if (b && p > 0) {
    const cols = 28;
    for (let i = 0; i < cols; i++) {
      const x = (i / cols) * w;
      const wobble = Math.sin(i * 0.9 + t * 2.2) * h * 0.06 * tune;
      const top = h * (1 - p) + wobble;
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, top, w / cols + 1, h - top + 2);
      ctx.clip();
      cover(ctx, b, w, h);
      ctx.restore();
    }
  }
  ctx.save();
  for (let i = 0; i < 9; i++) {
    const x0 = ((i / 9) * w + (px >= 0 ? (px * w - w / 2) * 0.15 : 0) + Math.sin(t * 0.6 + i) * 10);
    const y0 = h - ((t * (26 + tune * 18) + i * 40) % (h + 30));
    ctx.beginPath();
    ctx.moveTo(x0, y0 + 50);
    ctx.bezierCurveTo(x0 + 16, y0 + 20, x0 - 18, y0 + 8, x0 + Math.sin(t + i) * 8, y0);
    ctx.strokeStyle = `rgba(236,246,255,${0.55 + p * 0.25})`;
    ctx.lineWidth = 2.4 + (i % 3);
    ctx.stroke();
  }
  ctx.restore();
}

function drawTexture(s: Shot) {
  const { ctx, w, h, t, p, tune, a, b, py } = s;
  const step = Math.max(4, 9 - tune * 2);
  const scrape = py >= 0 ? (py - 0.5) * 18 : 0;
  for (let y = 0; y < h; y += step) {
    const n = Math.sin(y * 0.09 + t * 1.4) + Math.sin(y * 0.02 + t * 0.4);
    const reveal = p > 0 && (y / h) < p;
    const img = reveal && b ? b : a;
    const ox = n * (reveal ? 7 : 2.4) * tune + scrape * Math.exp(-Math.abs(y - (py >= 0 ? py * h : -999)) / 40);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, y, w, step + 0.6);
    ctx.clip();
    cover(ctx, img, w, h, ox, 0);
    ctx.restore();
    if ((y / step) % 2 < 1) {
      ctx.fillStyle = "rgba(0,0,0,.08)";
      ctx.fillRect(0, y, w, 1);
    }
  }
}

function bead(ctx: CanvasRenderingContext2D, img: CanvasImageSource, w: number, h: number, x: number, y: number, r: number) {
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(x, y, r * 0.78, r, 0, 0, Math.PI * 2);
  ctx.clip();
  cover(ctx, img, w, h, (x - w / 2) * 0.05, 6);
  ctx.restore();
  ctx.beginPath();
  ctx.ellipse(x, y, r * 0.78, r, 0, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(255,255,255,.7)";
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(x - r * 0.22, y - r * 0.32, r * 0.16, r * 0.08, -0.6, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255,255,255,.85)";
  ctx.fill();
}

function drawMoisture(s: Shot) {
  const { ctx, w, h, t, p, tune, a, b, px, py } = s;
  cover(ctx, a, w, h);
  const img = b && p > 0.05 ? b : a;
  const count = 8 + Math.round(tune * 4);
  for (let i = 0; i < count; i++) {
    const along = (i + 0.5) / count;
    const front = p > 0 ? (s.dir > 0 ? w * (1 - p) : w * p) : w * (0.2 + 0.6 * ((i * 0.37) % 1));
    const x = p > 0 ? front + Math.sin(along * 9 + t) * 16 : (along * w + Math.sin(t * 0.4 + i) * 8);
    const y = p > 0 ? h * (0.18 + 0.64 * along) + ((t * 12 + i * 20) % 24) : h * (0.2 + ((i * 0.17) % 0.6)) + Math.sin(t * 0.8 + i) * 6;
    const pull = px >= 0 ? 1 - Math.min(1, Math.hypot(x - px * w, y - py * h) / 180) : 0;
    const r = (10 + (i % 4) * 4) * tune * (p > 0 ? 1.35 : 1) * (1 + pull * 0.45);
    bead(ctx, p > 0.05 && b ? img : a, w, h, x, y, r);
    if (i % 3 === 0) {
      ctx.fillStyle = "rgba(190,220,245,.35)";
      ctx.beginPath();
      ctx.ellipse(x, y + r + 8 + (t * 10 + i) % 14, r * 0.28, r * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

const PLACES = ["Unsplash", "Unsplash", "Bali"];

function GalleryStage({ mode = "page", matter, draw, tune }: { mode?: "card" | "page"; matter: Matter; draw: (s: Shot) => void; tune: number }) {
  const shape = useOpt<string>("Shape", "Square");
  const radius = useOpt("Rounded corners", 28);
  const everyOpt = useOpt("Plays by itself every", 0);
  const srcs = [useOpt("Picture 1", "/media/highland.jpg"), useOpt("Picture 2", "/media/alpine.jpg"), useOpt("Picture 3", "/media/bali.jpg")];
  const titles = [useOpt("Title 1", "Above the Clouds"), useOpt("Title 2", "High Peaks"), useOpt("Title 3", "Lake Temple")];
  const box = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const run = useRef({ i: mode === "card" ? 1 : 0, next: null as number | null, p: 1, dir: 1 as 1 | -1, px: -1, py: -1 });
  const imgs = useRef<(HTMLImageElement | null)[]>([null, null, null]);
  const tuneRef = useRef(tune);
  const drawRef = useRef(draw);
  tuneRef.current = tune;
  drawRef.current = draw;
  const [shown, setShown] = useState(run.current.i);
  const [incoming, setIncoming] = useState<number | null>(null);
  const every = mode === "card" ? 3.2 : everyOpt;
  const W = shape === "Wide" ? 640 : shape === "Portrait" ? 420 : 520;
  const H = shape === "Wide" ? 400 : 520;

  useEffect(() => {
    let drop = false;
    srcs.forEach((src, i) => {
      const im = new Image();
      im.onload = () => { if (!drop) imgs.current[i] = im; };
      im.src = src;
    });
    return () => { drop = true; };
    // srcs is a fresh array each render; the joined key is the dependency that matters
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [srcs[0], srcs[1], srcs[2]]);

  useEffect(() => {
    const c = cv.current;
    const root = box.current;
    if (!c || !root) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    let raf = 0, last = performance.now();
    const go = (dir: 1 | -1) => {
      const r = run.current;
      if (r.next !== null && r.p < 0.98) return;
      r.dir = dir;
      r.next = (r.i + dir + 3) % 3;
      r.p = 0;
      setIncoming(r.next);
    };
    root.dataset.go = "1";
    (root as HTMLDivElement & { __go?: (d: 1 | -1) => void }).__go = go;
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const r = run.current;
      const a = imgs.current[r.i];
      if (r.next !== null) {
        const rate = matter === "solid" ? 1.5 : matter === "gaseous" ? 0.85 : matter === "moisture" ? 1.05 : 1.2;
        r.p += (1 - r.p) * (1 - Math.exp(-dt * 5 * rate * (0.65 + tuneRef.current * 0.35)));
        if (r.p > 0.985) {
          r.i = r.next;
          r.next = null;
          r.p = 1;
          setShown(r.i);
          setIncoming(null);
        }
      }
      const w = root.clientWidth, h = root.clientHeight, dpr = Math.min(2, devicePixelRatio || 1);
      if (w && h) {
        if (c.width !== Math.round(w * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);
        if (a && a.naturalWidth) {
          const b = r.next !== null ? imgs.current[r.next] : null;
          drawRef.current({ ctx, w, h, t: now / 1000, p: r.next !== null ? r.p : 0, dir: r.dir, px: r.px, py: r.py, tune: tuneRef.current, a, b: b && b.naturalWidth ? b : null });
          const g = ctx.createLinearGradient(0, h * 0.55, 0, h);
          g.addColorStop(0, "rgba(0,0,0,0)");
          g.addColorStop(1, "rgba(0,0,0,.5)");
          ctx.fillStyle = g;
          ctx.fillRect(0, h * 0.55, w, h * 0.45);
        }
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [matter]);

  useEffect(() => {
    if (!every) return;
    const id = window.setInterval(() => {
      const root = box.current as (HTMLDivElement & { __go?: (d: 1 | -1) => void }) | null;
      root?.__go?.(1);
    }, every * 1000);
    return () => window.clearInterval(id);
  }, [every]);

  const go = (dir: 1 | -1) => (box.current as HTMLDivElement & { __go?: (d: 1 | -1) => void } | null)?.__go?.(dir);
  const at = incoming ?? shown;
  const title = (
    <span className={mode === "card" ? "" : "p-lg__t"}><b>{titles[at]}</b><span>{PLACES[at]}</span></span>
  );
  const dots = (
    <span className={mode === "card" ? "d-lg__dots" : "p-lg__dots"}>
      {titles.map((name, n) => (
        <button key={name} type="button" aria-label={`Show ${name}`} className={n === at ? "on" : ""} aria-current={n === at ? "true" : undefined} onClick={() => n !== run.current.i && go(n > run.current.i ? 1 : -1)}>
          {mode === "page" && <i style={{ width: n === at ? 16 : 5 }} />}
        </button>
      ))}
    </span>
  );
  const move = (e: React.PointerEvent) => {
    const r = box.current!.getBoundingClientRect();
    run.current.px = (e.clientX - r.left) / r.width;
    run.current.py = (e.clientY - r.top) / r.height;
    const drag = (e.currentTarget as HTMLElement).dataset.dx;
    if (drag && Math.abs(e.clientX - Number(drag)) > 48) {
      go(e.clientX < Number(drag) ? 1 : -1);
      delete (e.currentTarget as HTMLElement).dataset.dx;
    }
  };

  if (mode === "card") {
    return (
      <div className="d-lg card" data-matter={matter}>
        <div className="d-lg__frame" ref={box}
          onPointerMove={move}
          onPointerLeave={() => { run.current.px = -1; run.current.py = -1; }}
          onPointerDown={(e) => { if ((e.target as HTMLElement).closest("button")) return; e.currentTarget.dataset.dx = String(e.clientX); }}
          onPointerUp={(e) => { delete e.currentTarget.dataset.dx; }}>
          <canvas ref={cv} className="d-lg__fx" aria-hidden="true" />
          <div className="d-lg__cap">{title}</div>
          {dots}
        </div>
      </div>
    );
  }

  return (
    <div className="p-lg" data-matter={matter} ref={box} style={{ width: W, height: H, borderRadius: radius }}
      onPointerMove={move}
      onPointerLeave={() => { run.current.px = -1; run.current.py = -1; }}
      onPointerDown={(e) => { if ((e.target as HTMLElement).closest("button")) return; e.currentTarget.dataset.dx = String(e.clientX); }}
      onPointerUp={(e) => { delete e.currentTarget.dataset.dx; }}>
      <canvas ref={cv} className="p-lg__fx" aria-hidden="true" />
      <div className="p-lg__cap">{title}{dots}</div>
      <button type="button" className="p-lg__nav l" aria-label="Previous picture" onClick={() => go(-1)}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3.5 5.5 8l4.5 4.5" /></svg></button>
      <button type="button" className="p-lg__nav r" aria-label="Next picture" onClick={() => go(1)}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3.5 10.5 8 6 12.5" /></svg></button>
    </div>
  );
}

export function SolidGallery(props: DemoProps) { return <GalleryStage {...props} matter="solid" draw={drawSolid} tune={1} />; }
export function GaseousGallery(props: DemoProps) { return <GalleryStage {...props} matter="gaseous" draw={drawGaseous} tune={1} />; }
export function VaporGallery(props: DemoProps) { return <GalleryStage {...props} matter="vapor" draw={drawVapor} tune={1} />; }
export function TextureGallery(props: DemoProps) { return <GalleryStage {...props} matter="texture" draw={drawTexture} tune={1} />; }
export function MoistureGallery(props: DemoProps) { return <GalleryStage {...props} matter="moisture" draw={drawMoisture} tune={1} />; }

export function SolidGalleryPage() { return <GalleryStage matter="solid" draw={drawSolid} tune={useOpt("Slab weight", 1)} />; }
export function GaseousGalleryPage() { return <GalleryStage matter="gaseous" draw={drawGaseous} tune={useOpt("How thick the gas is", 1)} />; }
export function VaporGalleryPage() { return <GalleryStage matter="vapor" draw={drawVapor} tune={useOpt("How fast it rises", 1)} />; }
export function TextureGalleryPage() { return <GalleryStage matter="texture" draw={drawTexture} tune={useOpt("How coarse the grain is", 1)} />; }
export function MoistureGalleryPage() { return <GalleryStage matter="moisture" draw={drawMoisture} tune={useOpt("Bead size", 1)} />; }
