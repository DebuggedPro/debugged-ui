"use client";
import { useEffect, useRef } from "react";
import { attachLens, paintProjects, PROJECTS, type LensOpts } from "./liquid-carousel";
import { useOpt, type DemoProps } from "./shared";

/* Lens preamble shared by one carousel. The fragment that follows is only this material. */

const LENS_HEAD = `#version 300 es
precision highp float;
uniform sampler2D uScene; uniform vec2 uRes;
uniform float uDpr, uReach, uStretch, uFlare, uFrost, uShine, uSplit, uLiquid, uVel, uSlosh, uTime, uDark, uBurn;
out vec4 o;
vec4 scene(vec2 p){ vec2 uv = p / uRes; vec2 e = step(vec2(0.), uv) * step(uv, vec2(1.)); return textureLod(uScene, uv, 0.) * e.x * e.y; }
vec4 sceneSoft(vec2 p, float lod){ vec2 uv = p / uRes; vec2 e = step(vec2(0.), uv) * step(uv, vec2(1.)); return textureLod(uScene, uv, lod) * e.x * e.y; }
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
`;

const SOLID_FRAG = LENS_HEAD + `void main(){
  vec2 p = gl_FragCoord.xy; float half_ = uRes.x * .5; float d = abs(p.x - half_) / half_;
  float start = 1. - 2. * clamp(uReach, .08, .48);
  vec4 c = scene(p);
  float plate = smoothstep(start - .002, start + .03, d);
  vec3 stone = mix(vec3(.16,.16,.18), vec3(.04,.04,.05), clamp(uDark, 0., 1.));
  float cover = clamp(plate * (.55 + .4 * uFrost), 0., 1.) * smoothstep(.04, .2, c.a);
  c.rgb = mix(c.rgb, stone, cover);
  float rule = smoothstep(start - .008, start + .002, d) * (1. - smoothstep(start + .002, start + .02, d));
  c.rgb = mix(c.rgb, vec3(.92,.93,.95), clamp(rule, 0., 1.) * smoothstep(.2, .55, c.a));
  o = c;
}`;

const GASEOUS_FRAG = LENS_HEAD + `void main(){
  vec2 p = gl_FragCoord.xy; float half_ = uRes.x * .5; float side = p.x < half_ ? -1. : 1.;
  float d = abs(p.x - half_) / half_;
  float start = 1. - 2. * clamp(uReach, .08, .48);
  float g = clamp((d - start) / max(.001, 1. - start), 0., 1.);
  float g2 = g * g * (3. - 2. * g);
  if (g2 < .001) { o = scene(p); return; }
  vec3 col = vec3(0.); float al = 0., wsum = 0.;
  for (int i = 0; i < 14; i++) {
    float u = (float(i) + .5) / 14. - .5;
    float w = exp(-u * u * 5.);
    float lift = (-.4 - u * u) * g2 * (36. + 80. * uFlare) * uDpr;
    lift += sin(uTime * .65 + p.x * .012 + float(i)) * 14. * uDpr * g2;
    float spread = u * g2 * (36. + 48. * uFrost) * uDpr + side * uSlosh * 16. * uDpr * g2;
    vec4 c = sceneSoft(vec2(p.x + spread, p.y + lift), 1.2 + g2 * 2.8);
    col += c.rgb * w; al += c.a * w; wsum += w;
  }
  col /= wsum; al /= wsum;
  float gray = dot(col, vec3(.3, .5, .2));
  col = mix(col, vec3(gray), .5 * g2);
  vec3 haze = mix(vec3(.72,.8,.9), vec3(.9,.93,.96), clamp(uDark, 0., 1.));
  float veil = clamp(g2 * (.28 + .4 * uFrost), 0., .82) * smoothstep(.04, .22, al);
  col = mix(col, haze, veil);
  o = vec4(col, al);
}`;

const VAPOR_FRAG = LENS_HEAD + `void main(){
  vec2 p = gl_FragCoord.xy; float half_ = uRes.x * .5;
  float d = abs(p.x - half_) / half_;
  float start = 1. - 2. * clamp(uReach, .08, .48);
  float g = clamp((d - start) / max(.001, 1. - start), 0., 1.);
  float g2 = g * g * (3. - 2. * g);
  float rise = g2 * (16. + 100. * uFlare) * uDpr;
  vec3 col = vec3(0.); float al = 0., wsum = 0.;
  for (int i = 0; i < 12; i++) {
    float u = (float(i) + .5) / 12. - .5;
    float w = exp(-u * u * 7.);
    float y = p.y - rise + u * g2 * 42. * uDpr * (.5 + uFrost);
    float x = p.x + sin(y * .025 + uTime * 1.3 + float(i)) * 5. * uDpr * g2;
    vec4 c = scene(vec2(x, y));
    col += c.rgb * w; al += c.a * w; wsum += w;
  }
  col /= max(wsum, .0001); al /= max(wsum, .0001);
  float streak = smoothstep(.62, 1., sin(p.x * .09 + p.y * .012 - uTime * 2.4));
  col = mix(col, vec3(.92,.97,1.), clamp(g2 * (.16 + .5 * streak * uFrost), 0., .8));
  o = vec4(col, al * (1. - g2 * .5));
}`;

