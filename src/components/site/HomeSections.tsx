"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ITEMS } from "@/lib/catalog";
import { GROUPS, SITE_URL, groupSlug, itemsIn } from "@/lib/site";
import { Demo } from "../demos";
import { OptsCtx, optsToVars } from "../demos/shared";
import { useSite } from "./SiteProvider";
import { CopyButton } from "./Code";
import Thanks from "./Thanks";
import { useWaitlist } from "../Waitlist";

const COLOURS = ["", "#2447F0", "#0E7A4E", "#E5484D", "#F5B800"];
const WORDS = ["Hold to delete", "Hold to publish", "Hold to send"];
const DONE = ["Deleted", "Published", "Sent"];

/** A small live playground: three controls drive a real component and the code beside it. */
function Showcase() {
  const [ms, setMs] = useState(1200);
  const [word, setWord] = useState(0);
  const [col, setCol] = useState(1);
  const opts = { "Copy as": "Filled", "How long to hold": ms, "Wording at rest": WORDS[word], "Wording when done": DONE[word], Colour: COLOURS[col] };
  const code = `<HoldToConfirm\n  variant="filled"\n  opts={{\n    "Wording at rest": "${opts["Wording at rest"]}",\n    "How long to hold": ${ms},${COLOURS[col] ? `\n    "Colour": "${COLOURS[col]}",` : ""}\n  }}\n/>`;
  return (
    <div className="hs-show">
      <div className="hs-win hs-win--stage">
        <div className="hs-win__bar"><i /><i /><i /><span>Preview</span></div>
        <div className="up-stage hs-stage" data-copy="Filled" style={optsToVars(opts) as React.CSSProperties}>
          <OptsCtx.Provider value={opts}><div className="stage-in"><Demo id="hold-to-confirm" mode="page" variant="Filled" /></div></OptsCtx.Provider>
        </div>
      </div>
      <div className="hs-side">
        <div className="hs-win">
          <div className="hs-win__bar"><i /><i /><i /><span>Customize</span></div>
          <div className="hs-ctrls">
            <label className="hs-ctrl"><span>How long to hold</span><input type="range" min={400} max={3000} step={100} value={ms} onChange={(e) => setMs(+e.target.value)} /><output>{ms}ms</output></label>
            <div className="hs-ctrl"><span>Wording</span><div className="hs-seg">{WORDS.map((w, i) => <button key={w} type="button" aria-pressed={word === i} onClick={() => setWord(i)}>{w.replace("Hold to ", "")}</button>)}</div></div>
            <div className="hs-ctrl"><span>Colour</span><div className="hs-sw">{COLOURS.map((c, i) => <button key={i} type="button" aria-label={c || "Black and white"} aria-pressed={col === i} onClick={() => setCol(i)} style={{ background: c || "linear-gradient(135deg,#111 50%,#fff 50%)" }} />)}</div></div>
          </div>
        </div>
        <div className="hs-win hs-win--code">
          <div className="hs-win__bar"><i /><i /><i /><span>Example.tsx</span></div>
          <pre><code>{code}</code></pre>
        </div>
      </div>
    </div>
  );
}

function Terminal() {
  const cmd = `npx shadcn@latest add ${SITE_URL}/r/hold-to-confirm.json`;
  const [n, setN] = useState(0);
  useEffect(() => { if (n >= cmd.length + 30) return; const id = setTimeout(() => setN((x) => x + 1), n < cmd.length ? 28 : 60); return () => clearTimeout(id); }, [n, cmd.length]);
  const typed = cmd.slice(0, n);
  return (
    <div className="hs-win hs-term">
      <div className="hs-win__bar"><i /><i /><i /><span>Terminal</span><CopyButton text={cmd} label="Copy" /></div>
      <pre><code><span className="hs-dim">$ </span>{typed}{n < cmd.length && <span className="hs-caret" />}
        {n >= cmd.length + 8 && <>{"\n"}<span className="hs-ok">✔</span> Checking registry.</>}
        {n >= cmd.length + 18 && <>{"\n"}<span className="hs-ok">✔</span> Installing framer-motion.</>}
        {n >= cmd.length + 28 && <>{"\n"}<span className="hs-ok">✔</span> Created 1 file:{"\n"}  - components/dui/hold-to-confirm.tsx</>}
      </code></pre>
    </div>
  );
}

