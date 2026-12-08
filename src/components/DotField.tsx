"use client";
import { useEffect, useRef } from "react";

export interface FieldState {
  mode: number;        // 0 dots, 1 lines, 2 mesh
  pull: number;        // 0..1 cursor pull strength
  cell: number;        // cell size in CSS px
  light: number;       // 0 dark, 1 light (animated)
  pulseAt: number;     // performance.now() of last pulse, or -1
  boxes: number[][];   // [cx, cy, halfW, halfH] in viewport px, panels the field bends around
}

const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`;
// Own shader: a lattice whose sample point is pushed away from the cursor and the floating panels,
// so the dots bunch up around them like a lens. Three looks: dots, lines and a mesh.
const FRAG = `precision highp float;
uniform vec2 res; uniform vec2 mouse; uniform float t; uniform float dpr; uniform float cell; uniform float mode;
uniform float pull; uniform float light; uniform float pulse; uniform vec4 boxes[8]; uniform float nbox;
float sdBox(vec2 p, vec2 b){ vec2 d = abs(p) - b; return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0); }
void main(){
  vec2 px = vec2(gl_FragCoord.x, res.y - gl_FragCoord.y) / dpr;
  vec2 q = px; vec2 m = mouse;
  // cursor lens
  vec2 dm = px - m; float r = length(dm);
  float lens = exp(-r * r / (2.0 * 180.0 * 180.0)) * (12.0 + 60.0 * pull);
  q -= normalize(dm + 1e-4) * lens;
  // panels push the lattice outwards
  for (int i = 0; i < 8; i++) {
    if (float(i) >= nbox) break;
    vec4 b = boxes[i]; vec2 d = px - b.xy; float s = sdBox(d, b.zw - 10.0);
    float k = exp(-max(s, 0.0) / 46.0) * 18.0 * (0.4 + pull);
    q -= normalize(d + 1e-4) * k;
  }
  // slow breathing waves
  q += vec2(sin(q.y * 0.012 + t * 0.4), cos(q.x * 0.010 - t * 0.35)) * 3.0;
  // pulse ring from the centre
  float pr = (t - pulse) * 900.0; float ring = 0.0;
  if (pulse > 0.0 && pr < 2400.0) { float dd = length(px - res / dpr * vec2(0.5, 0.45)); ring = exp(-pow((dd - pr) / 60.0, 2.0)) * (1.0 - pr / 2400.0); q += normalize(px - res / dpr * 0.5 + 1e-4) * ring * 22.0; }
  vec2 g = mod(q, cell) - cell * 0.5;
  float a;
  if (mode < 0.5) { a = 1.0 - smoothstep(0.7, 1.35, length(g)); }
  else if (mode < 1.5) { a = (1.0 - smoothstep(0.3, 0.9, abs(g.y))) * 0.7; }
  else { a = max(1.0 - smoothstep(0.25, 0.8, abs(g.x)), 1.0 - smoothstep(0.25, 0.8, abs(g.y))) * 0.55; }
  float near = exp(-r * r / (2.0 * 220.0 * 220.0));
  float base = 0.17 + 0.22 * near + ring * 0.5;
  vec2 uv = px / (res / dpr);
  base *= 0.75 + 0.25 * smoothstep(1.1, 0.2, length(uv - vec2(0.5, 0.4)));
  vec3 bg = mix(vec3(0.039, 0.039, 0.043), vec3(0.961, 0.961, 0.969), light);
  vec3 ink = mix(vec3(0.961, 0.961, 0.969), vec3(0.114, 0.114, 0.122), light);
  gl_FragColor = vec4(mix(bg, ink, a * base * mix(1.0, 0.8, light)), 1.0);
}`;

export default function DotField({ state, className = "upf" }: { state: React.RefObject<FieldState>; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const gl = canvas.getContext("webgl", { antialias: false, premultipliedAlpha: false });
    if (!gl) { canvas.classList.add("nogl"); return; }
    const sh = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(prog); gl.useProgram(prog);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = (n: string) => gl.getUniformLocation(prog, n);
    const u = { res: U("res"), mouse: U("mouse"), t: U("t"), dpr: U("dpr"), cell: U("cell"), mode: U("mode"), pull: U("pull"), light: U("light"), pulse: U("pulse"), boxes: U("boxes"), nbox: U("nbox") };
    let dpr = 1, raf = 0;
    const mouse = { x: -2000, y: -2000, tx: -2000, ty: -2000 };
    const cur = { cell: state.current.cell, light: state.current.light };
    const size = () => { dpr = Math.min(1.5, devicePixelRatio || 1); canvas.width = Math.round(canvas.clientWidth * dpr); canvas.height = Math.round(canvas.clientHeight * dpr); gl.viewport(0, 0, canvas.width, canvas.height); };
    const move = (e: PointerEvent) => { if (mouse.x < -1000) { mouse.x = e.clientX; mouse.y = e.clientY; } mouse.tx = e.clientX; mouse.ty = e.clientY; };
    size(); addEventListener("resize", size); addEventListener("pointermove", move, { passive: true });
    const t0 = performance.now();
    const frame = () => {
      const s = state.current;
      mouse.x += (mouse.tx - mouse.x) * 0.08; mouse.y += (mouse.ty - mouse.y) * 0.08;
      cur.cell += (s.cell - cur.cell) * 0.1; cur.light += (s.light - cur.light) * 0.08;
      gl.uniform2f(u.res, canvas.width, canvas.height); gl.uniform2f(u.mouse, mouse.x, mouse.y);
      gl.uniform1f(u.t, (performance.now() - t0) / 1000); gl.uniform1f(u.dpr, dpr); gl.uniform1f(u.cell, cur.cell);
      gl.uniform1f(u.mode, s.mode); gl.uniform1f(u.pull, s.pull); gl.uniform1f(u.light, cur.light);
      gl.uniform1f(u.pulse, s.pulseAt > 0 ? (s.pulseAt - t0) / 1000 : -1);
      const flat = new Float32Array(32); s.boxes.slice(0, 8).forEach((b, i) => flat.set(b, i * 4));
      gl.uniform4fv(u.boxes, flat); gl.uniform1f(u.nbox, Math.min(8, s.boxes.length));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); removeEventListener("resize", size); removeEventListener("pointermove", move); };
  }, [state]);
  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
