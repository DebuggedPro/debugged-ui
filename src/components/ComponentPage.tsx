"use client";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ITEMS, type Item } from "@/lib/catalog";
import { PANELS } from "@/lib/panels";
import { SITE_URL, badgeOf, groupOf, groupSlug, pascal, GROUPS } from "@/lib/site";
import { Demo } from "./demos";
import { OptsCtx, optsToVars } from "./demos/shared";
import DocsShell, { BadgeTag, Svg } from "./site/DocsShell";
import CodeBlock, { CopyButton, copyText } from "./site/Code";
import { Control, describe } from "./site/Controls";
import { useSite } from "./site/SiteProvider";

const LiveEditor = dynamic(() => import("./site/LiveEditor"), { ssr: false, loading: () => <div className="dx-editor dx-editor--loading"><span className="dx-spin" />Starting the editor…</div> });

type Vals = Record<string, string | number>;
const PM_RUN = { npm: "npx", pnpm: "pnpm dlx", yarn: "yarn dlx", bun: "bunx --bun" } as const;
const PM_ADD = { npm: "npm i", pnpm: "pnpm add", yarn: "yarn add", bun: "bun add" } as const;
const ICON = {
  heart: "M12 20.3s-7.6-4.5-7.6-10.2A4.3 4.3 0 0 1 12 7.4a4.3 4.3 0 0 1 7.6 2.7c0 5.7-7.6 10.2-7.6 10.2Z",
  share: "M12 15V4m0 0L8 8m4-4 4 4M6 12v6.5A1.5 1.5 0 0 0 7.5 20h9a1.5 1.5 0 0 0 1.5-1.5V12",
  spark: "M12 3v4M12 17v4M3 12h4M17 12h4M6.3 6.3l2.5 2.5M15.2 15.2l2.5 2.5M6.3 17.7l2.5-2.5M15.2 8.8l2.5-2.5",
  replay: "M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4",
  reset: "M5 12h14M5 12l4-4M5 12l4 4",
  desktop: "M3 5h18v11H3zM8 20h8M12 16v4",
  mobile: "M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1ZM11 18h2",
  chev: "M6 9l6 6 6-6",
};

/** Fills the copied source with the look and the settings chosen in Customize. */
function buildCode(source: string, variant: string, changed: Vals) {
  const v = variant === "Bordered" ? "\"bordered\"" : variant === "Filled" ? "\"filled\"" : "null";
  return source.replace(/\/\*@VARIANT\*\/\s*null/, v).replace(/\/\*@OPTS\*\/\s*\{\}/, JSON.stringify(changed, null, 2).replace(/\n/g, "\n  "));
}
const literal = (v: string | number) => (typeof v === "number" ? String(v) : JSON.stringify(v));
function usageCode(item: Item, variant: string | undefined, changed: Vals, lang: "ts" | "js") {
  const name = pascal(item.name);
  const props: string[] = [];
  if (variant) props.push(`variant="${variant.toLowerCase()}"`);
  const keys = Object.keys(changed);
  if (keys.length) props.push(`opts={{\n${keys.map((k) => `        ${JSON.stringify(k)}: ${literal(changed[k]).replace(/\n/g, "\\n")},`).join("\n")}\n      }}`);
  const jsx = props.length ? `<${name}\n      ${props.join("\n      ")}\n    />` : `<${name} />`;
  void lang;
  return `import ${name} from "@/components/dui/${item.id}";\n\nexport default function Example() {\n  return (\n    ${jsx}\n  );\n}\n`;
}