export default function HomeSections() {
  const { openSearch, templates } = useSite();
  const { open } = useWaitlist();
  const names = ITEMS.map((i) => i.name);
  const stats: [string, string][] = [[String(ITEMS.length), "components"], [String(GROUPS.length), "groups"], [String(templates.length), "dashboard templates"], ["TS + JS", "in every file"], ["1", "dependency"]];
  const rise = { initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: "-60px" }, transition: { type: "spring" as const, stiffness: 200, damping: 26 } };
  return (
    <div className="hs">
      <motion.section className="hs-stats" {...rise} aria-label="DUI in numbers">
        {stats.map(([n, l]) => <div key={l}><b>{n}</b><span>{l}</span></div>)}
      </motion.section>

      <div className="hs-marquee" aria-hidden="true">
        {[0, 1].map((r) => (<div key={r} className="hs-marquee__row" data-dir={r}>{[...names, ...names].map((n, i) => <span key={i}>{n}</span>)}</div>))}
      </div>

      <Thanks />

      <motion.section className="hs-sec" {...rise}>
        <span className="hs-kicker">Live playground</span>
        <h2>Tune it, then take exactly what you tuned.</h2>
        <p>Every component page has a Customize panel generated from its settings. The preview and the code follow every change. This one is live too.</p>
        <Showcase />
        <div className="hs-row"><Link className="hs-btn" href="/component/hold-to-confirm">Open the full playground</Link><Link className="hs-btn hs-btn--ghost" href="/docs/playground">How it works</Link></div>
      </motion.section>

      <motion.section className="hs-sec" {...rise}>
        <span className="hs-kicker">Well organised</span>
        <h2>{GROUPS.length} groups. No wall of unrelated parts.</h2>
        <div className="hs-cats">
          {GROUPS.map((g) => (
            <Link key={g.title} href={`/components#${groupSlug(g.title)}`} className="hs-cat">
              <b>{g.title}<span>{g.ids.length}</span></b>
              <small>{g.blurb}</small>
              <em>{itemsIn(g.ids).slice(0, 3).map((i) => i.name).join(" · ")}</em>
            </Link>
          ))}
          <Link href="/templates" className="hs-cat hs-cat--tpl"><b>Templates<span>{templates.length}</span></b><small>Daily SOP dashboards, each in its own layout.</small><em>Restaurant · SaaS / IT ops · Hotel</em></Link>
        </div>
      </motion.section>

      <motion.section className="hs-sec hs-split" {...rise}>
        <div>
          <span className="hs-kicker">One command</span>
          <h2>The code is yours.</h2>
          <p>The shadcn CLI copies the component&apos;s source into your Next.js, Vite, Remix or Astro project. No wrapper library, no runtime package, nothing to lock you in. Or copy it from the Code tab.</p>
          <ul className="hs-list">
            <li><b>TypeScript or JavaScript</b>, from the same source.</li>
            <li><b>Styles inside the file</b>, scoped, so they never clash with yours.</li>
            <li><b>AI-ready</b>: a registry, llms.txt and Copy for AI on every page.</li>
            <li><b>A live editor</b> in the browser to change the code before you take it.</li>
          </ul>
          <div className="hs-row"><Link className="hs-btn" href="/docs/installation">Installation guide</Link><button type="button" className="hs-btn hs-btn--ghost" onClick={() => openSearch()}>Search components <kbd>⌘K</kbd></button></div>
        </div>
        <Terminal />
      </motion.section>

      <motion.section className="hs-cta" {...rise}>
        <h2>Build something people can feel.</h2>
        <p>Start with any component. It is free, and it is yours.</p>
        <div className="hs-row hs-row--c"><Link className="hs-btn" href="/components">Browse components</Link><Link className="hs-btn hs-btn--ghost" href="/docs">Read the docs</Link><button type="button" className="hs-btn hs-btn--ghost" onClick={open}>Get early access</button></div>
      </motion.section>
    </div>
  );
}
