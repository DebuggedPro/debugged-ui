import Link from "next/link";
import { SITE_URL } from "@/lib/site";
import { Code } from "./ui";

export default function Installation() {
  return (
    <>
      <p>Every component installs as source code you own. Pull it in with one CLI command, or copy the file by hand.</p>
      <section id="cli">
        <h2>With the CLI</h2>
        <ol>
          <li>If your project has not used shadcn before, run <code>npx shadcn@latest init</code> once. It creates <code>components.json</code>.</li>
          <li>Add a component by its registry URL:</li>
        </ol>
        <Code>{`npx shadcn@latest add ${SITE_URL}/r/switch.json`}</Code>
        <p>It writes <code>components/dui/switch.tsx</code> and installs framer-motion. Swap <code>switch</code> for any component id; the id is the last part of its page URL. With pnpm, yarn or bun, use <code>pnpm dlx</code>, <code>yarn dlx</code> or <code>bunx --bun</code> instead of <code>npx</code>. The install box on every component page follows the package manager you pick.</p>
        <p>Then import it and render it:</p>
        <Code title="app/page.tsx">{`
import Switch from "@/components/dui/switch";

export default function Page() {
  return <Switch variant="filled" opts={{ "Animation speed": 1.2 }} />;
}
`}</Code>
      </section>
      <section id="manual">
        <h2>By hand</h2>
        <ol>
          <li>Install the dependency: <code>npm i framer-motion</code>.</li>
          <li>Open the component, set it up in Customize, and press <b>Copy code</b> in the Code tab (or press <kbd>C</kbd>).</li>
          <li>Save it as a file, for example <code>components/dui/switch.tsx</code>, and render its default export.</li>
        </ol>
        <p>The copied file has the look and settings you chose baked in. You can still override them with props.</p>
      </section>
      <section id="frameworks">
        <h2>Frameworks</h2>
        <ul>
          <li><b>Next.js</b>: works in the App Router and the Pages Router. Files start with <code>&quot;use client&quot;</code>, so you can render them from a server component.</li>
          <li><b>Vite, Remix and React Router</b>: drop the file in and render it.</li>
          <li><b>Astro</b>: render it from a React island with <code>client:load</code> or <code>client:visible</code>.</li>
        </ul>
      </section>
      <section id="requirements">
        <h2>Requirements</h2>
        <ul>
          <li>React 18 or newer, and framer-motion.</li>
          <li>Nothing else: no Tailwind config, no global CSS, no providers. Styles are scoped under <code>.up-stage</code> inside each file.</li>
          <li>Liquid Gallery and Magnetic Smear load pictures from <code>/media</code> and <code>/glass</code>. Put your own images there or change the paths. See <Link href="/docs/faq">FAQ</Link>.</li>
        </ul>
      </section>
    </>
  );
}
