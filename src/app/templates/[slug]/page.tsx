import type { Metadata } from "next";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { notFound } from "next/navigation";
import InnerNav from "@/components/InnerNav";
import TemplateView from "@/components/templates/TemplateView";
import { TEMPLATES, templateBySlug } from "@/components/templates/index";

export function generateStaticParams() { return TEMPLATES.map((t) => ({ slug: t.slug })); }
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const t = templateBySlug((await params).slug);
  return t ? { title: `${t.name} dashboard template · DUI`, description: t.blurb } : {};
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!templateBySlug(slug)) notFound();
  const source = await readFile(path.join(process.cwd(), "src/generated/templates", `${slug}.tsx.txt`), "utf8").catch(() => "");
  return (<><InnerNav /><TemplateView slug={slug} source={source} /></>);
}
