import type { Metadata, Viewport } from "next";
import { Manrope, Geist_Mono } from "next/font/google";
import "./globals.css";
import "@/components/site/site.css";
import { WaitlistProvider } from "@/components/Waitlist";
import SiteProvider from "@/components/site/SiteProvider";
import { siteData } from "@/lib/site-index";
import { SITE_THEME_SCRIPT } from "@/lib/site";

const manrope = Manrope({ subsets: ["latin"], weight: ["200", "400", "500", "600", "700", "800"], variable: "--font-manrope" });
const geistMono = Geist_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-geist-mono" });

export const metadata: Metadata = {
  title: "DUI: Interfaces you can feel",
  description: "Components built on shaders, springs and physics. Copy the code. Ship the feeling.",
  icons: { icon: "/brand/favicon.png", apple: "/brand/og.png" },
  openGraph: { title: "DUI: Interfaces you can feel", description: "Components built on shaders, springs and physics. Copy the code. Ship the feeling." },
};
export const viewport: Viewport = { themeColor: "#0A0A0B" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const data = siteData();
  return (
    <html lang="en" data-up-theme="dark" suppressHydrationWarning className={`${manrope.variable} ${geistMono.variable}`}>
      <head><script dangerouslySetInnerHTML={{ __html: SITE_THEME_SCRIPT }} /></head>
      <body>
        <WaitlistProvider><SiteProvider {...data}>{children}</SiteProvider></WaitlistProvider>
      </body>
    </html>
  );
}
