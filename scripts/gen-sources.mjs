// Builds the "Copy code" source for every component from the demo files.
// For each component it takes the exported demo plus every helper it uses, the imports it needs
// and the CSS rules for its class names, and writes one self-contained TSX file per component
// into src/generated/sources/<id>.tsx.txt. The component page reads that file at build time.
import fs from "node:fs";
import path from "node:path";
import ts from "typescript";
import postcss from "postcss";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const demoDir = path.join(root, "src/components/demos");
const outDir = path.join(root, "src/generated/sources");
fs.mkdirSync(outDir, { recursive: true });

const tplDir = path.join(root, "src/components/templates");
const tplOutDir = path.join(root, "src/generated/templates");
fs.mkdirSync(tplOutDir, { recursive: true });
const FILES = ["shared.tsx", "page-controls.tsx", "page-overlays.tsx", "page-media.tsx", "page-patterns.tsx"].map((f) => path.join(demoDir, f));
// dashboard templates: shell, model, theme and every industry's data
const TPL_FILES = ["model.tsx", "theme.tsx", "look.tsx", "sop.tsx", "focus.tsx", "data-ops.tsx", "data-field.tsx"].map((f) => path.join(tplDir, f));
const decls = new Map(); // name -> { file, order, text, idents:Set }
const imports = new Map(); // imported name -> module
let order = 0;

function identsOf(node) {
  const s = new Set();
  const walk = (n) => {
    if (ts.isIdentifier(n)) {
      const p = n.parent;
      const isName = p && ((ts.isJsxAttribute(p) && p.name === n) || (ts.isPropertyAssignment(p) && p.name === n) || (ts.isPropertyAccessExpression(p) && p.name === n) || (ts.isPropertySignature(p) && p.name === n));
      if (!isName) s.add(n.text);
    }
    ts.forEachChild(n, walk);
  };
  walk(node);
  return s;
}

