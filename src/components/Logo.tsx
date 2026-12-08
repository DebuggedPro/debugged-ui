"use client";
import Link from "next/link";
import { useState } from "react";

/** DUI monogram for Debugged UI. The dot still bounces on hover. */
export default function Logo({ className = "", href = "/" }: { className?: string; href?: string }) {
  const [play, setPlay] = useState(false);
  const start = () => setPlay(true);
  return (
    <Link href={href} aria-label="Debugged UI home" className={`logo ${play ? "play" : ""} ${className}`} onPointerEnter={start} onFocus={start} onPointerDown={start}>
      <span className="lm">
        <svg viewBox="0 0 62 32" aria-hidden="true">
          <g className="lw" fill="currentColor">
            <path fillRule="evenodd" d="M1 9h10.8C19.4 9 23.2 13.2 23.2 18.5S19.4 28 11.8 28H1V9zm4.4 4h6c3.8 0 6.2 2.2 6.2 5.5s-2.4 5.5-6.2 5.5h-6V13z" />
            <path d="M27 9h4.6v9.6c0 3.4 2.4 5.6 7 5.6s7-2.2 7-5.6V9H50.2v10c0 6.2-5 9.6-11.6 9.6S27 25.2 27 19V9z" />
            <path d="M54.4 9h4.8v18.5h-4.8z" />
          </g>
          <circle className="ld" cx="56.8" cy="4.3" r="2.35" fill="currentColor" />
        </svg>
      </span>
      <span className="lp" onAnimationEnd={() => setPlay(false)}>Debugged UI</span>
    </Link>
  );
}
