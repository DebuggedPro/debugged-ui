"use client";
import type { PanelRow } from "@/lib/panels";

const SWATCHES = ["", "#2447F0", "#0E7A4E", "#E5484D", "#F5B800"];

/** One control generated from a prop-schema row: segmented choice, slider, colour, switch or text. */
export function Control({ row, value, onChange }: { row: PanelRow; value: string | number; onChange: (v: string | number) => void }) {
  if (row.kind === "seg") {
    return (
      <div className="fs fs--seg"><span className="fs__name">{row.name}</span>
        <div className="seg" role="radiogroup" aria-label={row.name}>
          {row.opts!.map((o) => (<button key={o} type="button" aria-pressed={value === o} onClick={() => onChange(o)}>{o}</button>))}
        </div>
      </div>
    );
  }
  if (row.kind === "range") {
    const min = row.min ?? 0, max = row.max ?? 100, v = Number(value);
    return (
      <label className={`fs ${v !== row.def ? "is-changed" : ""}`} style={{ "--p": (v - min) / (max - min) } as React.CSSProperties}>
        <span className="fs__name">{row.name}</span>
        <input type="range" min={min} max={max} step={row.step ?? 1} value={v} onChange={(e) => onChange(+e.target.value)} aria-label={row.name} />
        <output>{v}{row.unit ?? ""}</output>
      </label>
    );
  }
  if (row.kind === "swatch") {
    const custom = typeof value === "string" && value && !SWATCHES.includes(value);
    return (
      <div className={`fs fs--sw ${value ? "is-changed" : ""}`} role="radiogroup" aria-label={row.name}>
        <span className="fs__name">{row.name}</span>
        {SWATCHES.map((c) => (
          <button key={c || "bw"} type="button" role="radio" aria-checked={value === c} aria-label={c || "Black and white"} onClick={() => onChange(c)}
            style={{ background: c || "linear-gradient(135deg,#111 50%,#fff 50%)" }} />
        ))}
        <label className="dx-color" data-on={custom || undefined} title="Pick any colour">
          <input type="color" aria-label={`${row.name}: pick any colour`} value={custom ? String(value) : "#7c3aed"} onChange={(e) => onChange(e.target.value.toUpperCase())} />
          <span style={{ background: custom ? String(value) : undefined }} />
          {custom && <code>{String(value)}</code>}
        </label>
      </div>
    );
  }
  if (row.kind === "check") {
    const on = value === "On";
    return (<button type="button" className={`fs fs--check ${value !== row.def ? "is-changed" : ""}`} role="switch" aria-checked={on} onClick={() => onChange(on ? "Off" : "On")}><span className="fs__name">{row.name}</span><i aria-hidden="true" /></button>);
  }
  const text = String(value ?? "");
  const multi = text.includes("\n") || String(row.def ?? "").includes("\n");
  return (
    <label className={`fs fs--text ${multi ? "fs--area" : ""} ${value !== row.def ? "is-changed" : ""}`}>
      <span className="fs__name">{row.name}</span>
      {multi
        ? <textarea className="fs__text" value={text} rows={Math.min(8, Math.max(2, text.split("\n").length))} spellCheck={false} onChange={(e) => onChange(e.target.value)} />
        : <input className="fs__text" value={text} spellCheck={false} onChange={(e) => onChange(e.target.value)} />}
    </label>
  );
}

/** Type, default and description for the props table, derived from the same schema. */
export function describe(row: PanelRow): { type: string; def: string; desc: string } {
  const q = (s: unknown) => JSON.stringify(s);
  switch (row.kind) {
    case "seg": return { type: row.opts!.map(q).join(" | "), def: q(row.def ?? row.opts![0]), desc: `One of ${row.opts!.length} choices.` };
    case "range": return { type: "number", def: String(row.def ?? row.min ?? 0), desc: `From ${row.min ?? 0} to ${row.max ?? 100}${row.unit ? ` ${row.unit === "×" ? "(multiplier)" : row.unit}` : ""}, step ${row.step ?? 1}.` };
    case "check": return { type: '"On" | "Off"', def: q(row.def ?? "Off"), desc: "Turns the behaviour on or off." };
    case "swatch": return { type: "string", def: '""', desc: "Accent colour as a hex value. Empty keeps black and white." };
    default: return { type: "string", def: String(row.def ?? "").includes("\n") ? "(multi-line text)" : q(row.def ?? ""), desc: String(row.def ?? "").includes("\n") ? "Text, one entry per line." : "Text shown in the component." };
  }
}
