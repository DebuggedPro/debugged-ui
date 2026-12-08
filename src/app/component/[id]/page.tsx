import type { Metadata } from "next";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { notFound } from "next/navigation";
import ComponentPage from "@/components/ComponentPage";
import { ITEMS, byId } from "@/lib/catalog";
import meta from "@/generated/meta.json";

export function generateStaticParams() { return ITEMS.map((i) => ({ id: i.id })); }
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const item = byId((await params).id);
  return item ? { title: `${item.name} · DUI`, description: item.summary } : {};
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const item = byId((await params).id);
  if (!item) notFound();
  const dir = path.join(process.cwd(), "src/generated/sources");
  const [source, sourceJs] = await Promise.all([readFile(path.join(dir, `${item.id}.tsx.txt`), "utf8").catch(() => ""), readFile(path.join(dir, `${item.id}.jsx.txt`), "utf8").catch(() => "")]);
  const deps = (meta as Record<string, { deps: string[] }>)[item.id]?.deps ?? ["framer-motion"];
  return <ComponentPage item={item} source={source} sourceJs={sourceJs} deps={deps} />;
}
