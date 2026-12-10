"use client";
import { useEffect, useRef, useState } from "react";

/** The main hero button catches fire on hover: a particle canvas sits between the button fill and its label. Optional crackle sound. */
export default function FireButton({ children, href }: { children: React.ReactNode; href: string }) {
  const btn = useRef<HTMLAnchorElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const [on, setOn] = useState(false);
  const [sound, setSound] = useState(false);
  const [soundPos, setSoundPos] = useState<{ left: number; top: number } | null>(null);
  const audio = useRef<{ ctx: AudioContext; gain: GainNode } | null>(null);
  const hot = useRef(false);

  useEffect(() => {
    const place = () => { const b = btn.current; if (!b) return; const row = b.parentElement!; const last = row.children[1] as HTMLElement;
      setSoundPos({ left: last.offsetLeft + last.offsetWidth + 10, top: last.offsetTop + (last.offsetHeight - 36) / 2 }); };
    place(); addEventListener("resize", place); return () => removeEventListener("resize", place);
  }, []);

  useEffect(() => {
    const c = cv.current!, b = btn.current!, ctx = c.getContext("2d")!;
    type P = { x: number; y: number; vx: number; vy: number; life: number; max: number; r: number };
    const ps: P[] = []; let raf = 0, last = performance.now();
    const W = () => b.offsetWidth + 60, H = () => b.offsetHeight + 90;
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const w = W(), h = H(), dpr = Math.min(2, devicePixelRatio || 1);
      if (c.width !== w * dpr) { c.width = w * dpr; c.height = h * dpr; c.style.width = w + "px"; c.style.height = h + "px"; c.style.left = "-30px"; c.style.top = "-80px"; }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
      if (hot.current) for (let i = 0; i < 6; i++) ps.push({ x: 30 + 14 + Math.random() * (w - 88), y: h - 14 - Math.random() * 10, vx: (Math.random() - 0.5) * 20, vy: -40 - Math.random() * 90, life: 0, max: 0.5 + Math.random() * 0.6, r: 6 + Math.random() * 10 });
      ctx.globalCompositeOperation = "lighter";
      for (let i = ps.length - 1; i >= 0; i--) {
        const p = ps[i]; p.life += dt; if (p.life > p.max) { ps.splice(i, 1); continue; }
        p.x += p.vx * dt + Math.sin((now / 140) + p.y * 0.05) * 0.4; p.y += p.vy * dt; p.vy -= 60 * dt;
        const k = 1 - p.life / p.max, r = p.r * (0.4 + k * 0.8);
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
        g.addColorStop(0, `rgba(255,${Math.round(180 + 60 * k)},${Math.round(90 * k)},${0.55 * k})`); g.addColorStop(0.5, `rgba(255,${Math.round(90 + 60 * k)},20,${0.3 * k})`); g.addColorStop(1, "rgba(255,40,0,0)");
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.fill();
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  const crackle = (start: boolean) => {
    if (!sound) return;
    if (!audio.current) {
      const ctx = new AudioContext(); const len = ctx.sampleRate * 2; const buf = ctx.createBuffer(1, len, ctx.sampleRate); const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() < 0.002 ? (Math.random() * 2 - 1) : (Math.random() * 2 - 1) * 0.03;
      const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true; const f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 2400;
      const gain = ctx.createGain(); gain.gain.value = 0; src.connect(f).connect(gain).connect(ctx.destination); src.start(); audio.current = { ctx, gain };
    }
    const a = audio.current; a.gain.gain.setTargetAtTime(start ? 0.5 : 0, a.ctx.currentTime, 0.12);
  };

  return (
    <>
      <a ref={btn} className={`pill solid ${on ? "fb-on" : ""}`} href={href} target="_blank" rel="noreferrer"
        onPointerEnter={(e) => { if (e.pointerType !== "mouse") return; hot.current = true; setOn(true); crackle(true); }}
        onPointerLeave={() => { hot.current = false; setOn(false); crackle(false); }}>
        <canvas ref={cv} className="fb-fire" aria-hidden="true" />
        {children}
      </a>
      {soundPos && (
        <button type="button" className="fb-sound" style={soundPos} aria-pressed={sound} aria-label={sound ? "Turn the fire sound off" : "Turn the fire sound on"}
          title={sound ? "Turn the fire sound off" : "Turn the fire sound on"} onClick={() => { setSound((s) => !s); if (sound && audio.current) audio.current.gain.gain.value = 0; }}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z" fill="currentColor" stroke="none" />
            {sound ? (<><path d="M15.5 9.2a4 4 0 0 1 0 5.6" /><path d="M18.2 6.6a7.6 7.6 0 0 1 0 10.8" /></>) : <path d="M16 9.5l5 5M21 9.5l-5 5" />}
          </svg>
        </button>
      )}
    </>
  );
}
