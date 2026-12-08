import Link from "next/link";

const LOG: { date: string; title: string; items: React.ReactNode[] }[] = [
  { date: "9 December 2026", title: "Docs site, live playground and registry", items: [
    <>A docs-style site: sidebar groups, <kbd>⌘</kbd> <kbd>K</kbd> search across components, templates and docs, Preferences for TypeScript or JavaScript and your package manager, and a light theme.</>,
    <>Every component page is now a playground: Preview with a Customize panel, a Code tab whose usage and source follow your settings, a Props table, dependencies and a <Link href="/docs/playground#editor">Live editor</Link>.</>,
    <>A shadcn-compatible registry at <code>/r</code>, <code>/llms.txt</code> and a Copy for AI menu. See <Link href="/docs/cli">CLI, registry and AI</Link>.</>,
    <>Components take <code>variant</code> and <code>opts</code> props, and come in a JavaScript version.</>,
    <>Favourites, and New and Updated badges.</>,
  ] },
  { date: "9 December 2026", title: "Focus layout for templates", items: [
    <>A second dashboard layout, Focus: a dark daily plan with a timeline, glowing widgets and many DUI components. Seven industries open in it, and Appearance › Layout switches any template.</>,
    <>Updated: Dropdown Select reports the picked option, Popover takes a link setting, Dialog centres in the visible part of tall pages, and Tooltip and Hold-to-Confirm can be reused in your own screens.</>,
  ] },
  { date: "8 December 2026", title: "Templates, Site Loader and docs", items: [
    <><Link href="/templates">Daily SOP dashboard templates</Link> for 21 industries, with Appearance settings (Light, Dark or System, colour themes, accent, density, corners).</>,
    <>New: <Link href="/component/site-loader">Site Loader</Link>, a full-screen preloader with inline spinners and skeletons.</>,
    <>Components, Templates and Docs links in the header, and the first docs pages.</>,
  ] },
  { date: "8 December 2026", title: "DUI launches", items: [
    <>The first components, from Liquid Gallery and Fire Cursor to forms and whole blocks, with live settings and Copy code.</>,
  ] },
];

export default function Changelog() {
  return (
    <div className="dx-log">
      {LOG.map((r, i) => (
        <section key={i} id={`r${LOG.length - i}`}>
          <time>{r.date}</time>
          <h2>{r.title}</h2>
          <ul>{r.items.map((x, j) => <li key={j}>{x}</li>)}</ul>
        </section>
      ))}
    </div>
  );
}
