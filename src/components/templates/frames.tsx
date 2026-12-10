"use client";
import type { CSSProperties } from "react";
import { TPL_USER, TplAvatar, TplIcon, tplClock } from "./sop";
import type { TplAlert, TplIndustry, TplNote, TplStep, TplTask, TplTaskStatus } from "./model";

/* Four layouts over the same SOP data. Each one is organised differently on purpose:
   Ledger is a numbers page, Queue is a now-serving desk, Board is a kanban, Book is a day timetable. */

export interface TplFrameProps {
  t: TplIndustry;
  steps: TplStep[];
  done: Set<string>;
  toggle: (id: string) => void;
  tasks: TplTask[];
  setTaskStatus: (id: string, s: TplTaskStatus) => void;
  pct: number;
  alerts: TplAlert[];
  notes: TplNote[];
  onSettings: () => void;
  accent: string;
}

function FrameHead({ t, kicker, onSettings, accent }: { t: TplIndustry; kicker: string; onSettings: () => void; accent: string }) {
  return (
    <header className="p-frm-head">
      <span className="p-frm-mark" style={{ background: accent }}><TplIcon n={t.icon} size={15} /></span>
      <div><small>{kicker}</small><b>{t.org}</b></div>
      <span className="p-frm-head__meta">{t.site} · {t.now}</span>
      <button type="button" className="p-tpl-iconbtn" aria-label="Appearance and settings" onClick={onSettings}><TplIcon n="gear" /></button>
    </header>
  );
}

