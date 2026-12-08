"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { FAV_KEY, PREFS_KEY, THEME_KEY } from "@/lib/site";
import SearchModal from "./SearchModal";

export type SearchEntry = { kind: "Component" | "Template" | "Docs" | "Section" | "Category"; title: string; sub: string; href: string; words: string };
export type TplLink = { slug: string; name: string; focus: boolean };
export type Prefs = { lang: "ts" | "js"; pm: "npm" | "pnpm" | "yarn" | "bun" };
const DEFAULT_PREFS: Prefs = { lang: "ts", pm: "npm" };

type Site = {
  index: SearchEntry[]; templates: TplLink[];
  prefs: Prefs; setPrefs: (p: Partial<Prefs>) => void;
  favs: string[]; toggleFav: (id: string) => void;
  theme: "dark" | "light"; toggleTheme: () => void;
  searchOpen: boolean; openSearch: (q?: string) => void; closeSearch: () => void;
};
const SiteCtx = createContext<Site | null>(null);
export const useSite = () => {
  const s = useContext(SiteCtx);
  if (!s) throw new Error("useSite needs <SiteProvider>");
  return s;
};

const read = <T,>(k: string, d: T): T => { try { const v = localStorage.getItem(k); return v ? (JSON.parse(v) as T) : d; } catch { return d; } };

/** Site-wide state for the docs app: search, favourites, code preferences and the light or dark theme. */
export default function SiteProvider({ index, templates, children }: { index: SearchEntry[]; templates: TplLink[]; children: React.ReactNode }) {
  const [prefs, setP] = useState<Prefs>(DEFAULT_PREFS);
  const [favs, setFavs] = useState<string[]>([]);
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [searchOpen, setSearchOpen] = useState(false);
  const [seed, setSeed] = useState("");
  useEffect(() => {
    setP({ ...DEFAULT_PREFS, ...read<Partial<Prefs>>(PREFS_KEY, {}) });
    setFavs(read<string[]>(FAV_KEY, []));
    setTheme(document.documentElement.getAttribute("data-up-theme") === "light" ? "light" : "dark");
    const sync = (e: StorageEvent) => { if (e.key === FAV_KEY) setFavs(read<string[]>(FAV_KEY, [])); };
    addEventListener("storage", sync); return () => removeEventListener("storage", sync);
  }, []);
  const setPrefs = useCallback((p: Partial<Prefs>) => setP((o) => { const n = { ...o, ...p }; try { localStorage.setItem(PREFS_KEY, JSON.stringify(n)); } catch {} return n; }), []);
  const toggleFav = useCallback((id: string) => setFavs((o) => { const n = o.includes(id) ? o.filter((x) => x !== id) : [...o, id]; try { localStorage.setItem(FAV_KEY, JSON.stringify(n)); } catch {} return n; }), []);
  const toggleTheme = useCallback(() => setTheme((t) => { const n = t === "dark" ? "light" : "dark"; document.documentElement.setAttribute("data-up-theme", n); try { localStorage.setItem(THEME_KEY, n); } catch {} return n; }), []);
  const openSearch = useCallback((q = "") => { setSeed(q); setSearchOpen(true); }, []);
  const closeSearch = useCallback(() => setSearchOpen(false), []);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setSeed(""); setSearchOpen((o) => !o); } };
    addEventListener("keydown", k); return () => removeEventListener("keydown", k);
  }, []);
  const value = useMemo(() => ({ index, templates, prefs, setPrefs, favs, toggleFav, theme, toggleTheme, searchOpen, openSearch, closeSearch }), [index, templates, prefs, setPrefs, favs, toggleFav, theme, toggleTheme, searchOpen, openSearch, closeSearch]);
  return (
    <SiteCtx.Provider value={value}>
      {children}
      <SearchModal open={searchOpen} seed={seed} onClose={closeSearch} index={index} favs={favs} />
    </SiteCtx.Provider>
  );
}

/** The search pill used in every header. */
export function SearchButton({ compact = false }: { compact?: boolean }) {
  const { openSearch } = useSite();
  const [mac, setMac] = useState(true);
  useEffect(() => { setMac(/Mac|iPhone|iPad/.test(navigator.platform)); }, []);
  return (
    <button type="button" className={`dx-searchbtn ${compact ? "is-compact" : ""}`} onClick={() => openSearch()} aria-label="Search components, templates and docs" aria-keyshortcuts="Control+K Meta+K">
      <svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.75" /><path d="m10.5 10.5 3 3" /></svg>
      <span>Search</span>
      <kbd suppressHydrationWarning>{mac ? "⌘" : "Ctrl"} K</kbd>
    </button>
  );
}
