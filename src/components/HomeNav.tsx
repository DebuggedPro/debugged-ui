"use client";
import { useEffect, useState } from "react";
import Logo from "./Logo";
import SiteLinks from "./SiteLinks";
import { REPO_URL } from "@/lib/site";
import { SearchButton } from "./site/SiteProvider";

/** Home navigation: link left, logo centred, pill right. Turns into a frosted bar once the hero hands over. */
export default function HomeNav() {
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    const on = () => setSolid(window.scrollY > window.innerHeight * 0.3);
    on(); addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, []);
  return (
    <header className={`upn ${solid ? "upn--solid" : ""}`}>
      <div className="upn-side"><SiteLinks /></div>
      <Logo />
      <nav><SearchButton compact /><SiteLinks mode="menu" /><a className="pill" href={REPO_URL} target="_blank" rel="noreferrer"><span className="lg">Give a star on GitHub</span><span className="sm">Star</span></a></nav>
    </header>
  );
}