for (const f of [...FILES, ...TPL_FILES]) {
  const src = fs.readFileSync(f, "utf8");
  const sf = ts.createSourceFile(f, src, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  for (const st of sf.statements) {
    if (ts.isImportDeclaration(st)) {
      const mod = st.moduleSpecifier.text;
      if (mod.startsWith(".")) continue;
      const nb = st.importClause?.namedBindings;
      if (nb && ts.isNamedImports(nb)) for (const el of nb.elements) imports.set(el.name.text, { mod, typeOnly: st.importClause.isTypeOnly || el.isTypeOnly });
      if (st.importClause?.name) imports.set(st.importClause.name.text, { mod, def: true });
      continue;
    }
    if (ts.isExpressionStatement(st)) continue; // "use client"
    let names = [];
    if (ts.isFunctionDeclaration(st) || ts.isClassDeclaration(st) || ts.isInterfaceDeclaration(st) || ts.isTypeAliasDeclaration(st) || ts.isEnumDeclaration(st)) names = [st.name.text];
    else if (ts.isVariableStatement(st)) names = st.declarationList.declarations.map((d) => d.name.getText(sf));
    if (!names.length) continue;
    // keep leading comments, drop "export" so the file has a single default export
    const full = src.slice(st.getFullStart(), st.getEnd()).replace(/^\s*\n/, "");
    const text = full.replace(/^(\s*(?:\/\*[\s\S]*?\*\/\s*|\/\/[^\n]*\n\s*)*)export\s+/, "$1");
    const rec = { file: f, order: order++, text, idents: identsOf(st), names };
    for (const n of names) decls.set(n, rec);
  }
}

// component id -> page component name, from the PAGE map in the demo index
const idx = fs.readFileSync(path.join(demoDir, "index.tsx"), "utf8");
const pageBlock = idx.slice(idx.indexOf("export const PAGE"), idx.indexOf("};", idx.indexOf("export const PAGE")));
const MAP = {};
for (const m of pageBlock.matchAll(/"?([a-z-]+)"?: ([A-Z][A-Za-z]+)/g)) MAP[m[1]] = m[2];

// layout rules for the Filled/Bordered pair come from demos.css; everything else from page.css
const pairCss = postcss.parse(fs.readFileSync(path.join(demoDir, "demos.css"), "utf8"));
const css = postcss.root();
pairCss.each((n) => { if (n.type === "rule" && /^\.d-(pair|col|tag)\b/.test(n.selector)) css.append(n.clone({ selector: n.selectors.map((x) => ".up-stage " + x).join(", ") })); });
postcss.parse(fs.readFileSync(path.join(demoDir, "page.css"), "utf8")).each((n) => css.append(n.clone()));
postcss.parse(fs.readFileSync(path.join(tplDir, "templates.css"), "utf8")).each((n) => css.append(n.clone()));
const classRe = /\.((?:p|d)-[A-Za-z0-9_-]+)/g;

function cssFor(used) {
  // a rule is kept when every p-/d- class in it is used; ":root[data-tpl-*]" prefixes are fine
  const out = postcss.root();
  const keep = (rule) => {
    const sel = rule.selector;
    if (/\.card-prev|\.card-demo/.test(sel) && !/\.stage/.test(sel)) return null;
    const parts = rule.selectors.filter((s) => {
      if (/\.card-prev|\.card-demo/.test(s)) return false;
      const cls = [...s.matchAll(classRe)].map((m) => m[1]);
      if (!cls.length) return /^\.up-stage\b/.test(s.trim());
      return cls.every((c) => used.has(c));
    });
    if (!parts.length) return null;
    const r = rule.clone(); r.selectors = parts; return r;
  };
  css.each((n) => {
    if (n.type === "rule") { const r = keep(n); if (r) out.append(r); }
    else if (n.type === "atrule" && n.name === "media") {
      const m = n.clone({ nodes: [] });
      n.each((c) => { if (c.type === "rule") { const r = keep(c); if (r) m.append(r); } });
      if (m.nodes.length) out.append(m);
    } else if (n.type === "atrule" && n.name === "keyframes") {
      out.append(n.clone()); // filtered below by name
    }
  });
  // drop keyframes nobody references
  const text = out.toString();
  out.each((n) => { if (n.type === "atrule" && n.name === "keyframes" && !new RegExp(`\\b${n.params}\\b`).test(text.replace(n.toString(), ""))) n.remove(); });
  return out.toString().replace(/\n{3,}/g, "\n\n").trim();
}

const BASE_CSS = `.up-stage { --font-sans: "Manrope", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif; --font-mono: ui-monospace, SFMono-Regular, Menlo, monospace;
  display: grid; place-items: center; min-height: 560px; padding: 32px; border-radius: 18px; background: #0D0D0F; overflow: hidden; }
.up-stage *, .up-stage *::before, .up-stage *::after { box-sizing: border-box; }`;

let count = 0;
for (const [id, exp] of Object.entries(MAP)) {
  const need = new Set(); const stack = [exp, "OptsCtx", "VariantCtx", "optsToVars", "Opts", "Variant"];
  while (stack.length) {
    const n = stack.pop(); if (need.has(n) || !decls.has(n)) continue;
    need.add(n); for (const i of decls.get(n).idents) if (decls.has(i) && !need.has(i)) stack.push(i);
  }
  const recs = [...new Set([...need].map((n) => decls.get(n)))].sort((a, b) => a.order - b.order);
  const body = recs.map((r) => r.text.trim()).join("\n\n");
  const usedIdents = new Set(recs.flatMap((r) => [...r.idents]));
  const byMod = {};
  for (const [name, info] of imports) if (usedIdents.has(name)) (byMod[info.mod] ??= []).push(info.typeOnly ? `type ${name}` : name);
  const importLines = Object.entries(byMod).map(([m, ns]) => `import { ${[...new Set(ns)].sort().join(", ")} } from "${m}";`).join("\n");
  const used = new Set([...body.matchAll(/\b((?:p|d)-[A-Za-z0-9_-]+)/g)].map((m) => m[1]));
  ["d-pair", "d-pair--stack", "d-pair--one", "d-col", "d-tag", "p-spin", "p-sr", "p-row", "p-lit"].forEach((c) => used.add(c));
  const styles = `${BASE_CSS}\n${cssFor(used)}`.replace(/`/g, "\\`").replace(/\$\{/g, "\\${");
  const usesMedia = /\/media\/|\/glass\//.test(body);
  const file = `"use client";
/**
 * ${exp} — copied from DUI.
 * Paste this into a React component file. It needs react and framer-motion (npm i framer-motion).
 * The styles are inside the file, so there is nothing else to import.${usesMedia ? "\n * The pictures load from /media and /glass: put your own images there or change the paths." : ""}
 */
${importLines}

${body}

const STYLES = \`${styles}\`;

/** Drop-in component: the "Copy as" look and the settings you chose on the page are baked in below. */
export default function ${exp}Component() {
  return (
    <div className="up-stage" style={optsToVars(OPTS) as React.CSSProperties}>
      <style>{STYLES}</style>
      <OptsCtx.Provider value={OPTS}>
        <VariantCtx.Provider value={VARIANT}>
          <${exp} />
        </VariantCtx.Provider>
      </OptsCtx.Provider>
    </div>
  );
}

const VARIANT: Variant | null = /*@VARIANT*/null;
const OPTS: Opts = /*@OPTS*/{};
`;
  const finalFile = file;
  fs.writeFileSync(path.join(outDir, `${id}.tsx.txt`), finalFile);
  count++;
}
console.log(`gen-sources: wrote ${count} component sources to src/generated/sources`);

// ---------- Dashboard templates: one self-contained file per industry ----------
function bundle(roots) {
  const need = new Set(); const stack = [...roots];
  while (stack.length) {
    const n = stack.pop(); if (need.has(n) || !decls.has(n)) continue;
    need.add(n); for (const i of decls.get(n).idents) if (decls.has(i) && !need.has(i)) stack.push(i);
  }
  const recs = [...new Set([...need].map((n) => decls.get(n)))].sort((a, b) => a.order - b.order);
  const body = recs.map((r) => r.text.trim()).join("\n\n");
  const usedIdents = new Set(recs.flatMap((r) => [...r.idents]));
  const byMod = {};
  for (const [name, info] of imports) if (usedIdents.has(name)) (byMod[info.mod] ??= []).push(info.typeOnly ? `type ${name}` : name);
  const importLines = Object.entries(byMod).map(([m, ns]) => `import { ${[...new Set(ns)].sort().join(", ")} } from "${m}";`).join("\n");
  const used = new Set([...body.matchAll(/\b((?:p|d)-[A-Za-z0-9_-]+)/g)].map((m) => m[1]));
  ["p-tpl", "p-sr", "p-spin", "p-lit"].forEach((c) => used.add(c));
  return { body, importLines, used };
}
const TPL_BASE = `.up-stage { --font-sans: "Manrope", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif; --font-mono: ui-monospace, SFMono-Regular, Menlo, monospace; }
.up-stage, .up-stage *, .up-stage *::before, .up-stage *::after { box-sizing: border-box; }
.up-stage.p-tpl { min-height: 100vh; }`;
let tcount = 0;
for (const [name, rec] of decls) {
  if (!name.startsWith("TPL_") || !TPL_FILES.includes(rec.file)) continue;
  const m = rec.text.match(/slug: "([a-z0-9-]+)"/); if (!m || !/: TplIndustry = /.test(rec.text)) continue;
  const slug = m[1];
  const { body, importLines, used } = bundle(["SopDashboard", name]);
  const styles = `${TPL_BASE}\n${cssFor(used)}`.replace(/`/g, "\\`").replace(/\$\{/g, "\\${");
  const comp = slug.split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join("").replace(/[^A-Za-z0-9]/g, "") + "Dashboard";
  const file = `"use client";
/**
 * ${comp}: a daily SOP dashboard template, copied from DUI.
 * Paste this into a React component file and render it on a full page. It needs react and framer-motion (npm i framer-motion).
 * Styles are inside the file. To use your own data, edit ${name} below (see the TplIndustry type for every field).
 * Appearance (Light, Dark or System, colour theme, accent, density, corners) is saved in localStorage under "dui:tpl-look".
 */
${importLines}

${body}

const STYLES = \`${styles}\`;

export default function ${comp}() {
  return (
    <div className="up-stage p-tpl">
      <style>{STYLES}</style>
      <SopDashboard t={${name}} />
    </div>
  );
}
`;
  fs.writeFileSync(path.join(tplOutDir, `${slug}.tsx.txt`), file);
  tcount++;
}
console.log(`gen-sources: wrote ${tcount} template sources to src/generated/templates`);