const TEXTURE_FRAG = LENS_HEAD + `void main(){
  vec2 p = gl_FragCoord.xy; float half_ = uRes.x * .5;
  float d = abs(p.x - half_) / half_;
  float start = 1. - 2. * clamp(uReach, .08, .48);
  float g = clamp((d - start) / max(.001, 1. - start), 0., 1.);
  float cell = mix(22., 6., clamp(uFrost, 0., 2.) * .5) * uDpr;
  vec2 id = floor(p / cell); vec2 f = fract(p / cell);
  float n = hash(id), n2 = hash(id + vec2(19., 7.));
  vec2 shift = (vec2(n, n2) - .5) * cell * 1.7 * g;
  shift.x += uSlosh * 10. * uDpr * g + sin(id.y * .7 + uTime) * 3. * uDpr * g;
  vec4 c = scene(p + shift);
  float yarn = step(.62, abs(f.x - .5) + abs(f.y - .5));
  float thread = step(.78, fract(f.x * 4. + n * 3.)) + step(.78, fract(f.y * 4. + n2 * 5.));
  c.rgb *= 1. - g * (.28 * yarn + .16 * clamp(thread, 0., 1.));
  o = c;
}`;

const MOISTURE_FRAG = LENS_HEAD + `void main(){
  vec2 p = gl_FragCoord.xy; float half_ = uRes.x * .5;
  float d = abs(p.x - half_) / half_;
  float start = 1. - 2. * clamp(uReach, .08, .48);
  float g = clamp((d - start) / max(.001, 1. - start), 0., 1.);
  float g2 = g * g * (3. - 2. * g);
  vec4 base = scene(p);
  if (g2 < .02 || base.a < .2) { o = base; return; }
  float cell = mix(72., 34., clamp(uFrost, 0., 2.) * .35) * uDpr;
  vec2 id = floor(p / cell); vec2 f = fract(p / cell) - .5;
  float n = hash(id);
  vec2 c = (vec2(hash(id + 1.3), hash(id + 4.7)) - .5) * .28;
  c.y += fract(uTime * (.07 + n * .16) + n) * .12;
  vec2 q = f - c;
  float rad = .26 + .14 * n;
  float dist = length(q);
  float blob = smoothstep(rad, rad * .42, dist);
  float rim = smoothstep(rad + .03, rad - .05, dist) * (1. - smoothstep(rad * .75, rad * .42, dist));
  vec2 refr = q * blob * (12. + 26. * uFrost) * uDpr;
  vec4 col = scene(p + refr);
  if (col.a < .2) col = base;
  col.rgb = mix(col.rgb, col.rgb * vec3(.55,.72,.88), blob * .65);
  float spec = exp(-pow(length(q - vec2(-.06, -.08)) / .04, 2.)) * blob;
  col.rgb += vec3(.96,.98,1.) * spec;
  col.rgb += vec3(.78,.9,1.) * rim * .7;
  o = vec4(mix(base.rgb, col.rgb, g2 * blob), base.a);
}`;

type LensHandle = NonNullable<ReturnType<typeof attachLens>>;

function MatterLens({ shader, card, theme, width, gap, radius, opts, auto, matter }: {
  shader: string; card?: boolean; theme: "light" | "dark"; width: number; gap: number; radius: number; opts: LensOpts; auto?: boolean; matter: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const api = useRef<LensHandle | null>(null);
  const optsRef = useRef(opts);
  optsRef.current = opts;
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    paintProjects(root);
    let handle: LensHandle | null = null;
    try { handle = attachLens(root, optsRef.current, shader); }
    catch (err) { console.error(err); handle = null; }
    api.current = handle;
    let drop = false;
    const fonts = [200, 500, 700, 800].map((w) => document.fonts.load(`${w} 40px Manrope, system-ui, sans-serif`));
    fonts.push(document.fonts.load("500 20px ui-monospace, monospace"));
    Promise.all(fonts).then(() => { if (!drop && root.isConnected) { paintProjects(root); handle?.redraw(); } });
    const timer = auto ? window.setInterval(() => api.current?.next(), 3400) : 0;
    return () => { drop = true; window.clearInterval(timer); handle?.stop(); api.current = null; };
  }, [auto, shader]);
  useEffect(() => { api.current?.set(opts); }, [opts]);
  return (
    <div ref={ref} className={card ? "d-lc" : "p-lc"} data-theme={theme} data-matter={matter} aria-label={`${matter} carousel`} style={{ ["--ui-lc-w" as string]: `${width}px`, ["--ui-lc-gap" as string]: `${gap}px`, ["--ui-lc-r" as string]: `${radius}px` }}>
      <div className="p-lc__track">
        {PROJECTS.map((p) => (
          <figure className="p-lc__slide" key={p.name}><canvas role="img" aria-label={`${p.name}, ${p.kind}`} width={600} height={800} /></figure>
        ))}
      </div>
    </div>
  );
}

