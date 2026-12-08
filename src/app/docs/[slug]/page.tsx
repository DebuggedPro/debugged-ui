import type { Metadata } from "next";
import { notFound } from "next/navigation";
import DocArticle from "@/components/site/DocArticle";
import { DOCS } from "@/lib/docs";
import Installation from "@/content/docs/installation";
import Usage from "@/content/docs/usage";
import Cli from "@/content/docs/cli";
import Playground from "@/content/docs/playground";
import Loaders from "@/content/docs/loaders";
import Templates from "@/content/docs/templates";
import Appearance from "@/content/docs/appearance";
import Contributing from "@/content/docs/contributing";
import Faq from "@/content/docs/faq";
import Changelog from "@/content/docs/changelog";
import Favourites from "@/content/docs/favourites";
import "../docs.css";

const PAGES: Record<string, () => React.ReactNode> = { installation: Installation, usage: Usage, cli: Cli, playground: Playground, loaders: Loaders, templates: Templates, appearance: Appearance, contributing: Contributing, faq: Faq, changelog: Changelog, favourites: Favourites };

export function generateStaticParams() { return DOCS.filter((d) => d.slug).map((d) => ({ slug: d.slug })); }
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const d = DOCS.find((x) => x.slug === slug);
  return d ? { title: `${d.title} · DUI docs`, description: d.description } : {};
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const Body = PAGES[slug];
  if (!Body) notFound();
  return <DocArticle slug={slug}><Body /></DocArticle>;
}
