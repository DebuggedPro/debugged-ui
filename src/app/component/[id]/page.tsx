import type { Metadata } from "next";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { notFound } from "next/navigation";
import InnerNav from "@/components/InnerNav";
import ComponentPage from "@/components/ComponentPage";
import { ITEMS, byId } from "@/lib/catalog";

export function generateStaticParams() { return ITEMS.map((i) => ({ id: i.id })); }
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const item = byId((await params).id);
  return item ? { title: `${item.name} · Debugged UI`, description: item.summary } : {};
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const item = byId((await params).id);
  if (!item) notFound();
  const source = await readFile(path.join(process.cwd(), "src/generated/sources", `${item.id}.tsx.txt`), "utf8").catch(() => "");
  return (<><InnerNav /><ComponentPage item={item} source={source} /></>);
}
