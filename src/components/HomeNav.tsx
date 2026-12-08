"use client";
import { useEffect, useState } from "react";
import Logo from "./Logo";
import SiteLinks from "./SiteLinks";
import { useWaitlist } from "./Waitlist";
import { SearchButton } from "./site/SiteProvider";

/** Home navigation: link left, logo centred, pill right. Turns into a frosted bar once the hero hands over. */
export default function HomeNav() {
  const { open } = useWaitlist();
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
      <nav><SearchButton compact /><SiteLinks mode="menu" /><button className="pill" onClick={open}><span className="lg">Get early access</span><span className="sm">Early access</span></button></nav>
    </header>
  );
}
