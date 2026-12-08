import Link from "next/link";
import { SITE_URL } from "@/lib/site";
import { Code } from "./ui";

export default function Cli() {
  return (
    <>
      <p>DUI publishes a registry in the shadcn format, so the shadcn CLI, its MCP server and AI tools can find and install components.</p>
      <section id="registry">
        <h2>Registry</h2>
        <p>Every build writes one JSON file per component to <code>/r/&lt;id&gt;.json</code>, plus an index at <code>/r/registry.json</code>. Each item has the component&apos;s name, title, description, its npm dependencies and the full source file.</p>
        <Code>{`
${SITE_URL}/r/registry.json      // the index
${SITE_URL}/r/switch.json        // one component
`}</Code>
        <p>The files are made by <code>scripts/gen-sources.mjs</code>, which runs before every <code>npm run dev</code> and <code>npm run build</code>, so they always match the code on the site.</p>
      </section>
      <section id="shadcn">
        <h2>shadcn CLI</h2>
        <Code>{`npx shadcn@latest add ${SITE_URL}/r/switch.json`}</Code>
        <p>To use short names, register DUI as a namespace in your <code>components.json</code>:</p>
        <Code title="components.json">{`
{
  "registries": {
    "@dui": "${SITE_URL}/r/{name}.json"
  }
}
`}</Code>
        <Code>{`npx shadcn@latest add @dui/switch @dui/dialog`}</Code>
      </section>
      <section id="mcp">
        <h2>MCP</h2>
        <p>With the <code>@dui</code> namespace in <code>components.json</code>, the shadcn MCP server lets an AI agent browse DUI and install components for you. Set it up for your editor:</p>
        <Code>{`npx shadcn@latest mcp init --client claude   # or cursor, vscode`}</Code>
        <p>Then ask your agent something like “add the DUI hold-to-confirm button to the delete dialog”.</p>
      </section>
      <section id="llms">
        <h2>llms.txt</h2>
        <p><a href="/llms.txt">/llms.txt</a> gives language models a plain-text map of DUI: the docs, every component with its summary and install command, and the registry.</p>
      </section>
      <section id="ai">
        <h2>Copy for AI</h2>
        <p>Every component page has a <b>Copy for AI</b> menu. It copies a ready prompt with the install command and your configured usage, the configured code, the usage snippet or the install command, or opens the prompt in ChatGPT or Claude. See <Link href="/docs/playground">Live playground</Link>.</p>
      </section>
    </>
  );
}