function CopyForAI({ item, install, configured, usage }: { item: Item; install: string; configured: string; usage: string }) {
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("");
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { if (!open) return; const off = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); }; addEventListener("pointerdown", off); return () => removeEventListener("pointerdown", off); }, [open]);
  const prompt = `Add the DUI "${item.name}" component to my React project.\n\n${item.summary}\n\n1. Install it: ${install}\n   (or save ${SITE_URL}/r/${item.id}.json's file as components/dui/${item.id}.tsx). It needs react and framer-motion; the styles are inside the file.\n2. Use it like this:\n\n${usage}\nSettings go in the \`opts\` prop (setting name -> value). Docs: ${SITE_URL}/component/${item.id}`;
  const act = async (label: string, text: string) => { const ok = await copyText(text); setNote(ok ? `${label} copied` : "Copy failed"); setOpen(false); setTimeout(() => setNote(""), 1600); };
  return (
    <div className="dx-ai" ref={box}>
      <button type="button" className="dx-ghost" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)}><Svg d={ICON.spark} size={15} />Copy for AI<Svg d={ICON.chev} size={14} /></button>
      <AnimatePresence>
        {open && (
          <motion.div className="dx-pop dx-pop--menu" role="menu" initial={{ opacity: 0, y: -6, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -4 }} transition={{ type: "spring", stiffness: 520, damping: 34 }}>
            <span className="dx-pop__label">Copy</span>
            <button type="button" role="menuitem" onClick={() => act("Prompt", prompt)}>Copy prompt</button>
            <button type="button" role="menuitem" onClick={() => act("Configured code", configured)}>Copy configured code</button>
            <button type="button" role="menuitem" onClick={() => act("Usage", usage)}>Copy usage</button>
            <button type="button" role="menuitem" onClick={() => act("Install command", install)}>Copy install command</button>
            <span className="dx-pop__label">Open in</span>
            <a role="menuitem" href={`https://chatgpt.com/?q=${encodeURIComponent(prompt)}`} target="_blank" rel="noreferrer">ChatGPT</a>
            <a role="menuitem" href={`https://claude.ai/new?q=${encodeURIComponent(prompt)}`} target="_blank" rel="noreferrer">Claude</a>
          </motion.div>
        )}
      </AnimatePresence>
      <span className="dx-note" role="status" aria-live="polite">{note}</span>
    </div>
  );
}

