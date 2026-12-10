import type { MetadataRoute } from "next";
import { TEMPLATES } from "@/components/templates";
import { ITEMS } from "@/lib/catalog";
import { DOCS } from "@/lib/docs";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  const paths = [
    "",
    "/components",
    "/templates",
    "/docs",
    ...DOCS.filter((d) => d.slug).map((d) => `/docs/${d.slug}`),
    ...ITEMS.map((i) => `/component/${i.id}`),
    ...TEMPLATES.map((t) => `/templates/${t.slug}`),
  ];
  return paths.map((path) => ({
    url: `${SITE_URL}${path}`,
    lastModified,
    changeFrequency: path === "" ? "weekly" : "monthly",
    priority: path === "" ? 1 : path.split("/").length > 2 ? 0.6 : 0.8,
  }));
}
