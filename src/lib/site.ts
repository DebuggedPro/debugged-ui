// Site-wide constants for the docs app. Pure data, safe to import anywhere.
import { ITEMS, type Item } from "./catalog";

/** Public origin of the deployed site.
 *  Used in the shadcn install commands, the registry JSON, llms.txt, the sitemap and social cards.
 *  scripts/gen-sources.mjs reads this string too. */
export const SITE_URL = "https://dui.nkdebugged.workers.dev";
export const GITHUB_URL = "https://github.com/nitinkanish";
/** The repository the “Give a star on GitHub” buttons open. */
export const REPO_URL = "https://github.com/DebuggedPro/debugged-ui";
export const AUTHOR = "Nitin Kanish";

/** Sidebar groups. Every catalogue id appears exactly once. */
export const GROUPS: { title: string; blurb: string; ids: string[] }[] = [
  { title: "Effects", blurb: "Shaders, simulations and liquid glass that react to the pointer.", ids: ["liquid-carousel", "solid-carousel", "gaseous-carousel", "vapor-carousel", "texture-carousel", "moisture-carousel", "liquid-gallery", "solid-gallery", "gaseous-gallery", "vapor-gallery", "texture-gallery", "moisture-gallery", "magnetic-smear", "fire-cursor", "water-cursor", "ice-cursor"] },
  { title: "Loaders and feedback", blurb: "Preloaders, spinners, skeletons and toasts.", ids: ["wave-preloader", "web-loader", "site-loader", "toast"] },
  { title: "Actions", blurb: "Buttons and toggles with springs and liquid fills.", ids: ["action-button", "segmented-control", "switch", "hold-to-confirm", "quantity-stepper"] },
  { title: "Forms", blurb: "Fields, selects, codes and chips that feel alive.", ids: ["smart-field", "password-field", "range-slider", "merging-chips", "select", "otp", "checkbox-radio"] },
  { title: "Navigation", blurb: "Tab bars, tabs, carousels, accordions and the command menu.", ids: ["glass-tab-bar", "carousel", "tabs", "accordion", "command-menu"] },
  { title: "Overlays", blurb: "Dialogs, popovers and tooltips.", ids: ["dialog", "popover", "tooltip"] },
  { title: "Website", blurb: "Pages a visitor sees: sign in, search, pricing, a newsletter.", ids: ["sign-in", "contact-form", "newsletter", "site-search", "cookie-notice", "buy-box", "checkout", "verify-code", "plan-picker"] },
  { title: "Admin", blurb: "Screens a team uses: metrics, people, approvals and settings.", ids: ["team-invite", "list-filters", "staff-filter", "metric-strip", "approval-list", "account-settings"] },
];
export const groupOf = (id: string) => GROUPS.find((g) => g.ids.includes(id))?.title ?? "Components";
export const groupSlug = (t: string) => t.toLowerCase().replace(/[^a-z]+/g, "-").replace(/^-|-$/g, "");

/** Components changed in the latest release (see the changelog). */
export const UPDATED = new Set(["select", "dialog", "popover", "tooltip", "hold-to-confirm"]);
export type Badge = "New" | "Updated" | null;
export const badgeOf = (i: Item): Badge => (i.status === "New" ? "New" : UPDATED.has(i.id) ? "Updated" : null);

export const pascal = (s: string) => s.replace(/[^A-Za-z0-9]+/g, " ").trim().split(" ").map((w) => w[0].toUpperCase() + w.slice(1)).join("");
export const itemsIn = (ids: string[]) => ids.map((id) => ITEMS.find((i) => i.id === id)!).filter(Boolean);
export const FAV_KEY = "debugged-ui:liked"; // shared with the hearts on the home cards
export const PREFS_KEY = "dui:prefs";
export const THEME_KEY = "dui:site-theme";
/** Runs before the first paint so the saved site theme never flashes. */
export const SITE_THEME_SCRIPT = `(function(){try{var t=localStorage.getItem("${THEME_KEY}");if(t==="light"||t==="dark")document.documentElement.setAttribute("data-up-theme",t);}catch(e){}})();`;
