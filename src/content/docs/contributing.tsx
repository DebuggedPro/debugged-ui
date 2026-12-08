import { Code } from "./ui";

export default function Contributing() {
  return (
    <>
      <p>DUI is one Next.js app. The site, the demos and the copyable source all come from the same files.</p>
      <section id="setup">
        <h2>Set up</h2>
        <Code>{`
npm install
npm run dev     # generates the sources and the registry, then starts Next.js
`}</Code>
      </section>
      <section id="component">
        <h2>Add a component</h2>
        <ol>
          <li>Write the page demo in one of <code>src/components/demos/page-*.tsx</code> and export it, for example <code>export function MyThingPage()</code>. Add the small card version in <code>media.tsx</code>, <code>controls.tsx</code> or <code>overlays.tsx</code>.</li>
          <li>Register both in the <code>CARD</code> and <code>PAGE</code> maps in <code>src/components/demos/index.tsx</code>.</li>
          <li>Add an entry to <code>ITEMS</code> in <code>src/lib/catalog.ts</code> (id, name, category, status, summary, lead).</li>
          <li>Add its settings to <code>PANELS</code> in <code>src/lib/panels.ts</code>.</li>
          <li>Put its id in a sidebar group in <code>GROUPS</code> in <code>src/lib/site.ts</code>.</li>
        </ol>
        <p>Run <code>npm run gen</code> to see the copyable file, the JavaScript version and the registry item it produces.</p>
      </section>
      <section id="settings">
        <h2>Add settings</h2>
        <p>Demos read settings by name with <code>useOpt(&quot;Name&quot;, fallback)</code> and <code>useFlag(&quot;Name&quot;)</code>. Add a row with the same name to the component&apos;s panel: <code>seg</code>, <code>range</code> (min, max, step, unit), <code>check</code>, <code>swatch</code> or <code>text</code>. The Customize panel, the usage snippet and the Props table pick it up automatically.</p>
      </section>
      <section id="rules">
        <h2>Rules for copyable code</h2>
        <ul>
          <li>Top-level names must be unique across the demo files; the generator bundles them by name.</li>
          <li>Write class names as literals (<code>p-…</code> or <code>d-…</code>). Use data attributes for state, not class names built from strings, so the generator keeps the right CSS.</li>
          <li>Put styles in <code>page.css</code> under <code>.up-stage</code>.</li>
          <li>Only import react and framer-motion.</li>
        </ul>
      </section>
      <section id="checks">
        <h2>Before you open a PR</h2>
        <Code>{`
npm run lint
npx tsc --noEmit
npm run build   # static export
`}</Code>
      </section>
    </>
  );
}
