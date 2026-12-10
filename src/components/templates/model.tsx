/* Typed data model for the daily SOP dashboard templates, plus small parsers so each
   industry can be written as short, readable "a | b | c" lines. */

export type TplTone = "ok" | "warn" | "bad" | "info";
export type TplTag = "Critical" | "Compliance" | "Routine" | "Task";
export interface TplStep { id: string; label: string; owner: string; due: string; tag: TplTag; done: boolean; assist: boolean }
export interface TplRoutine { name: string; window: string; steps: TplStep[] }
export interface TplKpi { label: string; value: string; delta: string; tone: TplTone; spark: number[] }
export type TplTaskStatus = "todo" | "doing" | "late" | "done";
export interface TplTask { id: string; title: string; owner: string; due: string; status: TplTaskStatus; priority: "High" | "Medium" | "Low" }
export type TplCheckResult = "pass" | "fail" | "pending";
export interface TplCheck { id: string; label: string; standard: string; result: TplCheckResult; by: string }
export interface TplAlert { id: string; tone: TplTone; time: string; title: string; detail: string }
export interface TplNote { from: string; shift: string; time: string; text: string }
export interface TplFeed { time: string; who: string; text: string }
export interface TplRow { cells: string[]; tone: TplTone; status: string }
export interface TplTable { title: string; cols: string[]; rows: TplRow[] }
export interface TplChart { title: string; unit: string; labels: string[]; today: number[]; ref: number[]; refLabel: string; week: number[] }
export interface TplIndustry {
  slug: string; name: string; blurb: string; icon: string; accent: string;
  /** Default layout. Appearance can switch any template to another one. */
  layout?: "xyroo" | "focus" | "ledger" | "queue" | "board" | "book";
  org: string; site: string; sites: string[]; role: string; team: number; now: string; focus: string;
  nav: string[]; kpis: TplKpi[]; routines: TplRoutine[]; tasks: TplTask[]; checks: TplCheck[];
  alerts: TplAlert[]; notes: TplNote[]; feed: TplFeed[]; table: TplTable; chart: TplChart;
}

const tplCells = (s: string) => s.split("\n").map((l) => l.trim()).filter(Boolean).map((l) => l.split("|").map((c) => c.trim()));
const TPL_TONES: TplTone[] = ["ok", "warn", "bad", "info"];
const tplTone = (s: string): TplTone => (TPL_TONES.includes(s as TplTone) ? (s as TplTone) : "info");
export const tNums = (s: string) => s.split(",").map((x) => Number(x.trim()));
export const tList = (s: string) => s.split(",").map((x) => x.trim()).filter(Boolean);

/** "# Opening | 06:30–08:00" starts a routine; each line below is "step | owner | due | flags".
 *  Flags: ! critical, c compliance, t task, x already done, a "Ask Xyroo to start". */
export function tSop(s: string): TplRoutine[] {
  const out: TplRoutine[] = [];
  tplCells(s).forEach(([a, b = "", c = "", d = ""], i) => {
    if (a.startsWith("#")) { out.push({ name: a.slice(1).trim(), window: b, steps: [] }); return; }
    const tag: TplTag = d.includes("!") ? "Critical" : d.includes("c") ? "Compliance" : d.includes("t") ? "Task" : "Routine";
    out[out.length - 1]?.steps.push({ id: `s${i}`, label: a, owner: b, due: c, tag, done: d.includes("x"), assist: d.includes("a") });
  });
  return out;
}
/** value | label | delta | tone | spark,values */
export const tKpis = (s: string): TplKpi[] => tplCells(s).map(([value, label, delta, tone, spark]) => ({ label, value, delta, tone: tplTone(tone), spark: tNums(spark) }));
/** title | owner | due | todo/doing/late/done | High/Medium/Low */
export const tTasks = (s: string): TplTask[] => tplCells(s).map(([title, owner, due, status, priority], i) => ({ id: `t${i}`, title, owner, due, status: status as TplTaskStatus, priority: (priority || "Medium") as TplTask["priority"] }));
/** label | standard | pass/fail/pending | by */
export const tChecks = (s: string): TplCheck[] => tplCells(s).map(([label, standard, result, by], i) => ({ id: `c${i}`, label, standard, result: result as TplCheckResult, by }));
/** tone | time | title | detail */
export const tAlerts = (s: string): TplAlert[] => tplCells(s).map(([tone, time, title, detail], i) => ({ id: `a${i}`, tone: tplTone(tone), time, title, detail }));
/** from | shift | time | text */
export const tNotes = (s: string): TplNote[] => tplCells(s).map(([from, shift, time, text]) => ({ from, shift, time, text }));
/** time | who | text */
export const tFeed = (s: string): TplFeed[] => tplCells(s).map(([time, who, text]) => ({ time, who, text }));
/** Rows are "cell | cell | tone:Status". */
export function tTable(title: string, cols: string, s: string): TplTable {
  return { title, cols: tList(cols), rows: tplCells(s).map((c) => { const last = c[c.length - 1] ?? ""; const [tone, status] = last.includes(":") ? last.split(":") : ["info", last]; return { cells: c.slice(0, -1), tone: tplTone(tone), status }; }) };
}
export function tChart(title: string, unit: string, labels: string, today: string, ref: string, refLabel: string, week: string): TplChart {
  return { title, unit, labels: tList(labels), today: tNums(today), ref: tNums(ref), refLabel, week: tNums(week) };
}
