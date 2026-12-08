import Link from "next/link";
import { Code } from "./ui";

export default function Usage() {
  return (
    <>
      <p>Each component is one default export with two optional props. Everything else is a setting.</p>
      <section id="props">
        <h2>variant and opts</h2>
        <table className="doc-table">
          <thead><tr><th>Prop</th><th>Type</th><th>What it does</th></tr></thead>
          <tbody>
            <tr><td><code>variant</code></td><td><code>&quot;filled&quot; | &quot;bordered&quot; | null</code></td><td>The look. <code>null</code> shows both looks side by side, as on the component page.</td></tr>
            <tr><td><code>opts</code></td><td><code>Record&lt;string, string | number&gt;</code></td><td>Settings by name, exactly as they are named in Customize, for example <code>&quot;Animation speed&quot;</code> or <code>&quot;Wording at rest&quot;</code>. Each component page lists its settings with types and defaults.</td></tr>
          </tbody>
        </table>
        <Code>{`
<HoldToConfirm
  variant="bordered"
  opts={{
    "Wording at rest": "Hold to publish",
    "Wording when done": "Published",
    "How long to hold": 900,
  }}
/>
`}</Code>
        <p>Values you choose in Customize are baked into the copied file. Props you pass win over them.</p>
      </section>
      <section id="looks">
        <h2>Filled and Bordered</h2>
        <p>Most components come in two looks: <b>Filled</b> (solid controls) and <b>Bordered</b> (hairline outlines). Pick one with <code>variant</code>, or with the “Copy as” setting before you copy.</p>
      </section>
      <section id="tokens">
        <h2>Stage tokens</h2>
        <p>The component renders inside a <code>.up-stage</code> element. A few common settings become CSS variables on it, so you can also set them from your own CSS:</p>
        <table className="doc-table">
          <thead><tr><th>Variable</th><th>Setting</th><th>Default</th></tr></thead>
          <tbody>
            <tr><td><code>--ui-accent</code>, <code>--ui-on</code></td><td>Colour</td><td>White on black</td></tr>
            <tr><td><code>--ui-speed</code></td><td>Animation speed</td><td>1</td></tr>
            <tr><td><code>--ui-r</code></td><td>Ends, Corners</td><td>999px (pill)</td></tr>
            <tr><td><code>--ui-h-md</code></td><td>Height</td><td>44px</td></tr>
            <tr><td><code>--ui-border</code></td><td>Outline</td><td>1px</td></tr>
            <tr><td><code>--ui-scale</code></td><td>Size</td><td>1</td></tr>
            <tr><td><code>--ui-font</code></td><td>Font</td><td>Manrope, then your system font</td></tr>
          </tbody>
        </table>
        <Code>{`
/* make every DUI control on the page match your brand */
.up-stage { --ui-accent: #2447F0; --ui-on: #fff; --ui-r: 12px; }
`}</Code>
        <p>The dashboard templates have their own, larger token set. See <Link href="/docs/appearance">Appearance and themes</Link>.</p>
      </section>
      <section id="ts-js">
        <h2>TypeScript or JavaScript</h2>
        <p>Every component is written in TypeScript. The JavaScript version is the same file with the types removed, so it behaves identically. Choose your language in Preferences (the sliders icon in the header) or with the TS / JS switch on the Code tab. DUI has no Tailwind flavour: styles ship as plain, scoped CSS inside each file, so they work with or without Tailwind.</p>
      </section>
    </>
  );
}
