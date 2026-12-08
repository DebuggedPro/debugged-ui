import Link from "next/link";
import InnerNav from "@/components/InnerNav";
import Footer from "@/components/Footer";
import { TEMPLATES } from "@/components/templates/index";
import { TPL_THEMES } from "@/components/templates/theme";
import "./docs.css";

export const metadata = { title: "Docs · DUI", description: "How to use the DUI loaders, the daily SOP dashboard templates and their appearance settings." };

const Code = ({ children }: { children: string }) => <pre className="doc-code"><code>{children.trim()}</code></pre>;

export default function Docs() {
  return (
    <>
      <InnerNav />
      <div className="doc">
        <aside className="doc-toc" aria-label="On this page">
          <b>On this page</b>
          <a href="#loaders">Web Loader and Site Loader</a>
          <a href="#templates">Templates</a>
          <a href="#focus">Focus layout</a>
          <a href="#model">SOP data model</a>
          <a href="#add">Add or customise an industry</a>
          <a href="#appearance">Appearance and themes</a>
          <a href="#copy">Copy or use a template</a>
        </aside>
        <main className="doc-main">
          <span className="doc-kicker">Docs</span>
          <h1>Loaders, templates and themes</h1>
          <p className="doc-lead">DUI is a library of copy-paste React components. This page covers the loaders, the daily SOP dashboard templates built from those components, and the appearance settings that restyle them.</p>

          <section id="loaders">
            <h2>Web Loader and Site Loader</h2>
            <p>There are two loaders. <Link href="/component/web-loader">Web Loader</Link> is the living web of dots and strings. <Link href="/component/site-loader">Site Loader</Link> is everything a site needs while it loads, and it can use the Web Loader as its brand mark.</p>
            <h3>Variants</h3>
            <table className="doc-table">
              <thead><tr><th>Type</th><th>What it is</th><th>Use it for</th></tr></thead>
              <tbody>
                <tr><td>Full screen</td><td>A cover with your brand, a mark (Web, Ring or Counter only), a 0–100% counter, a status line and a bar. At 100% it wipes up and reveals the page.</td><td>First load of a site or an app.</td></tr>
                <tr><td>Spinner</td><td>Ring spinners in any size, three dots, a button that shows a spinner while it works, and a syncing status pill.</td><td>Buttons, rows, cards and background work.</td></tr>
                <tr><td>Skeleton</td><td>Shimmering placeholder bars and blocks that turn into the real content.</td><td>Lists, cards and dashboards while data loads.</td></tr>
              </tbody>
            </table>
            <p>Each one comes in the Filled and Bordered looks, like every DUI component.</p>
            <h3>Settings</h3>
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
            <h3>Building blocks and props</h3>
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
            <h3>Usage</h3>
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

          <section id="templates">
            <h2>Templates</h2>
            <p><Link href="/templates">Templates</Link> are complete dashboards for a manager&apos;s day, built around a daily SOP (standard operating procedure). Every industry uses the same shell, so each one is only data.</p>
            <p>There are two layouts over the same data and state: <b>Xyroo</b>, the warm board described below, and <b>Focus</b>, a dark daily plan (see <a href="#focus">Focus layout</a>). Each template has a default and the Layout setting in Appearance switches any template between them.</p>
            <h3>The shell (Xyroo layout)</h3>
            <ul>
              <li><b>Top bar</b>: the Xyroo logo and the industry, centred section links, a My shift / Team pill (DUI Segmented Control) and a round notification bell with a popover.</li>
              <li><b>Greeting row</b>: “Hi, Kanes!” with a user menu (appearance and settings, profile, sign out), today&apos;s focus in the centre, and the team&apos;s avatars with a +N badge.</li>
              <li><b>Left column</b>: a site picker (DUI Dropdown Select), the big daily completion %, a “Today&apos;s numbers” stat card with Statistic and Trend views, and compliance checks.</li>
              <li><b>Centre column</b>: a floating, slightly rotated stack of SOP cards for each routine (opening, shift, closing) plus a Tasks tab. Each card has a tag, When / Owner / Reminder, the owner&apos;s avatar, and Mark done or “Ask Xyroo to start”. Ticking a card updates the completion %.</li>
              <li><b>Right column</b>: Quick requests (alerts and exceptions, with play buttons and + Set task), a Voice handover card (“Say something to Xyroo”) and handover notes with a DUI Action Button.</li>
              <li><b>Detail row</b>: a chart (today vs. a reference, or the last 7 days), an activity feed and a data table with a filter.</li>
              <li><b>States</b>: skeletons and a spinner from Site Loader while the day loads, empty states for cleared lists, filters with no rows and sections without data, and a settings drawer.</li>
            </ul>
            <p>The layout is three columns on wide screens, two below 1180px and one below 900px, where the section links move into a menu.</p>
            <h3>Industries ({TEMPLATES.length})</h3>
            <ul className="doc-cols">
              {TEMPLATES.map((t) => (<li key={t.slug}><Link href={`/templates/${t.slug}`}>{t.name}</Link> <span>{t.org}{t.layout === "focus" ? " · Focus" : ""}</span></li>))}
            </ul>
          </section>

          <section id="focus">
            <h2>Focus layout</h2>
            <p>Focus is a premium dark “daily plan” for the same SOP. It lives in <code>src/components/templates/focus.tsx</code> (<code>TplFocus</code>) with <code>p-tfx-*</code> styles in <code>templates.css</code>. <code>SopDashboard</code> keeps the state (steps done, tasks, checks, alerts, notes) and hands it to whichever layout is active, so ticking a step in one layout is the same data in the other.</p>
            <p>Default Focus templates: {TEMPLATES.filter((t) => t.layout === "focus").map((t, i, a) => (<span key={t.slug}><Link href={`/templates/${t.slug}`}>{t.name}</Link>{i < a.length - 1 ? ", " : "."}</span>))} Every other template opens in Xyroo; set <b>Layout</b> to Focus in Appearance to use it anywhere.</p>
            <h3>What is on the page, and which DUI component it uses</h3>
            <table className="doc-table">
              <thead><tr><th>Part</th><th>SOP data</th><th>DUI components</th></tr></thead>
              <tbody>
                <tr><td>Top bar</td><td>Xyroo logo in the accent colour, the industry&apos;s sections with an underlined active link, and a Kanes user pill with a menu (Appearance and layout, Notifications, Sign out)</td><td>Tooltip toolbar (glass icon buttons with shortcuts), Framer <code>layoutId</code> underline</td></tr>
                <tr><td>Loading</td><td>About a second while today&apos;s SOP loads</td><td>Site Loader <code>Preloader</code> with the Web Loader mark and <code>useLoadProgress</code></td></tr>
                <tr><td>Heading row</td><td>“Your daily plan / Stay on track today”, a “Keep it going!” card with the critical steps left and the next step</td><td>Web Loader canvas as the card&apos;s orb, cursor light, Popover (Share), Dialog (+ Add widget), gradient Customize button that opens Appearance</td></tr>
                <tr><td>Daily goals</td><td>Today&apos;s date, critical steps completed as X/Y with progress dots, and arrows that step through the routines</td><td>Glass round buttons</td></tr>
                <tr><td>Shift time</td><td>Live time since the first step of the day, pause or resume</td><td>Hold-to-Confirm (“Hold to end shift”), cursor light</td></tr>
                <tr><td>Quality score</td><td>Checks passed and steps done as a %, plus two KPIs</td><td>Animated amber glow under a reeded-glass overlay, cursor light</td></tr>
                <tr><td>Pace chart</td><td>The template&apos;s chart: dark bars, gold for the current and peak hour, the average as a dashed line, “Current score”</td><td>Spring-animated bars</td></tr>
                <tr><td>Daily timeline</td><td>Every SOP step as a pill at its due time, stacked in lanes, with priority dots (Critical = High priority, Compliance or Task = Important, Routine = Low priority), overdue outline and a Now line. Tap a pill to mark it done.</td><td>Segmented Control (All, Critical, Open), toasts, an Add an event dialog with two Dropdown Selects and a Spinner</td></tr>
                <tr><td>Bottom row</td><td>Quick requests, today&apos;s tasks and handover notes (“Say something to Xyroo”)</td><td>Action Button (Post note), loading dots while listening</td></tr>
              </tbody>
            </table>
            <p>The Focus container is always dark. The accent (gold with the default Xyroo theme), density and corners still follow Appearance, and the page around it follows Light or Dark. Widgets go from three columns to one below 900px, the section links move into a menu, and the timeline scrolls sideways to the current time.</p>
            <p>To make Focus the default for an industry, add <code>layout: &quot;focus&quot;</code> to its <code>TplIndustry</code> object.</p>
          </section>

          <section id="model">
            <h2>SOP data model</h2>
            <p>The types live in <code>src/components/templates/model.tsx</code>. An industry is one <code>TplIndustry</code> object:</p>
            <Code>{`
interface TplIndustry {
  slug: string; name: string; blurb: string; icon: string /* SVG path, 24×24 */; accent: string;
  layout?: "xyroo" | "focus"; // default layout; Appearance > Layout can override it
  org: string; site: string; sites: string[]; role: string; team: number;
  now: string;   // "10:40" — steps due before this and not done show as overdue
  focus: string; // today's focus, under the title
  nav: string[]; // top bar sections; the first one is the dashboard
  kpis: TplKpi[]; routines: TplRoutine[]; tasks: TplTask[]; checks: TplCheck[];
  alerts: TplAlert[]; notes: TplNote[]; feed: TplFeed[]; table: TplTable; chart: TplChart;
}
interface TplRoutine { name: string; window: string; steps: TplStep[] }
interface TplStep { id; label; owner; due; tag: "Critical" | "Compliance" | "Routine" | "Task"; done; assist }
`}</Code>
            <p>Small parsers let you write the data as short lines, one record per line, fields split by <code>|</code>:</p>
            <table className="doc-table">
              <thead><tr><th>Parser</th><th>Line format</th></tr></thead>
              <tbody>
                <tr><td><code>tSop</code></td><td><code># Routine | 07:00–10:00</code> starts a routine, then <code>step | owner | due | flags</code>. Flags: <code>!</code> critical, <code>c</code> compliance, <code>t</code> task, <code>x</code> already done, <code>a</code> show “Ask Xyroo to start”.</td></tr>
                <tr><td><code>tKpis</code></td><td><code>value | label | delta | ok/warn/bad/info | 1,2,3,4,5</code> (the last field is the sparkline)</td></tr>
                <tr><td><code>tTasks</code></td><td><code>title | owner | due | todo/doing/late/done | High/Medium/Low</code></td></tr>
                <tr><td><code>tChecks</code></td><td><code>label | standard | pass/fail/pending | by</code></td></tr>
                <tr><td><code>tAlerts</code></td><td><code>tone | time | title | detail</code></td></tr>
                <tr><td><code>tNotes</code> / <code>tFeed</code></td><td><code>from | shift | time | text</code> / <code>time | who | text</code></td></tr>
                <tr><td><code>tTable</code></td><td><code>tTable(title, &quot;Col, Col, Status&quot;, rows)</code>; the last cell of each row is <code>tone:Status</code></td></tr>
                <tr><td><code>tChart</code></td><td><code>tChart(title, unit, labels, today, reference, referenceLabel, last7days)</code>, all comma lists</td></tr>
              </tbody>
            </table>
          </section>

          <section id="add">
            <h2>Add or customise an industry</h2>
            <ol>
              <li>Copy an existing object in <code>src/components/templates/data-ops.tsx</code> or <code>data-field.tsx</code>, for example <code>TPL_RESTAURANT</code>, and rename it <code>TPL_YOUR_INDUSTRY</code>. The name must start with <code>TPL_</code>.</li>
              <li>Give it a new <code>slug</code> (it becomes <code>/templates/&lt;slug&gt;</code>), a name, blurb, icon path and accent.</li>
              <li>Rewrite the routines, tasks, checks, alerts, notes, feed, table and chart lines for that business.</li>
              <li>Add it to the <code>TEMPLATES</code> array in <code>src/components/templates/index.tsx</code>.</li>
              <li>Run <code>npm run dev</code>. <code>npm run gen</code> runs first and writes its copy-paste file to <code>src/generated/templates/&lt;slug&gt;.tsx.txt</code>.</li>
            </ol>
            <p>To change the layout for every industry, edit <code>SopDashboard</code> in <code>src/components/templates/sop.tsx</code> and the <code>p-tpl-*</code> styles in <code>templates.css</code>. Brand and user names are the <code>TPL_BRAND</code> and <code>TPL_USER</code> constants at the top of <code>sop.tsx</code>.</p>
          </section>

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
            <h3>How it works</h3>
            <p>The choice is saved in <code>localStorage</code> under <code>dui:tpl-look</code>. A small inline script (<code>TPL_LOOK_SCRIPT</code>, added in <code>src/app/templates/layout.tsx</code>) reads it and sets <code>data-tpl-mode</code>, <code>data-tpl-density</code>, <code>data-tpl-radius</code> and the <code>--t-accent</code> / <code>--t-base</code> variables on <code>&lt;html&gt;</code> before the first paint, so there is no flash, and it works with the static export. The layout choice is read when the page hydrates; until then the template&apos;s default renders, behind its loading state.</p>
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
            <h3>Add a theme</h3>
            <p>Add a row to <code>TPL_THEMES</code> in <code>src/components/templates/theme.tsx</code>: <code>[&quot;Name&quot;, accent, base]</code>, for example <code>[&quot;Ocean&quot;, &quot;#7FD1E8&quot;, &quot;#E6F0F2&quot;]</code>. It appears in the picker and the pre-paint script picks it up. Dark mode is derived from the same two colours. For deeper changes, override tokens under <code>:root[data-tpl-mode=&quot;dark&quot;] .up-stage.p-tpl</code> in <code>templates.css</code>.</p>
          </section>

          <section id="copy">
            <h2>Copy or use a template</h2>
            <ol>
              <li>Open a template from <Link href="/templates">Templates</Link> and press <b>Copy code</b>.</li>
              <li>Install the one dependency: <code>npm i framer-motion</code>.</li>
              <li>Save the file, for example <code>restaurant-dashboard.tsx</code>, and render its default export on a full page.</li>
              <li>Replace the mock data: edit the <code>TPL_…</code> object near the end of the file, or pass your own object of type <code>TplIndustry</code> to <code>SopDashboard</code>.</li>
            </ol>
            <Code>{`
// app/dashboard/page.tsx (Next.js App Router)
import RestaurantDashboard from "./restaurant-dashboard";

export default function Page() {
  return <RestaurantDashboard />;
}
`}</Code>
            <p>The copied file holds the shell, the DUI controls it uses, the industry&apos;s data and every style, about 100 KB of source. Checklist ticks, notes and acknowledgements are kept in React state, so connect them to your API when you wire it up. In a copied file the appearance is applied right after mount; add <code>TPL_LOOK_SCRIPT</code> to your page head if you want it before the first paint too.</p>
          </section>
        </main>
      </div>
      <div className="doc-foot"><Footer /></div>
    </>
  );
}
