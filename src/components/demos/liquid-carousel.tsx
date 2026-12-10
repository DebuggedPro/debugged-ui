"use client";
import { useEffect, useRef } from "react";
import { useOpt, type DemoProps } from "./shared";

/* Liquid lens carousel. Cards slide under a lens that is clear in the middle and bends at the sides.
   The pictures are drawn onto canvases; WebGL 2 bends that row. Without WebGL the row is a plain swipe. */

const CARD_VERT = "#version 300 es\nin vec2 aPos; uniform vec2 uRes; uniform vec4 uRect; out vec2 vP;\nvoid main(){ vP = (aPos - .5) * uRect.zw; vec2 p = uRect.xy + vP; gl_Position = vec4(p.x / uRes.x * 2. - 1., 1. - p.y / uRes.y * 2., 0., 1.); }";
const CARD_FRAG = "#version 300 es\nprecision highp float;\nuniform sampler2D uTex; uniform vec2 uCard; uniform float uRad, uTexAspect, uShadow;\nin vec2 vP; out vec4 o;\nfloat box(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }\nvoid main(){\n  if (uShadow > 0.) {                                             // a soft shadow under the card\n    float d = box(vP - vec2(0., uShadow * .42), uCard * .5 - uShadow * .22, uRad);\n    float a = 1. - smoothstep(-uShadow * .7, uShadow, d); o = vec4(0., 0., 0., .34 * a * a); return;\n  }\n  float a = 1. - smoothstep(-1., 1., box(vP, uCard * .5, uRad));\n  vec2 uv = vP / uCard; float ca = uCard.x / uCard.y;             // fill the card without squashing the picture\n  if (uTexAspect > ca) uv.x *= ca / uTexAspect; else uv.y *= uTexAspect / ca;\n  o = texture(uTex, uv + .5) * a;\n}";
const LENS_VERT = "#version 300 es\nvoid main(){ vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2)); gl_Position = vec4(p * 2. - 1., 0., 1.); }";
const LENS_FRAG = "#version 300 es\nprecision highp float;\nuniform sampler2D uScene; uniform vec2 uRes;\nuniform float uDpr, uReach, uStretch, uFlare, uFrost, uShine, uSplit, uLiquid, uVel, uSlosh, uTime, uDark, uBurn;\nout vec4 o;\nvec4 scene(vec2 p){ vec2 uv = p / uRes; vec2 e = step(vec2(0.), uv) * step(uv, vec2(1.)); return textureLod(uScene, uv, 0.) * e.x * e.y; }   // always the sharp copy: no seam where the lens begins\nvec4 sceneSoft(vec2 p, float lod){ vec2 uv = p / uRes; vec2 e = step(vec2(0.), uv) * step(uv, vec2(1.)); return textureLod(uScene, uv, lod) * e.x * e.y; }\nfloat hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }\nfloat noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);\n  return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), f.x), f.y); }\nvoid main(){\n  vec2 p = gl_FragCoord.xy; float half_ = uRes.x * .5, side = p.x < half_ ? -1. : 1.;\n  float d = abs(p.x - half_) / half_;                               // 0 in the middle, 1 at either side\n  float start = 1. - 2. * uReach;\n  float g = clamp((d - start) / max(1e-4, 2. * uReach), 0., 1.);    // 0 where the lens begins, 1 at the side\n  if (g <= 0.) { o = scene(p); return; }                            // the clear middle costs one lookup\n  float g2 = g * g * (3. - 2. * g) * g;                             // eases in, so the lens has no visible start\n  // Liquid: the side the row is moving towards pulls harder, and the surface ripples with speed.\n  float lean = 1. + .45 * uSlosh * side * uLiquid;\n  float ripple = (.25 + abs(uSlosh)) * uLiquid * sin(p.y / (88. * uDpr) + uTime * 1.3 + side * 1.7) * 7. * uDpr * g2;\n  // Sideways: look further in than where we are, more so near the side, so cards are pulled outwards.\n  float pull = min(uStretch, .85) * lean * uReach * 1.15 * g * g;\n  float sx = half_ + side * (d - pull) * half_ + ripple;\n  // Up and down: look closer to the middle line near the side, so cards flare taller.\n  float sy = uRes.y * .5 + (p.y - uRes.y * .5) / (1. + uFlare * lean * .55 * g2);\n  // Heat: slow rising noise. It shimmers the picture slightly and feeds the glowing edges below.\n  vec2 hq = p / (uRes.y * .22);\n  float n1 = noise(hq + vec2(0., -uTime * .32)), n2 = noise(hq * 2.1 + vec2(uTime * .11, -uTime * .5));\n  sx += (n1 - .5) * 9. * uDpr * g2 * uBurn; sy += (n2 - .5) * 7. * uDpr * g2 * uBurn;\n  // Blur: 26 soft samples, each pixel starting at a slightly different place so no steps or bands show.\n  float spread = g2 * (uFrost * 56. * uDpr + abs(uVel) * .03);\n  float jit = fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715))));\n  float lod = log2(max(1., spread / 26. * 2.6));                    // each sample reads a pre-softened copy as wide as the gap to the next, so fine lines never shimmer\n  vec3 col = vec3(0.), cw = vec3(0.); float al = 0., aw = 0.;\n  for (int i = 0; i < 26; i++) {\n    float u = (float(i) + jit) / 26. - .5, w = exp(-u * u * 9.);\n    float lift = sin(float(i) * 2.39996 + jit * 6.2832) * spread * .12;     // a little up and down too, as a real lens would\n    vec4 c = sceneSoft(vec2(sx + u * spread, sy + lift), lod);\n    vec3 tint = w * max(vec3(0.), 1. + uSplit * 1.1 * g2 * vec3(u, 0., -u));   // red leans one way and blue the other: a soft colour fringe\n    col += c.rgb * tint; cw += tint; al += c.a * w; aw += w;\n  }\n  o = vec4(col / cw, al / aw);\n  // Burning edges: where a softened card edge fades out, lay a band of ember colour that flickers slowly and bleeds outwards.\n  float a = o.a, band = clamp(4. * a * (1. - a), 0., 1.); band *= band * (3. - 2. * band);   // widest and softest in the middle of the fade, nothing at either end\n  vec3 ember = mix(vec3(1., .80, .30), vec3(1., .40, .10), smoothstep(.12, .5, a));    // pale gold outside, orange in the middle\n  ember = mix(ember, vec3(.95, .14, .38), smoothstep(.5, .88, a));                       // deep pink where it meets the card\n  ember = mix(ember, vec3(.52, .30, 1.), n2 * .38);                                      // drifting touches of violet\n  float glowA = clamp(band * smoothstep(.04, .5, g) * uBurn * (.28 + .44 * n1) * mix(1., .8, uDark), 0., .5);\n  o = o * (1. - glowA) + vec4(ember * glowA, glowA);\n  // Light on the lens. Everything here drifts slowly on its own and shifts when the liquid moves.\n  vec2 q = vec2((p.x - half_) / uRes.y, p.y / uRes.y);              // same scale both ways, so shapes stay round\n  float wide = half_ / uRes.y, T = uTime, sway = uSlosh * uLiquid;\n  vec3 cool = vec3(.72, .85, 1.), warm = vec3(1., .88, .74);\n  // Reflections: two broad, soft bands of light crossing the lens at different angles and speeds.\n  float b1 = smoothstep(.35, 1., sin(dot(q, vec2(2.3, 1.2)) * 2.6 + T * .33 + sway * 2.4 + side));\n  float b2 = smoothstep(.5, 1., sin(dot(q, vec2(-1.4, 2.1)) * 3.4 - T * .21 + sway * 1.6));\n  // A flare on each side: a soft glow, a thin wide streak through it, and two faint ghosts.\n  vec2 c = vec2(side * (wide - .16 - .05 * sin(T * .27 + side)) - sway * .12, .5 + .2 * sin(T * .19 + side * 2.1));\n  vec2 dq = q - c; float rr = dot(dq, dq);\n  float glow = exp(-rr / .020);\n  float streak = exp(-pow(dq.y / .010, 2.)) * exp(-pow(dq.x / .46, 2.));\n  vec2 g1c = c - vec2(side * .17, .11 * sin(T * .23)), g2c = c - vec2(side * .30, -.14 * cos(T * .17));\n  float ghost1 = smoothstep(.062, .050, length(q - g1c)) * (.55 + .45 * smoothstep(.02, .06, length(q - g1c)));\n  float ghost2 = smoothstep(.034, .026, length(q - g2c));\n  float rows = smoothstep(0., .24, q.y) * smoothstep(1., .76, q.y);  // the light fades out towards the top and bottom, so it has no edge\n  float k = uShine * smoothstep(0., .5, g) * rows * mix(1., .5, uDark);                  // only on the lens, never over the clear middle\n  float aCool = clamp(k * (.14 * b1 + .10 * ghost1 + .22 * streak), 0., .32);\n  float aWarm = clamp(k * (.11 * b2 + .11 * ghost2 + .24 * glow), 0., .32);\n  float aMilk = clamp(.10 * uShine * g2 * g * rows, 0., .3) * mix(1., .3, uDark);   // a milky edge, much fainter on a dark page\n  o = o * (1. - aCool) + vec4(cool * aCool, aCool);\n  o = o * (1. - aWarm) + vec4(warm * aWarm, aWarm);\n  o = o * (1. - aMilk) + vec4(aMilk);\n}";

