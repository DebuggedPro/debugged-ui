// Builds the search index and the template links on the server (root layout), so the client gets plain data.
import { ITEMS } from "./catalog";
import { DOCS, docHref } from "./docs";
import { GROUPS, badgeOf, groupOf, groupSlug } from "./site";
import { TEMPLATES } from "@/components/templates/index";
import type { SearchEntry, TplLink } from "@/components/site/SiteProvider";

export function siteData(): { index: SearchEntry[]; templates: TplLink[] } {
  const index: SearchEntry[] = [
    ...ITEMS.map((i) => ({ kind: "Component" as const, title: i.name, sub: `${groupOf(i.id)}${badgeOf(i) ? ` · ${badgeOf(i)}` : ""}`, href: `/component/${i.id}`, words: `${i.summary} ${i.lead} ${i.category}` })),
    ...GROUPS.map((g) => ({ kind: "Category" as const, title: g.title, sub: `${g.ids.length} components`, href: `/components#${groupSlug(g.title)}`, words: g.blurb })),
    ...TEMPLATES.map((t) => ({ kind: "Template" as const, title: `${t.name} dashboard`, sub: `Template · ${t.layout === "focus" ? "Focus" : "Xyroo"} layout`, href: `/templates/${t.slug}`, words: `${t.blurb} ${t.org} SOP` })),
    { kind: "Template", title: "All templates", sub: `${TEMPLATES.length} daily SOP dashboards`, href: "/templates", words: "dashboard sop industries" },
    ...DOCS.map((d) => ({ kind: "Docs" as const, title: d.title, sub: d.description, href: docHref(d.slug), words: d.toc.map((t) => t[1]).join(" ") })),
    ...DOCS.flatMap((d) => d.toc.map(([id, label]) => ({ kind: "Section" as const, title: label, sub: `in ${d.title}`, href: `${docHref(d.slug)}#${id}`, words: d.title }))),
  ];
  const templates = TEMPLATES.map((t) => ({ slug: t.slug, name: t.name, focus: t.layout === "focus" }));
  return { index, templates };
}
