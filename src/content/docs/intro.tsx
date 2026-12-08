import Link from "next/link";
import { ITEMS } from "@/lib/catalog";
import { GROUPS, SITE_URL, groupSlug } from "@/lib/site";
import { TEMPLATES } from "@/components/templates/index";
import { Code } from "./ui";

export default function Intro() {
  return (
    <>
      <p>DUI is a library of interface components built on shaders, springs and physics. Each one is a single React file that you copy into your project and own. There is no package to install and nothing to keep in sync. Tune a component in the live preview, then take exactly the version you tuned.</p>
      <p>There are {ITEMS.length} components in {GROUPS.length} groups, plus {TEMPLATES.length} complete dashboard templates. DUI is made by Nitin Kanish.</p>

      <section id="find">
        <h2>Find a component</h2>
        <p>Browse the groups in the sidebar or on <Link href="/components">All components</Link>, or press <kbd>⌘</kbd> <kbd>K</kbd> (<kbd>Ctrl</kbd> <kbd>K</kbd> on Windows) to search components, templates and these docs. Press the heart on any component to keep it in <Link href="/docs/favourites">Favourites</Link>.</p>
      </section>
      <section id="tune">
        <h2>Tune it live</h2>
        <p>Every component page opens on a live Preview. The <b>Customize</b> panel under it is generated from the component&apos;s settings: sliders, switches, segmented choices, colours and text. Change anything and the preview updates as you go, and so do the usage snippet and the source in the Code tab. The <b>Live editor</b> tab opens the same code in an in-browser editor so you can change it by hand. See <Link href="/docs/playground">Live playground</Link>.</p>
      </section>
      <section id="ship">
        <h2>Add it to your project</h2>
        <p>Install with the shadcn CLI, or copy the source from the Code tab.</p>
        <Code>{`npx shadcn@latest add ${SITE_URL}/r/switch.json`}</Code>
        <p>The <Link href="/docs/installation">Installation</Link> guide covers every option.</p>
      </section>
      <section id="inside">
        <h2>What is inside</h2>
        <div className="dx-cards">
          {GROUPS.map((g) => (
            <Link key={g.title} href={`/components#${groupSlug(g.title)}`} className="dx-card"><b>{g.title}<span>{g.ids.length}</span></b><small>{g.blurb}</small></Link>
          ))}
          <Link href="/templates" className="dx-card"><b>Templates<span>{TEMPLATES.length}</span></b><small>Daily SOP dashboards for {TEMPLATES.length} industries, in the Xyroo and Focus layouts.</small></Link>
        </div>
      </section>
      <section id="principles">
        <h2>Principles</h2>
        <ul>
          <li><b>You own the code.</b> A component lands in your project as one source file with its styles inside, so you can change anything.</li>
          <li><b>Settings first.</b> The details you would want to change are settings, passed through the <code>opts</code> prop, so most changes need no edits to the code.</li>
          <li><b>One dependency.</b> Components need React and framer-motion, nothing else. Each page lists exactly what it needs.</li>
          <li><b>Your language.</b> TypeScript or JavaScript. Pick it once in Preferences (the sliders icon in the header) and every code sample follows it.</li>
        </ul>
      </section>
      <section id="motion">
        <h2>Use motion with care</h2>
        <ul>
          <li>Two or three moving pieces a page is plenty. Save the big effects for the moments that matter.</li>
          <li>Check phones. The shader and simulation effects are the heaviest; give small screens a lighter setting.</li>
          <li>Every component respects the Animation speed setting, so you can calm one down without editing it.</li>
        </ul>
      </section>
    </>
  );
}