export type LensOpts = {
  reach: number; stretch: number; flare: number; frost: number; split: number;
  shine: number; burn: number; liquid: number; float: number; drift: number; bounce: number;
};
const LENS_DEFAULTS: LensOpts = { reach: 0.32, stretch: 0.7, flare: 0.6, frost: 1, split: 1, shine: 0, burn: 0, liquid: 1, float: 1, drift: 0, bounce: 0.3 };

type Body = { x: number; v: number };
function spring(o: Body, target: number, period: number, damp: number, dt: number) {
  const w = 6.283185 / period;
  const steps = Math.max(1, Math.ceil(dt / 0.004));
  const h = dt / steps;
  for (let i = 0; i < steps; i++) {
    o.v += (w * w * (target - o.x) - 2 * damp * w * o.v) * h;
    o.x += o.v * h;
  }
}

type SlideTex = { tex: WebGLTexture; aspect: number; ok: boolean; fig: HTMLElement; put: () => void };

export function attachLens(root: HTMLElement, initial: LensOpts, frag: string) {
  const track = root.querySelector<HTMLElement>(".p-lc__track");
  const glCanvas = document.createElement("canvas");
  glCanvas.className = "p-lc__canvas";
  glCanvas.setAttribute("aria-hidden", "true");
  const gl = glCanvas.getContext("webgl2", { premultipliedAlpha: true, alpha: true, antialias: false });
  if (!track || !gl) return null;
  const gpu = gl;
  const row = track;
  const opts = { ...initial };

  const program = (vert: string, frag: string) => {
    const p = gpu.createProgram()!;
    for (const [type, src] of [[gpu.VERTEX_SHADER, vert], [gpu.FRAGMENT_SHADER, frag]] as const) {
      const sh = gpu.createShader(type)!;
      gpu.shaderSource(sh, src);
      gpu.compileShader(sh);
      if (!gpu.getShaderParameter(sh, gpu.COMPILE_STATUS)) throw new Error(gpu.getShaderInfoLog(sh) || "shader");
      gpu.attachShader(p, sh);
    }
    gpu.bindAttribLocation(p, 0, "aPos");
    gpu.linkProgram(p);
    if (!gpu.getProgramParameter(p, gpu.LINK_STATUS)) throw new Error(gpu.getProgramInfoLog(p) || "link");
    const u: Record<string, WebGLUniformLocation | null> = {};
    const n = gpu.getProgramParameter(p, gpu.ACTIVE_UNIFORMS) as number;
    for (let i = 0; i < n; i++) { const name = gpu.getActiveUniform(p, i)!.name; u[name] = gpu.getUniformLocation(p, name); }
    return { p, u };
  };
  const cardProg = program(CARD_VERT, CARD_FRAG);
  const lensProg = program(LENS_VERT, frag);

  const cardVao = gpu.createVertexArray()!;
  gpu.bindVertexArray(cardVao);
  gpu.bindBuffer(gpu.ARRAY_BUFFER, gpu.createBuffer());
  gpu.bufferData(gpu.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gpu.STATIC_DRAW);
  gpu.enableVertexAttribArray(0);
  gpu.vertexAttribPointer(0, 2, gpu.FLOAT, false, 0, 0);
  const lensVao = gpu.createVertexArray()!;
  const sceneTex = gpu.createTexture()!;
  const sceneFbo = gpu.createFramebuffer()!;

  root.append(glCanvas);
  root.dataset.live = "";
  if (!root.hasAttribute("tabindex")) root.tabIndex = 0;
  root.setAttribute("role", root.getAttribute("role") || "region");
  root.setAttribute("aria-roledescription", "carousel");

  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let slides: SlideTex[] = [];
  let width = 0, viewH = 0, dpr = 1, cardW = 0, cardH = 0, radius = 0, step = 1;
  let raf = 0, alive = true, seen = true, mode: "free" | "spring" | "wait" | "rest" = "free";
  let waitUntil = 0, active = -1, drag: { id: number; x: number; start: number; moved: number; last: number; t: number; v: number } | null = null;
  let vel = 0, lastT = 0, now = 0, restMix = 1;
  const pos: Body = { x: 0, v: 0 };
  const slosh: Body = { x: 0, v: 0 };
  let target = 0;
  const ro = new ResizeObserver(() => measure());

  function upload(source: HTMLCanvasElement): SlideTex {
    const tex = gpu.createTexture()!;
    const slide: SlideTex = { tex, aspect: 1, ok: false, fig: source, put: () => drawImage() };
    const drawImage = () => {
      const w = source.width, h = source.height;
      if (!w || !h || !alive) return;
      gpu.bindTexture(gpu.TEXTURE_2D, tex);
      gpu.pixelStorei(gpu.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gpu.texImage2D(gpu.TEXTURE_2D, 0, gpu.RGBA, gpu.RGBA, gpu.UNSIGNED_BYTE, source);
      gpu.generateMipmap(gpu.TEXTURE_2D);
      gpu.texParameteri(gpu.TEXTURE_2D, gpu.TEXTURE_MIN_FILTER, gpu.LINEAR_MIPMAP_LINEAR);
      gpu.texParameteri(gpu.TEXTURE_2D, gpu.TEXTURE_WRAP_S, gpu.CLAMP_TO_EDGE);
      gpu.texParameteri(gpu.TEXTURE_2D, gpu.TEXTURE_WRAP_T, gpu.CLAMP_TO_EDGE);
      slide.aspect = w / h;
      slide.ok = true;
      kick();
    };
    drawImage();
    return slide;
  }

  function collect() {
    for (const s of slides) gpu.deleteTexture(s.tex);
    slides = [...row.querySelectorAll<HTMLElement>(".p-lc__slide")].map((fig) => {
      const media = fig.querySelector("canvas");
      if (!media) return upload(document.createElement("canvas"));
      const slide = upload(media);
      slide.fig = fig;
      return slide;
    });
    slides.forEach((slide) => {
      const media = slide.fig.querySelector("canvas");
      if (!media) return;
      const tex = slide.tex;
      slide.put = () => {
        const w = media.width, h = media.height;
        if (!w || !h || !alive) return;
        gpu.bindTexture(gpu.TEXTURE_2D, tex);
        gpu.pixelStorei(gpu.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
        gpu.texImage2D(gpu.TEXTURE_2D, 0, gpu.RGBA, gpu.RGBA, gpu.UNSIGNED_BYTE, media);
        gpu.generateMipmap(gpu.TEXTURE_2D);
        slide.aspect = w / h;
        slide.ok = true;
        kick();
      };
    });
    if (slides[0]) ro.observe(slides[0].fig);
    measure();
  }

  function measure() {
    const box = root.getBoundingClientRect();
    width = box.width;
    viewH = box.height * 1.5;
    dpr = Math.min(2, devicePixelRatio || 1);
    const fig = slides[0]?.fig;
    if (!fig || !width) return;
    cardW = fig.offsetWidth;
    cardH = fig.offsetHeight;
    radius = parseFloat(getComputedStyle(fig).borderTopLeftRadius) || 0;
    step = cardW + (parseFloat(getComputedStyle(row).columnGap) || 0);
    const bw = Math.round(width * dpr), bh = Math.round(viewH * dpr);
    if (glCanvas.width !== bw || glCanvas.height !== bh) {
      glCanvas.width = bw;
      glCanvas.height = bh;
      gpu.bindTexture(gpu.TEXTURE_2D, sceneTex);
      gpu.texImage2D(gpu.TEXTURE_2D, 0, gpu.RGBA8, bw, bh, 0, gpu.RGBA, gpu.UNSIGNED_BYTE, null);
      gpu.texParameteri(gpu.TEXTURE_2D, gpu.TEXTURE_MIN_FILTER, gpu.LINEAR_MIPMAP_LINEAR);
      gpu.texParameteri(gpu.TEXTURE_2D, gpu.TEXTURE_MAG_FILTER, gpu.LINEAR);
      gpu.texParameteri(gpu.TEXTURE_2D, gpu.TEXTURE_WRAP_S, gpu.CLAMP_TO_EDGE);
      gpu.texParameteri(gpu.TEXTURE_2D, gpu.TEXTURE_WRAP_T, gpu.CLAMP_TO_EDGE);
      gpu.bindFramebuffer(gpu.FRAMEBUFFER, sceneFbo);
      gpu.framebufferTexture2D(gpu.FRAMEBUFFER, gpu.COLOR_ATTACHMENT0, gpu.TEXTURE_2D, sceneTex, 0);
    }
    kick();
  }

  function draw() {
    const n = slides.length;
    const bw = glCanvas.width, bh = glCanvas.height;
    gpu.bindFramebuffer(gpu.FRAMEBUFFER, sceneFbo);
    gpu.viewport(0, 0, bw, bh);
    gpu.clearColor(0, 0, 0, 0);
    gpu.clear(gpu.COLOR_BUFFER_BIT);
    gpu.enable(gpu.BLEND);
    gpu.blendFunc(gpu.ONE, gpu.ONE_MINUS_SRC_ALPHA);
    gpu.useProgram(cardProg.p);
    gpu.bindVertexArray(cardVao);
    gpu.uniform2f(cardProg.u.uRes, bw, bh);
    gpu.activeTexture(gpu.TEXTURE0);
    gpu.uniform1i(cardProg.u.uTex, 0);
    const first = Math.floor((pos.x - width / 2 - cardW) / step);
    const last = Math.ceil((pos.x + width / 2 + cardW) / step);
    const shadow = 46 * dpr;
    for (const pass of [1, 0]) {
      for (let i = first; i <= last; i++) {
        const slide = slides[((i % n) + n) % n];
        if (!slide?.ok) continue;
        const cx = width / 2 + i * step - pos.x;
        const dist = Math.min(1, Math.abs(cx - width / 2) / (width / 2));
        const scale = 1 - 0.07 * dist * dist * (3 - 2 * dist);
        const w = cardW * scale * dpr, h = cardH * scale * dpr;
        const pad = pass ? shadow * 2 : 2;
        const hover = reduced.matches ? 0 : Math.sin(now * 0.9 + i * 1.9) * 2.6 * opts.float * restMix * dpr;
        gpu.uniform4f(cardProg.u.uRect, cx * dpr, bh / 2 + hover, w + pad * 2, h + pad * 2);
        gpu.uniform2f(cardProg.u.uCard, w, h);
        gpu.uniform1f(cardProg.u.uRad, radius * scale * dpr);
        gpu.uniform1f(cardProg.u.uShadow, pass ? shadow : 0);
        gpu.uniform1f(cardProg.u.uTexAspect, slide.aspect);
        gpu.bindTexture(gpu.TEXTURE_2D, slide.tex);
        gpu.drawArrays(gpu.TRIANGLE_STRIP, 0, 4);
      }
    }
    gpu.bindFramebuffer(gpu.FRAMEBUFFER, null);
    gpu.viewport(0, 0, bw, bh);
    gpu.clear(gpu.COLOR_BUFFER_BIT);
    gpu.disable(gpu.BLEND);
    gpu.useProgram(lensProg.p);
    gpu.bindVertexArray(lensVao);
    gpu.bindTexture(gpu.TEXTURE_2D, sceneTex);
    gpu.generateMipmap(gpu.TEXTURE_2D);
    const reach = Math.max(0, Math.min(opts.reach, 0.5, (width - cardW - 28) / (2 * width)));
    const dark = root.closest<HTMLElement>("[data-theme]")?.dataset.theme === "dark" ? 1 : 0;
    gpu.uniform2f(lensProg.u.uRes, bw, bh);
    gpu.uniform1f(lensProg.u.uDpr, dpr);
    gpu.uniform1f(lensProg.u.uStretch, opts.stretch);
    gpu.uniform1f(lensProg.u.uFlare, opts.flare);
    gpu.uniform1f(lensProg.u.uReach, reach);
    gpu.uniform1f(lensProg.u.uFrost, opts.frost);
    gpu.uniform1f(lensProg.u.uShine, opts.shine);
    gpu.uniform1f(lensProg.u.uSplit, opts.split);
    gpu.uniform1f(lensProg.u.uLiquid, reduced.matches ? 0 : opts.liquid);
    gpu.uniform1f(lensProg.u.uVel, reduced.matches ? 0 : vel * dpr);
    gpu.uniform1f(lensProg.u.uSlosh, slosh.x);
    gpu.uniform1f(lensProg.u.uTime, now);
    gpu.uniform1f(lensProg.u.uBurn, opts.burn);
    gpu.uniform1f(lensProg.u.uDark, dark);
    gpu.drawArrays(gpu.TRIANGLES, 0, 3);
  }

  function frame(t: number) {
    if (!alive) return;
    const dt = Math.min(0.05, Math.max(0.001, (t - lastT) / 1000));
    lastT = t;
    const drift = reduced.matches ? 0 : opts.drift;
    if (!drag) {
      if (mode === "spring") {
        spring(pos, target, 0.78, 1 - 0.5 * Math.min(1, Math.max(0, opts.bounce)), dt);
        if (Math.abs(target - pos.x) < 0.05 && Math.abs(pos.v) < 1) {
          pos.x = target;
          pos.v = 0;
          if (drift && !root.matches(":focus-visible")) { mode = "wait"; waitUntil = t + 2200; }
          else mode = "rest";
        }
      } else if (mode === "wait") {
        if (t > waitUntil) mode = "free";
      } else if (mode === "free") {
        pos.v += (drift - pos.v) * (1 - Math.exp(-dt / 0.85));
        pos.x += pos.v * dt;
        if (!drift && Math.abs(pos.v) < 70) settle(Math.round((pos.x + pos.v * 0.25) / step));
      }
    }
    vel += (pos.v - vel) * (1 - Math.exp(-dt / 0.09));
    now += dt;
    spring(slosh, Math.max(-1, Math.min(1, vel / 900)), 0.7, 0.3, dt);
    const resting = Math.abs(vel) < 30 && !drag ? 1 : 0;
    restMix += (resting - restMix) * (1 - Math.exp(-dt / 0.6));
    if (slides.length) {
      const i = ((Math.round(pos.x / step) % slides.length) + slides.length) % slides.length;
      if (i !== active) {
        active = i;
        slides.forEach((s, k) => s.fig.toggleAttribute("data-active", k === i));
      }
    }
    draw();
    const still = !drag && mode === "rest" && Math.abs(vel) < 1 && Math.abs(slosh.x) < 0.003 && Math.abs(slosh.v) < 0.01;
    raf = 0;
    if (seen && !(reduced.matches && still)) raf = requestAnimationFrame(frame);
  }
  function kick() {
    if (!raf && alive) { lastT = performance.now(); raf = requestAnimationFrame(frame); }
  }
  function settle(index: number) { target = index * step; mode = "spring"; kick(); }

  function down(e: PointerEvent) {
    if (e.button) return;
    drag = { id: e.pointerId, x: e.clientX, start: pos.x, moved: 0, last: e.clientX, t: e.timeStamp, v: 0 };
    root.setPointerCapture(e.pointerId);
    pos.v = 0;
  }
  function move(e: PointerEvent) {
    if (!drag || e.pointerId !== drag.id) return;
    const dt = Math.max(1, e.timeStamp - drag.t) / 1000;
    const dx = e.clientX - drag.last;
    drag.v += ((-dx / dt) - drag.v) * 0.4;
    drag.last = e.clientX;
    drag.t = e.timeStamp;
    drag.moved += Math.abs(dx);
    if (drag.moved > 4) root.dataset.dragging = "";
    pos.x = drag.start - (e.clientX - drag.x);
    pos.v = drag.v;
    kick();
  }
  function up(e: PointerEvent) {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag;
    drag = null;
    delete root.dataset.dragging;
    if (d.moved <= 4) {
      const r = root.getBoundingClientRect();
      settle(Math.round((pos.x + e.clientX - r.left - width / 2) / step));
      return;
    }
    pos.v = e.timeStamp - d.t > 80 ? 0 : Math.max(-5000, Math.min(5000, d.v));
    if (opts.drift && !reduced.matches) { mode = "free"; kick(); return; }
    settle(Math.round((pos.x + pos.v * 0.3) / step));
  }
  function key(e: KeyboardEvent) {
    const dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    settle(Math.round(pos.x / step) + dir);
  }
  root.addEventListener("pointerdown", down);
  root.addEventListener("pointermove", move);
  root.addEventListener("pointerup", up);
  root.addEventListener("pointercancel", up);
  root.addEventListener("keydown", key);
  ro.observe(root);
  const io = new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; if (seen) kick(); });
  io.observe(root);
  collect();

  return {
    set(next: Partial<LensOpts>) { Object.assign(opts, next); if (mode === "rest" && opts.drift) mode = "free"; kick(); },
    next() { settle(Math.round(pos.x / step) + 1); },
    prev() { settle(Math.round(pos.x / step) - 1); },
    redraw() { for (const s of slides) s.put(); },
    stop() {
      alive = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      root.removeEventListener("pointerdown", down);
      root.removeEventListener("pointermove", move);
      root.removeEventListener("pointerup", up);
      root.removeEventListener("pointercancel", up);
      root.removeEventListener("keydown", key);
      glCanvas.remove();
      delete root.dataset.live;
      slides.forEach((s) => { s.fig.removeAttribute("data-active"); gpu.deleteTexture(s.tex); });
    },
  };
}