const still = (reach: number, frost: number, flare = 0): LensOpts => ({ reach, stretch: 0, flare, frost, split: 0, shine: 0, burn: 0, liquid: 0.15, float: 0.2, drift: 0, bounce: 0.15 });

export function SolidCarousel({ mode }: DemoProps) {
  if (mode === "page") return <SolidCarouselPage />;
  return <MatterLens card matter="solid" shader={SOLID_FRAG} theme="dark" width={104} gap={10} radius={8} auto opts={still(0.46, 1.5)} />;
}
export function GaseousCarousel({ mode }: DemoProps) {
  if (mode === "page") return <GaseousCarouselPage />;
  return <MatterLens card matter="gaseous" shader={GASEOUS_FRAG} theme="dark" width={104} gap={10} radius={18} auto opts={{ ...still(0.48, 1.4, 1.2), liquid: 0.8, float: 1.4 }} />;
}
export function VaporCarousel({ mode }: DemoProps) {
  if (mode === "page") return <VaporCarouselPage />;
  return <MatterLens card matter="vapor" shader={VAPOR_FRAG} theme="dark" width={104} gap={10} radius={16} auto opts={{ ...still(0.44, 1.1, 1.4), liquid: 0.4 }} />;
}
export function TextureCarousel({ mode }: DemoProps) {
  if (mode === "page") return <TextureCarouselPage />;
  return <MatterLens card matter="texture" shader={TEXTURE_FRAG} theme="dark" width={104} gap={10} radius={6} auto opts={still(0.46, 1.6)} />;
}
export function MoistureCarousel({ mode }: DemoProps) {
  if (mode === "page") return <MoistureCarouselPage />;
  return <MatterLens card matter="moisture" shader={MOISTURE_FRAG} theme="dark" width={104} gap={10} radius={20} auto opts={still(0.48, 1.8)} />;
}

export function SolidCarouselPage() {
  const theme = useOpt<string>("Mode", "Dark") === "Light" ? "light" : "dark";
  const width = useOpt("Card width", 280), gap = useOpt("Space between cards", 28), radius = useOpt("Rounded corners", 26);
  const reach = useOpt("How far the slab comes in", 0.36), frost = useOpt("Darken at the sides", 1);
  return <MatterLens matter="solid" shader={SOLID_FRAG} theme={theme} width={width} gap={gap} radius={radius} opts={still(reach, frost)} />;
}
export function GaseousCarouselPage() {
  const theme = useOpt<string>("Mode", "Dark") === "Light" ? "light" : "dark";
  const width = useOpt("Card width", 280), gap = useOpt("Space between cards", 28), radius = useOpt("Rounded corners", 26);
  const reach = useOpt("How far the haze comes in", 0.42), frost = useOpt("Billow", 1.2), flare = useOpt("Lift", 1);
  return <MatterLens matter="gaseous" shader={GASEOUS_FRAG} theme={theme} width={width} gap={gap} radius={radius} opts={{ ...still(reach, frost, flare), liquid: 0.9, float: 1.2 }} />;
}
export function VaporCarouselPage() {
  const theme = useOpt<string>("Mode", "Dark") === "Light" ? "light" : "dark";
  const width = useOpt("Card width", 280), gap = useOpt("Space between cards", 28), radius = useOpt("Rounded corners", 26);
  const reach = useOpt("How far the mist comes in", 0.36), flare = useOpt("Rise", 1.3), frost = useOpt("Streaks", 1);
  return <MatterLens matter="vapor" shader={VAPOR_FRAG} theme={theme} width={width} gap={gap} radius={radius} opts={{ ...still(reach, frost, flare), liquid: 0.35 }} />;
}
export function TextureCarouselPage() {
  const theme = useOpt<string>("Mode", "Dark") === "Light" ? "light" : "dark";
  const width = useOpt("Card width", 280), gap = useOpt("Space between cards", 28), radius = useOpt("Rounded corners", 26);
  const reach = useOpt("How far the grain comes in", 0.4), frost = useOpt("Weave", 1.2);
  return <MatterLens matter="texture" shader={TEXTURE_FRAG} theme={theme} width={width} gap={gap} radius={radius} opts={still(reach, frost)} />;
}
export function MoistureCarouselPage() {
  const theme = useOpt<string>("Mode", "Dark") === "Light" ? "light" : "dark";
  const width = useOpt("Card width", 280), gap = useOpt("Space between cards", 28), radius = useOpt("Rounded corners", 26);
  const reach = useOpt("How far the wet edge comes in", 0.34), frost = useOpt("Bead size", 1.1);
  return <MatterLens matter="moisture" shader={MOISTURE_FRAG} theme={theme} width={width} gap={gap} radius={radius} opts={still(reach, frost)} />;
}
