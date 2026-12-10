/* Appearance tokens for the dashboard templates: modes, colour presets and the pre-paint script.
   Plain module (no "use client") so server pages can inline TPL_LOOK_SCRIPT. To add a theme, add a row to TPL_THEMES. */
export type TplMode = "Light" | "Dark" | "System";
export type TplLayout = "Auto" | "Xyroo" | "Focus" | "Ledger" | "Queue" | "Board" | "Book";
export interface TplLook { layout: TplLayout; mode: TplMode; theme: string; accent: string; density: "Comfortable" | "Compact"; radius: "Round" | "Soft" | "Sharp" }
export const TPL_LOOK_KEY = "dui:tpl-look";
export const TPL_DEFAULT_LOOK: TplLook = { layout: "Auto", mode: "Light", theme: "Xyroo", accent: "", density: "Comfortable", radius: "Round" };
/** name, card accent, page base */
export const TPL_THEMES: [string, string, string][] = [
  ["Xyroo", "#F4D35E", "#F3ECE2"],
  ["Sage", "#B5D8A6", "#E9EFE4"],
  ["Sky", "#A9CDF5", "#E7EDF5"],
  ["Blush", "#F5B9C4", "#F6EAEA"],
  ["Lilac", "#CDBEF6", "#EEEAF6"],
  ["Graphite", "#DADADF", "#EBEBED"],
];
export const TPL_ACCENTS = ["", "#F4D35E", "#FFB38A", "#8FD3C1", "#9DB7FF", "#E8A3F0"];

/** Inline this in the page <head> or before the dashboard so the saved look is on before paint. */
export const TPL_LOOK_SCRIPT = `(function(){try{var T=${JSON.stringify(TPL_THEMES)};var l=JSON.parse(localStorage.getItem(${JSON.stringify(TPL_LOOK_KEY)})||"{}");var th=T[0];for(var i=0;i<T.length;i++)if(T[i][0]===l.theme)th=T[i];var m=l.mode||"Light";var d=m==="Dark"||(m==="System"&&matchMedia("(prefers-color-scheme: dark)").matches);var h=document.documentElement;h.dataset.tplMode=d?"dark":"light";h.dataset.tplDensity=l.density==="Compact"?"compact":"comfortable";h.dataset.tplRadius=(l.radius||"Round").toLowerCase();h.style.setProperty("--t-accent",l.accent||th[1]);h.style.setProperty("--t-base",th[2]);}catch(e){}})();`;

