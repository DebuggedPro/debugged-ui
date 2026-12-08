import Link from "next/link";
import { DOCS, docHref } from "@/lib/docs";
import DocsShell from "./DocsShell";
import { CopyPage, Toc } from "./DocBits";

/** One docs page inside the shell: title, lead, the content, a table of contents and previous / next links. */
export default function DocArticle({ slug, children }: { slug: string; children: React.ReactNode }) {
  const i = DOCS.findIndex((d) => d.slug === slug);
  const d = DOCS[i];
  const prev = DOCS[i - 1], next = DOCS[i + 1];
  return (
    <DocsShell>
      <div className="dx-docwrap">
        <article className="dx-doc doc-main">
          <div className="dx-doc__top"><span className="dx-kicker">{d.group}</span><CopyPage /></div>
          <h1>{d.title}</h1>
          <p className="doc-lead">{d.description}</p>
          <div className="dx-doc__body">{children}</div>
          <nav className="dx-pager" aria-label="Pages">
            {prev ? <Link href={docHref(prev.slug)}><small>Previous</small>{prev.title}</Link> : <span />}
            {next ? <Link href={docHref(next.slug)} className="is-next"><small>Next</small>{next.title}</Link> : <span />}
          </nav>
          <footer className="cp-foot"><span>DUI by Nitin Kanish</span><a href="mailto:nitin.kanish@debugged-pro.com">nitin.kanish@debugged-pro.com</a></footer>
        </article>
        {d.toc.length > 0 && <Toc items={d.toc} />}
      </div>
    </DocsShell>
  );
}
