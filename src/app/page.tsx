"use client";
import { useRef } from "react";
import HomeNav from "@/components/HomeNav";
import Hero from "@/components/Hero";
import Library from "@/components/Library";

export default function Home() {
  const lib = useRef<HTMLDivElement>(null);
  return (
    <>
      <HomeNav />
      <main>
        <Hero libraryRef={lib} />
        <Library ref={lib} />
      </main>
    </>
  );
}