type Pen = CanvasRenderingContext2D & { letterSpacing: string };
let SANS = "Manrope, system-ui, sans-serif";
let MONO = '"Geist Mono", ui-monospace, monospace';

function ink(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, font: string, color: string, o: { track?: string; align?: CanvasTextAlign; alpha?: number } = {}) {
  ctx.save();
  ctx.font = font;
  (ctx as Pen).letterSpacing = o.track || "0px";
  ctx.fillStyle = color;
  ctx.textAlign = o.align || "left";
  ctx.globalAlpha = o.alpha ?? 1;
  ctx.fillText(text, x, y);
  ctx.restore();
}
function round(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function fill(ctx: CanvasRenderingContext2D, color: string | CanvasGradient) { ctx.fillStyle = color; ctx.fill(); }
function shade(ctx: CanvasRenderingContext2D, blur: number, y: number, color: string) { ctx.shadowColor = color; ctx.shadowBlur = blur; ctx.shadowOffsetY = y; }
function footer(ctx: CanvasRenderingContext2D, kind: string, name: string, year: string, color: string, y = 756) {
  ink(ctx, kind.toUpperCase(), 40, y - 62, `500 17px ${MONO}`, color, { track: "2.5px", alpha: 0.6 });
  ink(ctx, year, 560, y - 62, `500 17px ${MONO}`, color, { track: "2.5px", alpha: 0.6, align: "right" });
  ink(ctx, name, 38, y, `700 54px ${SANS}`, color, { track: "-2.4px" });
}

export const PROJECTS: { name: string; kind: string; draw: (ctx: CanvasRenderingContext2D) => void }[] = [
  { name: "Halden Architects", kind: "Website Design", draw(ctx) {
    ctx.fillStyle = "#e7dfd2"; ctx.fillRect(0, 0, 600, 800);
    ctx.save(); shade(ctx, 50, 24, "rgb(60 40 20 / .28)"); round(ctx, 40, 48, 520, 560, 18); fill(ctx, "#fbf8f3"); ctx.restore();
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(64 + i * 18, 72, 5, 0, 7); fill(ctx, ["#d9623b", "#e2b04a", "#7da36a"][i]); }
    round(ctx, 150, 62, 300, 20, 10); fill(ctx, "#efe9df");
    ink(ctx, "HALDEN", 64, 124, `800 15px ${SANS}`, "#2a211a", { track: "3px" });
    ["Work", "Studio", "Journal"].forEach((t, i) => ink(ctx, t, 380 + i * 62, 124, `500 13px ${SANS}`, "#2a211a", { alpha: 0.7 }));
    ink(ctx, "Quiet", 62, 214, `200 84px ${SANS}`, "#2a211a", { track: "-4px" });
    ink(ctx, "buildings.", 62, 290, `700 84px ${SANS}`, "#2a211a", { track: "-4px" });
    ctx.save(); round(ctx, 62, 326, 476, 262, 12); ctx.clip();
    const sky = ctx.createLinearGradient(0, 326, 0, 588); sky.addColorStop(0, "#e9c9a8"); sky.addColorStop(1, "#d88d5e");
    ctx.fillStyle = sky; ctx.fillRect(62, 326, 476, 262);
    ctx.fillStyle = "#b9552f"; ctx.beginPath(); ctx.moveTo(210, 588); ctx.lineTo(210, 470); ctx.arc(300, 470, 90, Math.PI, 0); ctx.lineTo(390, 588); ctx.fill();
    ctx.fillStyle = "#f3dcc2"; ctx.beginPath(); ctx.moveTo(250, 588); ctx.lineTo(250, 480); ctx.arc(300, 480, 50, Math.PI, 0); ctx.lineTo(350, 588); ctx.fill();
    ctx.fillStyle = "rgb(120 50 20 / .28)"; ctx.beginPath(); ctx.moveTo(390, 588); ctx.lineTo(538, 520); ctx.lineTo(538, 588); ctx.fill();
    ctx.beginPath(); ctx.arc(470, 384, 26, 0, 7); fill(ctx, "#fff3df"); ctx.restore();
    footer(ctx, "Website Design", "Halden Architects", "2026", "#2a211a");
  } },
  { name: "Stride", kind: "Mobile App Design", draw(ctx) {
    const bg = ctx.createLinearGradient(0, 0, 600, 800); bg.addColorStop(0, "#231f4f"); bg.addColorStop(1, "#0f0d26");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, 600, 800);
    const glow = ctx.createRadialGradient(430, 250, 0, 430, 250, 380); glow.addColorStop(0, "rgb(255 122 89 / .45)"); glow.addColorStop(1, "rgb(255 122 89 / 0)");
    ctx.fillStyle = glow; ctx.fillRect(0, 0, 600, 800);
    footer(ctx, "Mobile App Design", "Stride", "2026", "#f4f1ff", 132);
    ctx.save(); ctx.translate(300, 500); ctx.rotate(-0.1); shade(ctx, 60, 30, "rgb(0 0 0 / .55)"); round(ctx, -150, -300, 300, 620, 46); fill(ctx, "#0a0920"); ctx.restore();
    ctx.save(); ctx.translate(300, 500); ctx.rotate(-0.1);
    round(ctx, -138, -288, 276, 596, 36); fill(ctx, "#17153a");
    round(ctx, -44, -276, 88, 24, 12); fill(ctx, "#0a0920");
    ink(ctx, "Today", -112, -206, `700 30px ${SANS}`, "#fff", { track: "-1px" });
    ink(ctx, "TUE 09", 112, -208, `500 12px ${MONO}`, "#fff", { align: "right", alpha: 0.55, track: "1.5px" });
    ctx.lineWidth = 26; ctx.lineCap = "round"; ctx.strokeStyle = "rgb(255 255 255 / .08)"; ctx.beginPath(); ctx.arc(0, -70, 92, 0, 7); ctx.stroke();
    const ring = ctx.createLinearGradient(-90, -160, 90, 20); ring.addColorStop(0, "#ffd36b"); ring.addColorStop(0.5, "#ff7a59"); ring.addColorStop(1, "#ff4f8b");
    ctx.strokeStyle = ring; ctx.beginPath(); ctx.arc(0, -70, 92, -Math.PI / 2, Math.PI * 1.05); ctx.stroke();
    ink(ctx, "7,482", 0, -62, `700 44px ${SANS}`, "#fff", { align: "center", track: "-2px" });
    ink(ctx, "STEPS", 0, -34, `500 12px ${MONO}`, "#fff", { align: "center", alpha: 0.55, track: "2px" });
    [["5.2", "km"], ["412", "kcal"]].forEach(([n, u], i) => {
      round(ctx, -116 + i * 122, 62, 110, 84, 18); fill(ctx, "rgb(255 255 255 / .07)");
      ink(ctx, n, -100 + i * 122, 110, `700 30px ${SANS}`, "#fff", { track: "-1px" });
      ink(ctx, u.toUpperCase(), -100 + i * 122, 132, `500 11px ${MONO}`, "#fff", { alpha: 0.5, track: "1.5px" });
    });
    round(ctx, -116, 164, 232, 60, 30); fill(ctx, "#ff7a59");
    ink(ctx, "Start a run", 0, 202, `700 19px ${SANS}`, "#1a0f0a", { align: "center" });
    ctx.restore();
  } },
  { name: "Oro Roasters", kind: "Branding & Identity", draw(ctx) {
    ctx.fillStyle = "#1f3b2c"; ctx.fillRect(0, 0, 600, 800);
    ctx.save(); ctx.translate(196, 250); ctx.strokeStyle = "#efe6cf"; ctx.lineWidth = 7;
    for (let i = 0; i < 13; i++) { const a = Math.PI + (i / 12) * Math.PI; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 78, Math.sin(a) * 78); ctx.lineTo(Math.cos(a) * 118, Math.sin(a) * 118); ctx.stroke(); }
    ctx.beginPath(); ctx.arc(0, 0, 56, Math.PI, 0); ctx.closePath(); fill(ctx, "#e9a23b");
    ctx.beginPath(); ctx.moveTo(-124, 22); ctx.lineTo(124, 22); ctx.stroke(); ctx.restore();
    ink(ctx, "ORO", 196, 348, `800 54px ${SANS}`, "#efe6cf", { align: "center", track: "14px" });
    ink(ctx, "ROASTERS · EST. 2019", 200, 380, `500 13px ${MONO}`, "#efe6cf", { align: "center", track: "3px", alpha: 0.7 });
    ([[-0.22, 392, 150, "#efe6cf", "#1f3b2c"], [0.12, 330, 236, "#e9a23b", "#1f3b2c"]] as const).forEach(([rot, x, y, paper, inkc]) => {
      ctx.save(); ctx.translate(x + 110, y + 70 + 240); ctx.rotate(rot); shade(ctx, 34, 16, "rgb(0 0 0 / .4)"); round(ctx, -112, -70, 224, 140, 10); fill(ctx, paper); ctx.shadowColor = "transparent";
      ctx.beginPath(); ctx.arc(-76, -34, 15, Math.PI, 0); ctx.closePath(); fill(ctx, inkc);
      ink(ctx, "ORO", -50, -26, `800 20px ${SANS}`, inkc, { track: "4px" });
      ink(ctx, "Ines Carvalho", -90, 22, `700 15px ${SANS}`, inkc);
      ink(ctx, "HEAD ROASTER", -90, 42, `500 10px ${MONO}`, inkc, { track: "1.5px", alpha: 0.7 });
      ctx.restore();
    });
    ["#1f3b2c", "#efe6cf", "#e9a23b", "#b6452c", "#0f1f17"].forEach((c, i) => { round(ctx, 40 + i * 60, 598, 50, 50, 25); fill(ctx, c); ctx.lineWidth = 1.5; ctx.strokeStyle = "rgb(239 230 207 / .35)"; ctx.stroke(); });
    footer(ctx, "Branding & Identity", "Oro Roasters", "2025", "#efe6cf");
  } },
  { name: "Meridian", kind: "SaaS Dashboard", draw(ctx) {
    ctx.fillStyle = "#e9edf5"; ctx.fillRect(0, 0, 600, 800);
    footer(ctx, "SaaS Dashboard", "Meridian", "2026", "#101728", 132);
    ctx.save(); shade(ctx, 50, 26, "rgb(30 50 110 / .22)"); round(ctx, 40, 186, 600, 560, 20); fill(ctx, "#fff"); ctx.restore();
    ctx.save(); round(ctx, 40, 186, 600, 560, 20); ctx.clip();
    ctx.fillStyle = "#101728"; ctx.fillRect(40, 186, 84, 560);
    round(ctx, 62, 208, 40, 40, 12); fill(ctx, "#3d6bff");
    for (let i = 0; i < 5; i++) { round(ctx, 68, 282 + i * 52, 28, 28, 8); fill(ctx, i === 1 ? "rgb(255 255 255 / .22)" : "rgb(255 255 255 / .08)"); }
    ink(ctx, "Revenue", 150, 236, `700 24px ${SANS}`, "#101728", { track: "-.8px" });
    round(ctx, 440, 214, 130, 32, 16); fill(ctx, "#eef2fb");
    ink(ctx, "Last 30 days", 505, 235, `500 13px ${SANS}`, "#3a4763", { align: "center" });
    ([["$84.2k", "MRR", "#3d6bff"], ["2,914", "Seats", "#14b88a"], ["1.8%", "Churn", "#ff8a3d"]] as const).forEach(([n, l, c], i) => {
      const x = 150 + i * 150; round(ctx, x, 262, 136, 92, 14); fill(ctx, "#f5f7fc");
      ink(ctx, l.toUpperCase(), x + 16, 290, `500 11px ${MONO}`, "#3a4763", { track: "1.5px", alpha: 0.75 });
      ink(ctx, n, x + 16, 332, `700 28px ${SANS}`, "#101728", { track: "-1px" });
      ctx.beginPath(); ctx.arc(x + 116, 284, 5, 0, 7); fill(ctx, c);
    });
    const pts = [0.35, 0.42, 0.38, 0.55, 0.5, 0.66, 0.6, 0.78, 0.72, 0.9].map((v, i) => [150 + i * 50, 600 - v * 190] as const);
    for (let i = 0; i < 4; i++) { ctx.fillStyle = "#eef1f7"; ctx.fillRect(150, 420 + i * 60, 460, 1.5); }
    ctx.beginPath(); ctx.moveTo(150, 610);
    pts.forEach(([x, y], i) => { if (!i) ctx.lineTo(x, y); else { const [px, py] = pts[i - 1]; ctx.bezierCurveTo(px + 25, py, x - 25, y, x, y); } });
    ctx.lineTo(600, 610); ctx.closePath();
    const area = ctx.createLinearGradient(0, 410, 0, 610); area.addColorStop(0, "rgb(61 107 255 / .28)"); area.addColorStop(1, "rgb(61 107 255 / 0)");
    ctx.fillStyle = area; ctx.fill();
    ctx.beginPath();
    pts.forEach(([x, y], i) => { if (!i) ctx.moveTo(x, y); else { const [px, py] = pts[i - 1]; ctx.bezierCurveTo(px + 25, py, x - 25, y, x, y); } });
    ctx.lineWidth = 4; ctx.strokeStyle = "#3d6bff"; ctx.stroke();
    const [dx, dy] = pts[7]; ctx.beginPath(); ctx.arc(dx, dy, 8, 0, 7); fill(ctx, "#fff"); ctx.lineWidth = 4; ctx.stroke();
    round(ctx, dx - 44, dy - 52, 88, 34, 10); fill(ctx, "#101728");
    ink(ctx, "$71,340", dx, dy - 30, `700 13px ${SANS}`, "#fff", { align: "center" });
    for (let i = 0; i < 9; i++) { round(ctx, 150 + i * 50, 720 - (20 + (i * 37) % 60), 26, 20 + (i * 37) % 60, 6); fill(ctx, i === 6 ? "#14b88a" : "#dfe6f5"); }
    ctx.restore();
  } },
  { name: "Lumé Skincare", kind: "E-commerce Design", draw(ctx) {
    const bg = ctx.createLinearGradient(0, 0, 0, 800); bg.addColorStop(0, "#f6ddd4"); bg.addColorStop(1, "#eec3b8");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, 600, 800);
    ctx.fillStyle = "#e8b0a3"; ctx.beginPath(); ctx.ellipse(300, 610, 300, 300, 0, Math.PI, 0); ctx.fill();
    ink(ctx, "LUMÉ", 40, 78, `800 22px ${SANS}`, "#4a1f2c", { track: "8px" });
    ink(ctx, "BAG (2)", 560, 76, `500 13px ${MONO}`, "#4a1f2c", { align: "right", track: "2px" });
    ctx.save(); shade(ctx, 40, 22, "rgb(90 30 40 / .35)"); round(ctx, 246, 196, 108, 70, 10); fill(ctx, "#4a1f2c");
    round(ctx, 222, 258, 156, 290, 26);
    const bottle = ctx.createLinearGradient(222, 0, 378, 0); bottle.addColorStop(0, "#fff6f0"); bottle.addColorStop(0.5, "#f3d5c8"); bottle.addColorStop(1, "#fff1ea");
    ctx.fillStyle = bottle; ctx.fill(); ctx.restore();
    round(ctx, 246, 326, 108, 140, 6); ctx.lineWidth = 1.5; ctx.strokeStyle = "rgb(74 31 44 / .5)"; ctx.stroke();
    ink(ctx, "LUMÉ", 300, 368, `800 17px ${SANS}`, "#4a1f2c", { align: "center", track: "5px" });
    ink(ctx, "Rosehip", 300, 400, `200 22px ${SANS}`, "#4a1f2c", { align: "center" });
    ink(ctx, "Night Oil", 300, 426, `700 22px ${SANS}`, "#4a1f2c", { align: "center", track: "-.5px" });
    ink(ctx, "30 ML", 300, 452, `500 10px ${MONO}`, "#4a1f2c", { align: "center", track: "2px", alpha: 0.7 });
    ctx.fillStyle = "rgb(120 50 50 / .25)"; ctx.beginPath(); ctx.ellipse(300, 560, 130, 16, 0, 0, 7); ctx.fill();
    round(ctx, 404, 250, 96, 40, 20); fill(ctx, "#4a1f2c");
    ink(ctx, "€ 48", 452, 277, `700 18px ${SANS}`, "#fff3ec", { align: "center" });
    ctx.save(); shade(ctx, 26, 12, "rgb(90 30 40 / .25)"); round(ctx, 40, 598, 340, 62, 31); fill(ctx, "#4a1f2c"); ctx.restore();
    ink(ctx, "Add to bag", 210, 637, `700 19px ${SANS}`, "#fff3ec", { align: "center" });
    ["#f3d5c8", "#d98f7e", "#4a1f2c"].forEach((c, i) => { ctx.beginPath(); ctx.arc(420 + i * 52, 629, 20, 0, 7); fill(ctx, c); ctx.lineWidth = 2; ctx.strokeStyle = i ? "transparent" : "#4a1f2c"; ctx.stroke(); });
    footer(ctx, "E-commerce Design", "Lumé Skincare", "2026", "#4a1f2c");
  } },
  { name: "Flux Lab", kind: "Creative Development", draw(ctx) {
    ctx.fillStyle = "#070808"; ctx.fillRect(0, 0, 600, 800);
    ctx.strokeStyle = "rgb(255 255 255 / .06)"; ctx.lineWidth = 1;
    for (let i = 1; i < 10; i++) { ctx.beginPath(); ctx.moveTo(i * 60, 0); ctx.lineTo(i * 60, 800); ctx.stroke(); }
    for (let i = 1; i < 14; i++) { ctx.beginPath(); ctx.moveTo(0, i * 60); ctx.lineTo(600, i * 60); ctx.stroke(); }
    ctx.save(); ctx.beginPath(); ctx.rect(0, 130, 600, 480); ctx.clip(); ctx.lineWidth = 2;
    for (let i = 0; i < 46; i++) {
      let x = -20, y = 150 + i * 10.5;
      ctx.beginPath(); ctx.moveTo(x, y);
      for (let s = 0; s < 90; s++) {
        const a = Math.sin(x * 0.011 + i * 0.05) * 1.1 + Math.cos(y * 0.013) * 1 + Math.sin((x + y) * 0.006) * 0.8;
        x += Math.cos(a * 0.55) * 8; y += Math.sin(a * 0.55) * 8; ctx.lineTo(x, y);
      }
      const line = ctx.createLinearGradient(0, 0, 600, 0);
      line.addColorStop(0, "rgb(190 255 60 / .15)"); line.addColorStop(0.33, "#beff3c"); line.addColorStop(0.66, "#3cf0d0"); line.addColorStop(1, "rgb(60 240 208 / .15)");
      ctx.strokeStyle = line; ctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(i * 0.7)); ctx.stroke();
    }
    ctx.restore(); ctx.globalAlpha = 1;
    ink(ctx, "flux.lab", 40, 78, `500 22px ${MONO}`, "#beff3c");
    ink(ctx, "● LIVE", 560, 78, `500 14px ${MONO}`, "#beff3c", { align: "right", track: "2px" });
    round(ctx, 40, 630, 248, 44, 8); ctx.lineWidth = 1.5; ctx.strokeStyle = "rgb(190 255 60 / .5)"; ctx.stroke();
    ink(ctx, "particles: 48,000  fps: 60", 54, 658, `500 13px ${MONO}`, "#beff3c", { alpha: 0.85 });
    footer(ctx, "Creative Development", "Flux Lab", "2026", "#f2f5ee");
  } },
  { name: "Orbit Reel", kind: "3D & Motion Design", draw(ctx) {
    const bg = ctx.createLinearGradient(0, 0, 600, 800); bg.addColorStop(0, "#2a1463"); bg.addColorStop(0.5, "#7a2a8f"); bg.addColorStop(1, "#ff7a45");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, 600, 800);
    const wash = ctx.createRadialGradient(120, 120, 0, 120, 120, 420); wash.addColorStop(0, "rgb(120 170 255 / .5)"); wash.addColorStop(1, "rgb(120 170 255 / 0)");
    ctx.fillStyle = wash; ctx.fillRect(0, 0, 600, 800);
    footer(ctx, "3D & Motion Design", "Orbit Reel", "2026", "#fff4ea", 132);
    ctx.save(); ctx.translate(318, 420); ctx.lineWidth = 30;
    const ring = ctx.createLinearGradient(-240, 0, 240, 0); ring.addColorStop(0, "#ffd9a8"); ring.addColorStop(0.5, "#ff8c5a"); ring.addColorStop(1, "#b04bd6");
    ctx.strokeStyle = ring; ctx.beginPath(); ctx.ellipse(0, 10, 232, 74, -0.32, Math.PI, 0); ctx.stroke();
    shade(ctx, 60, 34, "rgb(30 0 60 / .5)");
    const planet = ctx.createRadialGradient(-48, -58, 0, -48, -58, 190); planet.addColorStop(0, "#fff1d6"); planet.addColorStop(0.33, "#ffa15e"); planet.addColorStop(0.66, "#c2408f"); planet.addColorStop(1, "#3b1670");
    ctx.fillStyle = planet; ctx.beginPath(); ctx.arc(0, 0, 138, 0, 7); ctx.fill();
    ctx.shadowColor = "transparent"; ctx.beginPath(); ctx.ellipse(0, 10, 232, 74, -0.32, 0, Math.PI); ctx.stroke(); ctx.restore();
    ctx.save(); ctx.translate(120, 566); shade(ctx, 30, 16, "rgb(30 0 60 / .45)");
    const cube: [string[], string][] = [[["0,0", "58,-30", "116,0", "58,30"], "#ffe2c2"], [["0,0", "58,30", "58,96", "0,66"], "#ff9a62"], [["116,0", "58,30", "58,96", "116,66"], "#c9477f"]];
    cube.forEach(([pts, color]) => {
      ctx.beginPath();
      pts.forEach((p, i) => { const [x, y] = p.split(",").map(Number); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); });
      ctx.closePath(); fill(ctx, color); ctx.shadowColor = "transparent";
    });
    ctx.restore();
    ctx.beginPath(); ctx.arc(486, 590, 34, 0, 7);
    const marble = ctx.createRadialGradient(474, 578, 0, 474, 578, 44); marble.addColorStop(0, "#e9f0ff"); marble.addColorStop(0.5, "#8fb0ff"); marble.addColorStop(1, "#3d3aa8");
    ctx.fillStyle = marble; ctx.fill();
    round(ctx, 40, 696, 520, 60, 16); fill(ctx, "rgb(20 8 40 / .55)");
    ctx.beginPath(); ctx.moveTo(66, 714); ctx.lineTo(66, 738); ctx.lineTo(86, 726); ctx.closePath(); fill(ctx, "#fff4ea");
    round(ctx, 106, 722, 380, 8, 4); fill(ctx, "rgb(255 255 255 / .2)");
    round(ctx, 106, 722, 236, 8, 4); fill(ctx, "#ffb27a");
    ctx.beginPath(); ctx.arc(342, 726, 10, 0, 7); fill(ctx, "#fff4ea");
    ink(ctx, "00:18", 536, 732, `500 14px ${MONO}`, "#fff4ea", { align: "right" });
  } },
];

