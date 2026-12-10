"use client";
import Logo from "./Logo";
import SiteLinks from "./SiteLinks";
import { REPO_URL } from "@/lib/site";
import { SearchButton } from "./site/SiteProvider";

/** Inner page navigation (component pages, 404): logo left, solid pill right, hairline below. */
export default function InnerNav() {
  return (
    <header className="ipn">
      <Logo />
      <div className="ipn-end">
        <SiteLinks />
        <SearchButton compact />
        <SiteLinks mode="menu" />
        <a className="cta" href={REPO_URL} target="_blank" rel="noreferrer">Give a star on GitHub</a>
      </div>
    </header>
  );
}
