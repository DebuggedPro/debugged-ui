import Link from "next/link";
import { Code } from "./ui";
import { TEMPLATES } from "@/components/templates/index";

export default function Templates() {
  return (
    <>
<section id="templates">
            <h2>Templates</h2>
            <p><Link href="/templates">Templates</Link> are complete dashboards for a manager&apos;s day, built around a daily SOP (standard operating procedure). The same data can sit in six layouts, and each industry opens in the one that fits the work.</p>
            <p>The layouts are <b>Xyroo</b> (the warm board below), <b>Focus</b> (a dark daily plan, see <a href="#focus">Focus layout</a>), <b>Ledger</b> (numbers, a chart and a table), <b>Queue</b> (who is up now), <b>Board</b> (to do, in progress, done) and <b>Book</b> (the day as a timetable). Appearance can switch any template to another layout.</p>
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
              {TEMPLATES.map((t) => (<li key={t.slug}><Link href={`/templates/${t.slug}`}>{t.name}</Link> <span>{t.org} · {(t.layout ?? "xyroo").replace(/^./, (c) => c.toUpperCase())}</span></li>))}
            </ul>
          </section>
<section id="focus">
            <h2>Focus layout</h2>
            <p>Focus is a premium dark “daily plan” for the same SOP. It lives in <code>src/components/templates/focus.tsx</code> (<code>TplFocus</code>) with <code>p-tfx-*</code> styles in <code>templates.css</code>. <code>SopDashboard</code> keeps the state (steps done, tasks, checks, alerts, notes) and hands it to whichever layout is active, so ticking a step in one layout is the same data in the other.</p>
            <p>Default Focus templates: {TEMPLATES.filter((t) => t.layout === "focus").map((t, i, a) => (<span key={t.slug}><Link href={`/templates/${t.slug}`}>{t.name}</Link>{i < a.length - 1 ? ", " : "."}</span>))} Set <b>Layout</b> in Appearance to open any industry in Focus, or in Ledger, Queue, Board or Book.</p>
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
    </>
  );
}