export function paintProjects(root: HTMLElement) {
  const sans = getComputedStyle(root).fontFamily;
  if (sans) SANS = sans;
  const probe = document.createElement("i");
  probe.style.fontFamily = "var(--font-mono), ui-monospace, monospace";
  root.append(probe);
  const mono = getComputedStyle(probe).fontFamily;
  probe.remove();
  if (mono) MONO = mono;
  root.querySelectorAll<HTMLCanvasElement>("canvas[role=img]").forEach((canvas, i) => {
    canvas.width = 600;
    canvas.height = 800;
    const ctx = canvas.getContext("2d");
    if (!ctx || !PROJECTS[i]) return;
    ctx.textBaseline = "alphabetic";
    PROJECTS[i].draw(ctx);
  });
}

type LensHandle = NonNullable<ReturnType<typeof attachLens>>;

function Lens({ card, theme, width, gap, radius, opts, auto }: { card?: boolean; theme: "light" | "dark"; width: number; gap: number; radius: number; opts: LensOpts; auto?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const api = useRef<LensHandle | null>(null);
  const optsRef = useRef(opts);
  optsRef.current = opts;
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    paintProjects(root);
    let handle: LensHandle | null = null;
    try { handle = attachLens(root, optsRef.current, LENS_FRAG); } catch { handle = null; }
    api.current = handle;
    const fonts = [200, 500, 700, 800].map((w) => document.fonts.load(`${w} 40px ${SANS}`));
    fonts.push(document.fonts.load(`500 20px ${MONO}`));
    let drop = false;
    Promise.all(fonts).then(() => { if (!drop && root.isConnected) { paintProjects(root); handle?.redraw(); } });
    const timer = auto ? window.setInterval(() => api.current?.next(), 3400) : 0;
    return () => { drop = true; window.clearInterval(timer); handle?.stop(); api.current = null; };
  }, [auto]);
  useEffect(() => { api.current?.set(opts); }, [opts]);
  return (
    <div ref={ref} className={card ? "d-lc" : "p-lc"} data-theme={theme} aria-label="Selected projects" style={{ ["--ui-lc-w" as string]: `${width}px`, ["--ui-lc-gap" as string]: `${gap}px`, ["--ui-lc-r" as string]: `${radius}px` }}>
      <div className="p-lc__track">
        {PROJECTS.map((p) => (
          <figure className="p-lc__slide" key={p.name}><canvas role="img" aria-label={`${p.name}, ${p.kind}`} width={600} height={800} /></figure>
        ))}
      </div>
    </div>
  );
}

