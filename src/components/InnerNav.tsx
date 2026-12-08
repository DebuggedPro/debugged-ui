"use client";
import Logo from "./Logo";
import { useWaitlist } from "./Waitlist";

/** Inner page navigation (component pages, 404): logo left, solid pill right, hairline below. */
export default function InnerNav() {
  const { open } = useWaitlist();
  return (
    <header className="ipn">
      <Logo />
      <button className="cta" onClick={open}>Get early access</button>
    </header>
  );
}
