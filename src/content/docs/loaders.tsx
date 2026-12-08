import Link from "next/link";
import { Code } from "./ui";


export default function Loaders() {
  return (
    <>
<section id="loaders">
            <h2>Web Loader and Site Loader</h2>
            <p>There are two loaders. <Link href="/component/web-loader">Web Loader</Link> is the living web of dots and strings. <Link href="/component/site-loader">Site Loader</Link> is everything a site needs while it loads, and it can use the Web Loader as its brand mark.</p>
            <h3 id="variants">Variants</h3>
            <table className="doc-table">
              <thead><tr><th>Type</th><th>What it is</th><th>Use it for</th></tr></thead>
              <tbody>
                <tr><td>Full screen</td><td>A cover with your brand, a mark (Web, Ring or Counter only), a 0–100% counter, a status line and a bar. At 100% it wipes up and reveals the page.</td><td>First load of a site or an app.</td></tr>
                <tr><td>Spinner</td><td>Ring spinners in any size, three dots, a button that shows a spinner while it works, and a syncing status pill.</td><td>Buttons, rows, cards and background work.</td></tr>
                <tr><td>Skeleton</td><td>Shimmering placeholder bars and blocks that turn into the real content.</td><td>Lists, cards and dashboards while data loads.</td></tr>
              </tbody>
            </table>
            <p>Each one comes in the Filled and Bordered looks, like every DUI component.</p>
            <h3 id="settings">Settings</h3>
            <table className="doc-table">
              <thead><tr><th>Setting</th><th>Values</th><th>Default</th></tr></thead>
              <tbody>
                <tr><td>Type</td><td>Full screen, Spinner, Skeleton</td><td>Full screen</td></tr>
                <tr><td>Mark</td><td>Web, Ring, Counter</td><td>Web</td></tr>
                <tr><td>Brand</td><td>Any text</td><td>DUI</td></tr>
                <tr><td>Messages</td><td>Comma-separated status lines, shown in turn as the count rises</td><td>Loading fonts, Fetching data, Almost there</td></tr>
                <tr><td>Colour</td><td>Black and white or an accent</td><td>Black and white</td></tr>
                <tr><td>Load time</td><td>800–6000 ms</td><td>2400</td></tr>
                <tr><td>Animation speed</td><td>0.5–2×</td><td>1</td></tr>
                <tr><td>Shimmer</td><td>On, Off</td><td>On</td></tr>
              </tbody>
            </table>
            <h3 id="pieces">Building blocks and props</h3>
            <table className="doc-table">
              <thead><tr><th>Piece</th><th>Props</th></tr></thead>
              <tbody>
                <tr><td><code>Spinner</code></td><td><code>size?: number</code> (px, default 20), <code>label?: string</code> (screen-reader text, default “Loading”)</td></tr>
                <tr><td><code>Dots</code></td><td><code>label?: string</code></td></tr>
                <tr><td><code>Skel</code></td><td><code>w?: number | string</code> (default 100%), <code>h?: number</code> (default 12), <code>r?: number</code> (corner radius, default 6)</td></tr>
                <tr><td><code>Preloader</code></td><td><code>v: &quot;filled&quot; | &quot;bordered&quot;</code>, <code>pct: number</code>, <code>brand: string</code>, <code>messages: string[]</code>, <code>mark: &quot;Web&quot; | &quot;Ring&quot; | &quot;Counter&quot;</code>. Covers its nearest positioned parent.</td></tr>
                <tr><td><code>useLoadProgress(run, ms)</code></td><td>Returns 0–100, easing toward 100 over <code>ms</code> and slowing near the end. Change <code>run</code> to start again.</td></tr>
              </tbody>
            </table>
            <h3 id="usage">Usage</h3>
            <p>Open <Link href="/component/site-loader">Site Loader</Link>, pick a type and settings, then press Copy code. Paste it into a file and render the default export. The settings you chose are baked in.</p>
            <Code>{`
// app/loading-demo.tsx
import SiteLoader from "./site-loader"; // the file you copied

export default function Page() {
  return <SiteLoader />;
}

// Inside your own components, the pieces work on their own:
<button disabled={saving}>{saving ? <Spinner size={16} label="Saving" /> : "Save"}</button>
{loading ? <Skel h={108} r={12} /> : <Chart />}
`}</Code>
          </section>
    </>
  );
}
