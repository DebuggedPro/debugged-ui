import Link from "next/link";

export default function Playground() {
  return (
    <>
      <p>Every component page is a playground. Try it on <Link href="/component/hold-to-confirm">Hold-to-Confirm</Link>.</p>
      <section id="customize">
        <h2>Customize</h2>
        <p>Under the preview, the Customize panel lists the component&apos;s settings in groups. Each component describes its settings once (a small schema in <code>src/lib/panels.ts</code>), and DUI turns that into controls:</p>
        <table className="doc-table">
          <thead><tr><th>Kind</th><th>Control</th></tr></thead>
          <tbody>
            <tr><td>Choice</td><td>Segmented buttons</td></tr>
            <tr><td>Number</td><td>A slider with its unit (px, ms, ×); drag anywhere on the row</td></tr>
            <tr><td>Colour</td><td>Preset swatches plus a colour picker for any hex value</td></tr>
            <tr><td>On or off</td><td>A switch</td></tr>
            <tr><td>Text</td><td>A field, or a text box for lists with one entry per line</td></tr>
          </tbody>
        </table>
        <p>The preview updates live. The replay button above the preview plays the entrance again, and <b>Reset</b> (or <kbd>R</kbd>) goes back to the defaults. The width buttons show the component at desktop or phone width. The same schema also builds the Props table on each page.</p>
      </section>
      <section id="code">
        <h2>Code tab</h2>
        <ul>
          <li><b>Install</b>: the shadcn command, or the dependency command for a manual install, for npm, pnpm, yarn or bun.</li>
          <li><b>Usage</b>: a snippet with your current settings as props. Change a slider and the snippet changes.</li>
          <li><b>Source</b>: the full file in TypeScript or JavaScript, with your look and settings baked in.</li>
        </ul>
        <p>Everything has a copy button.</p>
      </section>
      <section id="editor">
        <h2>Live editor</h2>
        <p>The Live editor tab opens the component and a small <code>App</code> file in an editor that runs in your browser (Sandpack). Edit either file and the preview on the right rebuilds as you type. It starts from your Customize settings. <b>Open Sandbox</b> saves a copy to CodeSandbox. Nothing runs on a DUI server; the editor needs an internet connection to load packages.</p>
      </section>
      <section id="keys">
        <h2>Shortcuts</h2>
        <table className="doc-table">
          <tbody>
            <tr><td><kbd>⌘</kbd> <kbd>K</kbd> or <kbd>Ctrl</kbd> <kbd>K</kbd></td><td>Search components, templates and docs</td></tr>
            <tr><td><kbd>C</kbd></td><td>Copy the configured code</td></tr>
            <tr><td><kbd>R</kbd></td><td>Reset the settings</td></tr>
          </tbody>
        </table>
      </section>
    </>
  );
}