/** Home-card preview: a small row that keeps moving. */
export function LiquidCarousel({ mode }: DemoProps) {
  if (mode === "page") return <LiquidCarouselPage />;
  return <Lens card theme="dark" width={104} gap={12} radius={12} auto opts={{ ...LENS_DEFAULTS, reach: 0.34, frost: 0.5, split: 0.6 }} />;
}

/** The component page. Drag the row; the lens bends whatever is leaving the middle. */
export function LiquidCarouselPage() {
  const theme = useOpt<string>("Mode", "Dark") === "Light" ? "light" : "dark";
  const width = useOpt("Card width", 280);
  const gap = useOpt("Space between cards", 28);
  const radius = useOpt("Rounded corners", 26);
  const opts: LensOpts = {
    reach: useOpt("How far the lens comes in", 0.32),
    stretch: useOpt("Sideways pull at the edges", 0.7),
    flare: useOpt("Cards grow taller at the edges", 0.6),
    frost: useOpt("Softness at the edges", 1),
    split: useOpt("Colour split", 1),
    shine: useOpt("Flares and reflections (optional)", 0),
    burn: useOpt("Burning edges (optional)", 0),
    liquid: useOpt("Lens sways with speed", 1),
    float: useOpt("Cards hover at rest", 1),
    drift: useOpt("Glides by itself", 0),
    bounce: useOpt("Bounce when it settles", 0.3),
  };
  return <Lens theme={theme} width={width} gap={gap} radius={radius} opts={opts} />;
}
