"use client";
import { useEffect, useState } from "react";
import { copyText } from "./Code";

/** "On this page" with the current section highlighted while you scroll. */
export function Toc({ items }: { items: [string, string][] }) {
  const [on, setOn] = useState(items[0]?.[0]);
  useEffect(() => {
    const els = items.map(([id]) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver((es) => { const v = es.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]; if (v) setOn(v.target.id); }, { rootMargin: "-80px 0px -65% 0px" });
    els.forEach((e) => io.observe(e)); return () => io.disconnect();
  }, [items]);
  return (
    <aside className="dx-toc" aria-label="On this page">
      <b>On this page</b>
      {items.map(([id, label]) => <a key={id} href={`#${id}`} aria-current={on === id ? "true" : undefined}>{label}</a>)}
    </aside>
  );
}

/** Copies the page as plain text, handy for pasting into an AI chat. */
export function CopyPage() {
  const [n, setN] = useState("");
  return (
    <button type="button" className="dx-ghost dx-ghost--sm" onClick={async () => { const el = document.querySelector(".dx-doc"); const ok = await copyText(`${document.title}\n${location.href}\n\n${(el as HTMLElement | null)?.innerText ?? ""}`); setN(ok ? "Copied" : "Copy failed"); setTimeout(() => setN(""), 1500); }}>
      {n || "Copy page"}
    </button>
  );
}
