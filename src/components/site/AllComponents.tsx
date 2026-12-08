"use client";
import { useState } from "react";
import { ITEMS } from "@/lib/catalog";
import { GROUPS, groupSlug, itemsIn } from "@/lib/site";
import { Card } from "../Library";
import { useSite } from "./SiteProvider";

/** /components: every component as a live card, grouped like the sidebar. */
export default function AllComponents() {
  const { favs } = useSite();
  const [onlyFav, setOnlyFav] = useState(false);
  const [onlyNew, setOnlyNew] = useState(false);
  return (
    <div className="dx-page">
      <span className="dx-kicker">Components</span>
      <h1 className="dx-h1">All components</h1>
      <p className="dx-lead">{ITEMS.length} components in {GROUPS.length} groups. Each one is a single file you own: open it, tune it in Customize, then copy the code or install it with the CLI.</p>
      <div className="dx-filters" role="group" aria-label="Filters">
        <button type="button" className="dx-chip" aria-pressed={onlyNew} onClick={() => setOnlyNew(!onlyNew)}>New only</button>
        <button type="button" className="dx-chip" aria-pressed={onlyFav} onClick={() => setOnlyFav(!onlyFav)}>Favourites{favs.length ? ` (${favs.length})` : ""}</button>
        {GROUPS.map((g) => <a key={g.title} className="dx-chip" href={`#${groupSlug(g.title)}`}>{g.title}<span>{g.ids.length}</span></a>)}
      </div>
      {GROUPS.map((g) => {
        const list = itemsIn(g.ids).filter((i) => (!onlyFav || favs.includes(i.id)) && (!onlyNew || i.status === "New"));
        if (!list.length) return null;
        return (
          <section key={g.title} id={groupSlug(g.title)} className="dx-groupsec">
            <header><h2>{g.title}</h2><span>{list.length}</span><p>{g.blurb}</p></header>
            <div className="grid dx-grid">{list.map((i) => <Card key={i.id} item={i} />)}</div>
          </section>
        );
      })}
      {onlyFav && !favs.length && <p className="dx-empty">No favourites yet. Press the heart on any component to keep it here.</p>}
    </div>
  );
}
