"use client";
import Link from "next/link";
import { ITEMS } from "@/lib/catalog";
import { useSite } from "@/components/site/SiteProvider";
import { Card } from "@/components/Library";

export default function Favourites() {
  const { favs } = useSite();
  const list = ITEMS.filter((i) => favs.includes(i.id));
  if (!list.length) return <p className="dx-empty">Nothing here yet. Press the heart on a component page or a card and it shows up here. Favourites are kept in this browser only. <Link href="/components">Browse components</Link></p>;
  return <div className="grid dx-grid">{list.map((i) => <Card key={i.id} item={i} />)}</div>;
}
