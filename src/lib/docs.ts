// Docs pages: order, titles and headings. Used by the sidebar, the search and the page routes.
export interface DocPage { slug: string; title: string; group: "Get started" | "Guides" | "Project"; description: string; toc: [string, string][] }
export const DOCS: DocPage[] = [
  { slug: "", title: "Introduction", group: "Get started", description: "What DUI is, how it is organised and how to use it.", toc: [["find", "Find a component"], ["tune", "Tune it live"], ["ship", "Add it to your project"], ["inside", "What is inside"], ["principles", "Principles"], ["motion", "Use motion with care"]] },
  { slug: "installation", title: "Installation", group: "Get started", description: "Install a component with the shadcn CLI or copy the source by hand.", toc: [["cli", "With the CLI"], ["manual", "By hand"], ["frameworks", "Frameworks"], ["requirements", "Requirements"]] },
  { slug: "usage", title: "Usage and theming", group: "Get started", description: "Looks, settings, the opts prop and the stage tokens.", toc: [["props", "variant and opts"], ["looks", "Filled and Bordered"], ["tokens", "Stage tokens"], ["ts-js", "TypeScript or JavaScript"]] },
  { slug: "cli", title: "CLI, registry and AI", group: "Get started", description: "The shadcn-compatible registry, llms.txt, MCP and AI prompts.", toc: [["registry", "Registry"], ["shadcn", "shadcn CLI"], ["mcp", "MCP"], ["llms", "llms.txt"], ["ai", "Copy for AI"]] },
  { slug: "playground", title: "Live playground", group: "Guides", description: "Customize, Code and the in-browser editor on every component page.", toc: [["customize", "Customize"], ["code", "Code tab"], ["editor", "Live editor"], ["keys", "Shortcuts"]] },
  { slug: "loaders", title: "Loaders", group: "Guides", description: "Web Loader and Site Loader: variants, settings and props.", toc: [["loaders", "Web Loader and Site Loader"], ["variants", "Variants"], ["settings", "Settings"], ["pieces", "Building blocks and props"], ["usage", "Usage"]] },
  { slug: "templates", title: "Templates", group: "Guides", description: "Daily SOP dashboards for 21 industries, the Xyroo and Focus layouts and the data model.", toc: [["templates", "Templates"], ["focus", "Focus layout"], ["model", "SOP data model"], ["add", "Add or customise an industry"], ["copy", "Copy or use a template"]] },
  { slug: "appearance", title: "Appearance and themes", group: "Guides", description: "Light, Dark or System, colour presets, density, corners and tokens.", toc: [["appearance", "Settings"], ["how", "How it works"], ["tokens", "Tokens"], ["add-theme", "Add a theme"]] },
  { slug: "contributing", title: "Contributing", group: "Project", description: "Add a component, a setting or a template to the repo.", toc: [["setup", "Set up"], ["component", "Add a component"], ["settings", "Add settings"], ["rules", "Rules for copyable code"], ["checks", "Before you open a PR"]] },
  { slug: "faq", title: "FAQ", group: "Project", description: "Common questions about DUI.", toc: [] },
  { slug: "changelog", title: "Changelog", group: "Project", description: "Every release, newest first.", toc: [] },
  { slug: "favourites", title: "Favourites", group: "Project", description: "Components you marked with a heart, saved in this browser.", toc: [] },
];
export const docHref = (slug: string) => (slug ? `/docs/${slug}` : "/docs");
