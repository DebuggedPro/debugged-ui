"use client";
import Logo from "./Logo";
import SiteLinks from "./SiteLinks";
import { useWaitlist } from "./Waitlist";
import { SearchButton } from "./site/SiteProvider";

/** Inner page navigation (component pages, 404): logo left, solid pill right, hairline below. */
export default function InnerNav() {
  const { open } = useWaitlist();
  return (
    <header className="ipn">
      <Logo />
      <div className="ipn-end">
        <SiteLinks />
        <SearchButton compact />
        <SiteLinks mode="menu" />
        <button className="cta" onClick={open}>Get early access</button>
      </div>
    </header>
  );
}
