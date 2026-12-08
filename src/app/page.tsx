"use client";
import { useRef } from "react";
import HomeNav from "@/components/HomeNav";
import Hero from "@/components/Hero";
import Library from "@/components/Library";
import HomeSections from "@/components/site/HomeSections";
import Footer from "@/components/Footer";

export default function Home() {
  const lib = useRef<HTMLDivElement>(null);
  return (
    <>
      <HomeNav />
      <main>
        <Hero libraryRef={lib} />
        <Library ref={lib} />
        <HomeSections />
        <div className="lib lib--foot"><Footer /></div>
      </main>
    </>
  );
}
