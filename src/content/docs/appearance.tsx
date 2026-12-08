import { TPL_THEMES } from "@/components/templates/theme";

export default function Appearance() {
  return (
    <>
<section id="appearance">
            <h2>Appearance and themes</h2>
            <p>Open a template, then the gear by the search field or <b>Appearance and settings</b> in the user menu (in Focus: <b>Customize</b> or <b>Appearance and layout</b>).</p>
            <table className="doc-table">
              <thead><tr><th>Setting</th><th>Values</th></tr></thead>
              <tbody>
                <tr><td>Layout</td><td>Auto (the template&apos;s default), Xyroo, Focus</td></tr>
                <tr><td>Theme mode</td><td>Light (default), Dark, System (follows the OS and updates live)</td></tr>
                <tr><td>Colour theme</td><td>{TPL_THEMES.map((t) => t[0]).join(", ")}. Xyroo, the warm beige look, is the default.</td></tr>
                <tr><td>Accent colour</td><td>Theme default or one of five accents; drives the stat card, chart bars, mic and badges</td></tr>
                <tr><td>Density</td><td>Comfortable, Compact (smaller gaps, padding and control height)</td></tr>
                <tr><td>Corners</td><td>Round, Soft, Sharp (cards and the DUI controls together)</td></tr>
              </tbody>
            </table>
            <h3 id="how">How it works</h3>
            <p>The choice is saved in <code>localStorage</code> under <code>dui:tpl-look</code>. A small inline script (<code>TPL_LOOK_SCRIPT</code>, added in <code>src/app/templates/layout.tsx</code>) reads it and sets <code>data-tpl-mode</code>, <code>data-tpl-density</code>, <code>data-tpl-radius</code> and the <code>--t-accent</code> / <code>--t-base</code> variables on <code>&lt;html&gt;</code> before the first paint, so there is no flash, and it works with the static export. The layout choice is read when the page hydrates; until then the template&apos;s default renders, behind its loading state.</p>
            <h3 id="tokens">Tokens</h3>
            <p>Everything else is derived from tokens on <code>.up-stage.p-tpl</code>:</p>
            <table className="doc-table">
              <thead><tr><th>Token</th><th>Used for</th></tr></thead>
              <tbody>
                <tr><td><code>--accent</code>, <code>--base</code></td><td>Theme colours; the background gradient mixes them</td></tr>
                <tr><td><code>--bg</code>, <code>--bg2</code>, <code>--shell</code>, <code>--card</code>, <code>--card2</code></td><td>Page, outer container and cards</td></tr>
                <tr><td><code>--ink</code>, <code>--ink2</code>, <code>--line</code></td><td>Text and hairlines</td></tr>
                <tr><td><code>--pill</code>, <code>--pill-ink</code></td><td>Black pill buttons, the bell and the voice card</td></tr>
                <tr><td><code>--tag-crit</code>, <code>--tag-comp</code>, <code>--tag-rout</code>, <code>--tag-task</code></td><td>Pastel tags</td></tr>
                <tr><td><code>--ok</code>, <code>--warn</code>, <code>--bad</code>, <code>--info</code></td><td>Status colours</td></tr>
                <tr><td><code>--r-xl</code>, <code>--r-lg</code>, <code>--r-md</code>, <code>--gap</code>, <code>--pad</code></td><td>Corners and spacing</td></tr>
                <tr><td><code>--fill</code>, <code>--on</code>, <code>--soft</code>, <code>--soft2</code>, <code>--edge</code>, <code>--r</code>, <code>--h</code></td><td>The DUI controls inside (segmented control, select, switch, action button), so they switch with the theme</td></tr>
              </tbody>
            </table>
            <h3 id="add-theme">Add a theme</h3>
            <p>Add a row to <code>TPL_THEMES</code> in <code>src/components/templates/theme.tsx</code>: <code>[&quot;Name&quot;, accent, base]</code>, for example <code>[&quot;Ocean&quot;, &quot;#7FD1E8&quot;, &quot;#E6F0F2&quot;]</code>. It appears in the picker and the pre-paint script picks it up. Dark mode is derived from the same two colours. For deeper changes, override tokens under <code>:root[data-tpl-mode=&quot;dark&quot;] .up-stage.p-tpl</code> in <code>templates.css</code>.</p>
          </section>
    </>
  );
}
