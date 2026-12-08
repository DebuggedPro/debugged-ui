"use client";
import { Fragment, useMemo, useState } from "react";

const KW = new Set("import export from default function return const let var if else for while of in new typeof as type interface extends async await try catch finally throw class null undefined true false void this switch case break continue".split(" "));
const TOKEN = /(\/\*[\s\S]*?\*\/|(?<![:\w])\/\/[^\n]*)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`)|(<\/?[A-Za-z][\w.]*)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_$][\w$]*)(?=\s*=(?!=)|\s*:\s)|([A-Za-z_$][\w$]*)/g;

/** A tiny highlighter: comments, strings, JSX tags, numbers, keywords and prop names. */
function highlight(line: string) {
  const out: React.ReactNode[] = [];
  let last = 0, m: RegExpExecArray | null, k = 0;
  TOKEN.lastIndex = 0;
  while ((m = TOKEN.exec(line))) {
    if (m.index > last) out.push(line.slice(last, m.index));
    const [t, com, str, tag, num, prop, word] = m;
    const cls = com ? "c" : str ? "s" : tag ? "t" : num ? "n" : prop ? "p" : word && KW.has(word) ? "k" : word && /^[A-Z]/.test(word) ? "y" : "";
    out.push(cls ? <span key={k++} className={`hl-${cls}`}>{t}</span> : t);
    last = m.index + t.length;
  }
  if (last < line.length) out.push(line.slice(last));
  return out;
}

export async function copyText(text: string) {
  try { await navigator.clipboard.writeText(text); return true; } catch {
    try { const t = document.createElement("textarea"); t.value = text; t.style.position = "fixed"; t.style.opacity = "0"; document.body.appendChild(t); t.select(); const ok = document.execCommand("copy"); t.remove(); return ok; } catch { return false; }
  }
}

export function CopyButton({ text, label = "Copy", onCopied }: { text: string; label?: string; onCopied?: (ok: boolean) => void }) {
  const [state, setState] = useState<"" | "ok" | "err">("");
  return (
    <button type="button" className="dx-copy" data-state={state} aria-label={state === "ok" ? "Copied" : label}
      onClick={async () => { const ok = await copyText(text); setState(ok ? "ok" : "err"); onCopied?.(ok); setTimeout(() => setState(""), 1500); }}>
      <svg viewBox="0 0 16 16" aria-hidden="true">{state === "ok" ? <path d="M3.5 8.5 6.5 11.5 12.5 4.5" /> : <><rect x="5" y="5" width="8.5" height="8.5" rx="2" /><path d="M3 10.5V4a1.5 1.5 0 0 1 1.5-1.5H11" /></>}</svg>
      <span>{state === "ok" ? "Copied" : state === "err" ? "Copy failed" : label}</span>
    </button>
  );
}

/** Code card: title bar, optional tabs on the right, line numbers, highlight, copy, and a collapse for long files. */
export default function CodeBlock({ code, title, extra, max = 0, lang = "tsx", onCopied }: { code: string; title?: React.ReactNode; extra?: React.ReactNode; max?: number; lang?: string; onCopied?: (ok: boolean) => void }) {
  const [all, setAll] = useState(false);
  const lines = useMemo(() => code.replace(/\n$/, "").split("\n"), [code]);
  const cut = max > 0 && !all && lines.length > max;
  const shown = cut ? lines.slice(0, max) : lines;
  const body = useMemo(() => shown.map((l, i) => <Fragment key={i}><span className="dx-code__ln" aria-hidden="true">{i + 1}</span><span className="dx-code__l">{highlight(l)}{"\n"}</span></Fragment>), [shown]);
  return (
    <div className="dx-code" data-lang={lang}>
      {(title || extra) && <div className="dx-code__bar"><span className="dx-code__title">{title}</span><span className="dx-code__extra">{extra}<CopyButton text={code} onCopied={onCopied} /></span></div>}
      <div className="dx-code__scroll" data-cut={cut}>
        <pre><code>{body}</code></pre>
        {!title && !extra && <span className="dx-code__float"><CopyButton text={code} onCopied={onCopied} /></span>}
      </div>
      {max > 0 && lines.length > max && (
        <button type="button" className="dx-code__more" aria-expanded={all} onClick={() => setAll(!all)}>{all ? "Collapse" : `Show all ${lines.length} lines`}</button>
      )}
    </div>
  );
}