export function TplLedger({ t, steps, done, toggle, pct, alerts, onSettings, accent }: TplFrameProps) {
  const max = Math.max(1, ...t.chart.today, ...t.chart.ref);
  return (
    <div className="p-frm p-ldg" style={{ "--frm": accent } as CSSProperties}>
      <FrameHead t={t} kicker={t.name} onSettings={onSettings} accent={accent} />
      <p className="p-frm-focus">{t.focus}</p>
      <div className="p-ldg-kpis">
        <div><b>{pct}<sup>%</sup></b><span>Day complete</span></div>
        {t.kpis.slice(0, 3).map((k) => (
          <div key={k.label} data-tone={k.tone}><b>{k.value}</b><span>{k.label}</span><small>{k.delta}</small></div>
        ))}
      </div>
      <div className="p-ldg-main">
        <section className="p-ldg-chart">
          <header><h3>{t.chart.title}</h3><span>{t.chart.unit} · {t.chart.refLabel}</span></header>
          <div className="p-ldg-bars">
            {t.chart.labels.map((label, i) => (
              <div key={label}>
                <span style={{ height: `${(t.chart.ref[i] / max) * 100}%` }} />
                <b style={{ height: `${(t.chart.today[i] / max) * 100}%` }} />
                <small>{label}</small>
              </div>
            ))}
          </div>
        </section>
        <section className="p-ldg-list">
          <header><h3>Open lines</h3><span>{done.size}/{steps.length}</span></header>
          <ul>
            {steps.slice(0, 8).map((s) => (
              <li key={s.id}>
                <button type="button" aria-pressed={done.has(s.id)} onClick={() => toggle(s.id)}><i />{s.label}</button>
                <em>{s.owner}</em>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <section className="p-ldg-table">
        <header><h3>{t.table.title}</h3>{alerts[0] && <span data-tone={alerts[0].tone}>{alerts[0].title}</span>}</header>
        <table>
          <thead><tr>{t.table.cols.map((c) => <th key={c}>{c}</th>)}</tr></thead>
          <tbody>
            {t.table.rows.slice(0, 5).map((r, i) => (
              <tr key={i} data-tone={r.tone}>{r.cells.map((c, k) => <td key={k}>{c}</td>)}<td>{r.status}</td></tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}

export function TplQueue({ t, steps, done, toggle, alerts, notes, onSettings, accent }: TplFrameProps) {
  const waiting = steps.filter((s) => !done.has(s.id));
  const now = waiting[0];
  const rest = waiting.slice(1, 7);
  return (
    <div className="p-frm p-que" style={{ "--frm": accent } as CSSProperties}>
      <div className="p-que-band">
        <FrameHead t={t} kicker="Now serving" onSettings={onSettings} accent={accent} />
        <h2>{t.name}</h2>
        <p>{t.focus}</p>
      </div>
      <div className="p-que-body">
        <ol className="p-que-wait">
          <li className="p-que-wait__h">Waiting · {waiting.length}</li>
          {rest.map((s, i) => (
            <li key={s.id}>
              <button type="button" onClick={() => toggle(s.id)}>
                <b>{String(i + 2).padStart(2, "0")}</b>
                <span>{s.label}<small>{s.owner} · {tplClock(s.due)}</small></span>
              </button>
            </li>
          ))}
          {!rest.length && <li className="p-que-clear">The queue is clear.</li>}
        </ol>
        <article className="p-que-now">
          {now ? (
            <>
              <small>Up now</small>
              <h3>{now.label}</h3>
              <p>{now.tag} · due {tplClock(now.due)}</p>
              <div className="p-que-who"><TplAvatar name={now.owner} size={36} /><span><b>{now.owner}</b><small>{t.role}</small></span></div>
              <button type="button" className="p-que-done" onClick={() => toggle(now.id)}>Mark done</button>
            </>
          ) : <h3>Nothing waiting</h3>}
          {alerts[0] && <aside data-tone={alerts[0].tone}><b>{alerts[0].title}</b><span>{alerts[0].detail}</span></aside>}
          {notes[0] && <p className="p-que-note"><b>{notes[0].from}</b> {notes[0].text}</p>}
        </article>
      </div>
    </div>
  );
}

const BOARD_NEXT: Record<TplTaskStatus, TplTaskStatus> = { todo: "doing", late: "doing", doing: "done", done: "todo" };

export function TplBoard({ t, tasks, setTaskStatus, pct, alerts, onSettings, accent }: TplFrameProps) {
  const cols: [string, TplTaskStatus[], string][] = [
    ["To do", ["todo", "late"], "Open"],
    ["In progress", ["doing"], "Moving"],
    ["Done", ["done"], "Closed"],
  ];
  return (
    <div className="p-frm p-brd" style={{ "--frm": accent } as CSSProperties}>
      <FrameHead t={t} kicker={t.name} onSettings={onSettings} accent={accent} />
      <div className="p-brd-bar">
        <b>{pct}% through the day</b>
        <span>{t.focus}</span>
        {alerts.slice(0, 2).map((a) => <em key={a.id} data-tone={a.tone}>{a.title}</em>)}
      </div>
      <div className="p-brd-cols">
        {cols.map(([name, statuses]) => {
          const items = tasks.filter((task) => statuses.includes(task.status));
          return (
            <section key={name}>
              <header><h3>{name}</h3><span>{items.length}</span></header>
              {items.map((task) => (
                <button type="button" key={task.id} className="p-brd-card" data-late={task.status === "late" || undefined} onClick={() => setTaskStatus(task.id, BOARD_NEXT[task.status])}>
                  <b>{task.title}</b>
                  <span><TplAvatar name={task.owner} size={22} />{task.owner}<i>{task.priority}</i></span>
                </button>
              ))}
              {!items.length && <p className="p-brd-empty">Nothing here.</p>}
            </section>
          );
        })}
      </div>
    </div>
  );
}

export function TplBook({ t, steps, done, toggle, notes, alerts, onSettings, accent }: TplFrameProps) {
  const hours = Array.from({ length: 12 }, (_, i) => i + 8);
  const at = (h: number) => steps.filter((s) => Number(tplClock(s.due).slice(0, 2)) === h);
  return (
    <div className="p-frm p-bok" style={{ "--frm": accent } as CSSProperties}>
      <FrameHead t={t} kicker="Today’s book" onSettings={onSettings} accent={accent} />
      <div className="p-bok-body">
        <ol className="p-bok-day">
          {hours.map((h) => {
            const items = at(h);
            return (
              <li key={h}>
                <time>{`${h}:00`}</time>
                <div>
                  {items.map((s) => (
                    <button type="button" key={s.id} aria-pressed={done.has(s.id)} data-tag={s.tag} onClick={() => toggle(s.id)}>
                      <b>{s.label}</b><small>{s.owner}</small>
                    </button>
                  ))}
                  {!items.length && <span className="p-bok-gap" />}
                </div>
              </li>
            );
          })}
        </ol>
        <aside>
          <h3>{t.name}</h3>
          <p>{t.focus}</p>
          {alerts.slice(0, 3).map((a) => <p key={a.id} data-tone={a.tone}><b>{a.time}</b> {a.title}</p>)}
          {notes.slice(0, 2).map((n) => <blockquote key={n.time + n.text}><b>{n.from}</b>{n.text}</blockquote>)}
          <span className="p-bok-user"><TplAvatar name={TPL_USER} size={28} />{t.role}</span>
        </aside>
      </div>
    </div>
  );
}