export default function ComponentPage({ item, source, sourceJs, deps }: { item: Item; source: string; sourceJs: string; deps: string[] }) {
  const { prefs, setPrefs, favs, toggleFav } = useSite();
  const panel = PANELS[item.id] ?? PANELS.default;
  const rows = useMemo(() => panel.groups.flatMap((g) => g.rows), [panel]);
  const initial = useMemo<Vals>(() => Object.fromEntries(rows.map((r) => [r.name, r.def ?? (r.opts ? r.opts[0] : "")])), [rows]);
  const [vals, setVals] = useState<Vals>(initial);
  const [tab, setTab] = useState<"preview" | "code" | "editor">("preview");
  const [run, setRun] = useState(0);
  const [size, setSize] = useState<"desktop" | "mobile">("desktop");
  const [install, setInstall] = useState<"cli" | "manual">("cli");
  const [toast, setToast] = useState("");
  const [shut, setShut] = useState<Set<number>>(new Set());
  const toastT = useRef<ReturnType<typeof setTimeout>>(undefined);
  const say = (t: string) => { setToast(t); clearTimeout(toastT.current); toastT.current = setTimeout(() => setToast(""), 1700); };

  const hasLook = rows.some((r) => r.name === "Copy as");
  const look = hasLook ? String(vals["Copy as"]) : undefined;
  const changed = useMemo(() => { const c: Vals = {}; for (const k of Object.keys(vals)) if (k !== "Copy as" && vals[k] !== initial[k]) c[k] = vals[k]; return c; }, [vals, initial]);
  const nChanged = Object.keys(initial).filter((k) => vals[k] !== initial[k]).length;
  const lang = prefs.lang;
  const configured = buildCode(lang === "ts" ? source : sourceJs, look ?? "", changed);
  const usage = usageCode(item, look, changed, lang);
  const installCmd = `${PM_RUN[prefs.pm]} shadcn@latest add ${SITE_URL}/r/${item.id}.json`;
  const depsCmd = `${PM_ADD[prefs.pm]} ${deps.join(" ")}`;
  const reset = () => { setVals(initial); setRun((r) => r + 1); };
  const fav = favs.includes(item.id);
  const related = (GROUPS.find((g) => g.ids.includes(item.id))?.ids ?? []).filter((id) => id !== item.id).map((id) => ITEMS.find((i) => i.id === id)!).slice(0, 4);
  const idx = ITEMS.findIndex((i) => i.id === item.id);

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest("input,textarea,select,[contenteditable],.sp-wrapper") || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "r" || e.key === "R") reset();
      if (e.key === "c" || e.key === "C") copyText(configured).then((ok) => say(ok ? "Configured code copied" : "Copy failed"));
    };
    addEventListener("keydown", k); return () => removeEventListener("keydown", k);
  });

  return (
    <DocsShell wide>
      <article className="cp">
        <nav className="cp-crumbs" aria-label="Breadcrumb"><Link href="/components">Components</Link><span>/</span><Link href={`/components#${groupSlug(groupOf(item.id))}`}>{groupOf(item.id)}</Link></nav>
        <header className="cp-head">
          <div>
            <h1>{item.name}<BadgeTag b={badgeOf(item)} /></h1>
            <p>{item.summary}</p>
          </div>
          <div className="cp-acts">
            <button type="button" className="dx-iconbtn dx-iconbtn--line" aria-pressed={fav} aria-label={fav ? "Remove from favourites" : "Add to favourites"} onClick={() => { toggleFav(item.id); say(fav ? "Removed from favourites" : "Added to favourites"); }} data-fav={fav}><Svg d={ICON.heart} size={16} /></button>
            <button type="button" className="dx-iconbtn dx-iconbtn--line" aria-label="Copy link" onClick={async () => say((await copyText(`${location.origin}/component/${item.id}`)) ? "Link copied" : "Copy failed")}><Svg d={ICON.share} size={16} /></button>
            <CopyForAI item={item} install={installCmd} configured={configured} usage={usage} />
          </div>
        </header>

        <div className="cp-tabsrow">
          <div className="dx-tabs" role="tablist" aria-label="View">
            {([["preview", "Preview"], ["code", "Code"], ["editor", "Live editor"]] as const).map(([k, l]) => (
              <button key={k} type="button" role="tab" id={`tab-${k}`} aria-selected={tab === k} aria-controls={`panel-${k}`} onClick={() => setTab(k)}>{l}{k === "editor" && <span className="dx-badge dx-badge--new">Beta</span>}</button>
            ))}
          </div>
          {tab === "preview" && (
            <div className="cp-tools">
              <div className="dx-tabs dx-tabs--icon" role="radiogroup" aria-label="Preview width">
                <button type="button" role="radio" aria-checked={size === "desktop"} aria-label="Desktop width" onClick={() => setSize("desktop")}><Svg d={ICON.desktop} size={16} /></button>
                <button type="button" role="radio" aria-checked={size === "mobile"} aria-label="Phone width" onClick={() => setSize("mobile")}><Svg d={ICON.mobile} size={16} /></button>
              </div>
            </div>
          )}
          {tab !== "preview" && (
            <div className="dx-tabs dx-tabs--sm" role="radiogroup" aria-label="Language">
              {(["ts", "js"] as const).map((l) => <button key={l} type="button" role="radio" aria-checked={lang === l} onClick={() => setPrefs({ lang: l })}>{l === "ts" ? "TS" : "JS"}</button>)}
            </div>
          )}
        </div>

        {tab === "preview" && (
          <section id="panel-preview" role="tabpanel" aria-labelledby="tab-preview">
            <div className="cp-stagewrap" data-size={size}>
              <div className="stage up-stage cp-stage" data-copy={String(vals["Copy as"] ?? "")} style={optsToVars(vals) as React.CSSProperties}>
                <OptsCtx.Provider value={vals}><div className="stage-in" key={run}><Demo id={item.id} mode="page" variant={String(vals["Copy as"] ?? "Filled")} /></div></OptsCtx.Provider>
              </div>
              <div className="cp-stagebar">
                <button type="button" className="dx-iconbtn" aria-label="Replay (R resets)" title="Replay" onClick={() => setRun((r) => r + 1)}><Svg d={ICON.replay} size={16} /></button>
              </div>
            </div>
            <section className="cp-custom" aria-labelledby="customize">
              <header>
                <h2 id="customize">Customize</h2>
                <span className="cp-custom__hint">{rows.length} settings · the preview and the code follow every change</span>
                {nChanged > 0 && <button type="button" className="dx-ghost" onClick={reset}>Reset<b>{nChanged}</b></button>}
              </header>
              <div className="cp-custom__grid ctrls-like">
                {panel.groups.map((g, gi) => (
                  <div key={g.title} className={`grp cp-grp ${shut.has(gi) ? "" : "is-open"}`}>
                    <h3 className="grp__h"><button className="grp__head" type="button" aria-expanded={!shut.has(gi)} onClick={() => setShut((s) => { const n = new Set(s); if (n.has(gi)) n.delete(gi); else n.add(gi); return n; })}><span>{g.title}</span><Svg d={ICON.chev} size={15} /></button></h3>
                    {!shut.has(gi) && <div className="grp__body">{g.rows.map((r) => <Control key={r.name} row={r} value={vals[r.name]} onChange={(v) => setVals((s) => ({ ...s, [r.name]: v }))} />)}</div>}
                  </div>
                ))}
              </div>
            </section>
          </section>
        )}

        {tab === "code" && (
          <section id="panel-code" role="tabpanel" aria-labelledby="tab-code" className="cp-code">
            <div className="cp-card">
              <div className="cp-card__head">
                <h2>Install</h2>
                <div className="dx-tabs dx-tabs--sm" role="radiogroup" aria-label="Install method">
                  <button type="button" role="radio" aria-checked={install === "cli"} onClick={() => setInstall("cli")}>CLI</button>
                  <button type="button" role="radio" aria-checked={install === "manual"} onClick={() => setInstall("manual")}>Manual</button>
                </div>
                <div className="dx-tabs dx-tabs--sm" role="radiogroup" aria-label="Package manager">
                  {(["npm", "pnpm", "yarn", "bun"] as const).map((p) => <button key={p} type="button" role="radio" aria-checked={prefs.pm === p} onClick={() => setPrefs({ pm: p })}>{p}</button>)}
                </div>
              </div>
              {install === "cli" ? (
                <>
                  <CodeBlock code={installCmd} lang="sh" onCopied={(ok) => say(ok ? "Install command copied" : "Copy failed")} />
                  <p className="cp-note">Adds <code>components/dui/{item.id}.tsx</code> through the shadcn CLI and installs {deps.join(", ")}. With <code>&quot;tsx&quot;: false</code> in components.json, shadcn writes JavaScript. <Link href="/docs/cli">How the registry works</Link></p>
                </>
              ) : (
                <>
                  <CodeBlock code={depsCmd} lang="sh" onCopied={(ok) => say(ok ? "Command copied" : "Copy failed")} />
                  <p className="cp-note">Then save the source below as <code>components/dui/{item.id}.{lang === "ts" ? "tsx" : "jsx"}</code>. The styles are inside the file.</p>
                </>
              )}
            </div>
            <div className="cp-card"><div className="cp-card__head"><h2>Usage</h2><span className="cp-card__sub">{nChanged ? `${nChanged} setting${nChanged > 1 ? "s" : ""} from Customize` : "Default settings"}</span></div>
              <CodeBlock code={usage} title={`Example.${lang === "ts" ? "tsx" : "jsx"}`} onCopied={(ok) => say(ok ? "Usage copied" : "Copy failed")} />
            </div>
            <div className="cp-card"><div className="cp-card__head"><h2>Source</h2><span className="cp-card__sub">{configured.split("\n").length} lines · your look and settings are baked in</span></div>
              <CodeBlock code={configured} title={`${item.id}.${lang === "ts" ? "tsx" : "jsx"}`} max={36} onCopied={(ok) => say(ok ? "Source copied" : "Copy failed")} />
            </div>
          </section>
        )}

        {tab === "editor" && (
          <section id="panel-editor" role="tabpanel" aria-labelledby="tab-editor">
            <LiveEditor id={item.id} component={configured} usage={usage} lang={lang} />
            <p className="cp-note">The editor runs in your browser with Sandpack. It starts from your current Customize settings. “Open Sandbox” saves a copy to CodeSandbox.</p>
          </section>
        )}

        <section className="cp-sec" aria-labelledby="props">
          <h2 id="props">Props</h2>
          <div className="cp-table-wrap">
            <table className="cp-table">
              <thead><tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
              <tbody>
                <tr><td><code>variant</code></td><td><code>&quot;filled&quot; | &quot;bordered&quot; | null</code></td><td><code>{hasLook ? "null" : "null"}</code></td><td>{hasLook ? "The look. null shows Filled and Bordered side by side, as on this page." : "This component has one look."}</td></tr>
                <tr><td><code>opts</code></td><td><code>Record&lt;string, string | number&gt;</code></td><td><code>{"{}"}</code></td><td>Settings by name, listed below. Anything you leave out uses the default.</td></tr>
              </tbody>
            </table>
          </div>
          <h3 className="cp-h3">Settings ({rows.filter((r) => r.name !== "Copy as").length})</h3>
          <div className="cp-table-wrap">
            <table className="cp-table">
              <thead><tr><th>Setting</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
              <tbody>
                {rows.filter((r) => r.name !== "Copy as").map((r) => { const d = describe(r); return (<tr key={r.name}><td><code>{JSON.stringify(r.name)}</code></td><td><code>{d.type}</code></td><td><code>{d.def}</code></td><td>{d.desc}</td></tr>); })}
              </tbody>
            </table>
          </div>
        </section>

        <section className="cp-sec" aria-labelledby="deps">
          <h2 id="deps">Dependencies</h2>
          <p className="cp-muted">{deps.length} required package{deps.length === 1 ? "" : "s"}, plus React 18 or newer.</p>
          <div className="cp-deps">
            <code>{depsCmd}</code><CopyButton text={depsCmd} onCopied={(ok) => say(ok ? "Command copied" : "Copy failed")} />
          </div>
        </section>

        {item.lead && (
          <section className="cp-sec" aria-labelledby="about"><h2 id="about">About</h2><p className="cp-muted">{item.lead}</p>{item.note && <p className="cp-muted">Try it: {item.note}</p>}</section>
        )}

        <section className="cp-sec" aria-labelledby="related">
          <h2 id="related">Related components</h2>
          <div className="cp-related">
            {related.map((r) => (<Link key={r.id} href={`/component/${r.id}`} className="cp-rel"><b>{r.name}<BadgeTag b={badgeOf(r)} /></b><span>{r.summary}</span></Link>))}
          </div>
          <div className="cp-pager">
            {idx > 0 && <Link href={`/component/${ITEMS[idx - 1].id}`}>← {ITEMS[idx - 1].name}</Link>}
            <Link href="/components">All components</Link>
            {idx < ITEMS.length - 1 && <Link href={`/component/${ITEMS[idx + 1].id}`}>{ITEMS[idx + 1].name} →</Link>}
          </div>
        </section>
        <footer className="cp-foot"><span>DUI by Nitin Kanish</span><span>Shortcuts: <kbd>C</kbd> copy configured code · <kbd>R</kbd> reset · <kbd>⌘K</kbd> search</span></footer>
      </article>
      <AnimatePresence>{toast && (<motion.div className="dx-toast" role="status" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }}>{toast}</motion.div>)}</AnimatePresence>
    </DocsShell>
  );
}
