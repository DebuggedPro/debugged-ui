import type { Metadata, Viewport } from "next";
import { Manrope, Geist_Mono } from "next/font/google";
import "./globals.css";
import "@/components/site/site.css";
import { WaitlistProvider } from "@/components/Waitlist";
import SiteProvider from "@/components/site/SiteProvider";
import { siteData } from "@/lib/site-index";
import { AUTHOR, GITHUB_URL, SITE_THEME_SCRIPT, SITE_URL } from "@/lib/site";

const manrope = Manrope({ subsets: ["latin"], weight: ["200", "400", "500", "600", "700", "800"], variable: "--font-manrope" });
const geistMono = Geist_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-geist-mono" });

const DESCRIPTION = "React components for websites and admin dashboards. Copy liquid glass, springs and shaders, or start from a daily dashboard template.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "DUI: Interfaces you can feel", template: "%s" },
  description: DESCRIPTION,
  applicationName: "DUI",
  authors: [{ name: AUTHOR, url: GITHUB_URL }],
  creator: AUTHOR,
  icons: {
    icon: [
      { url: "/brand/favicon.svg", type: "image/svg+xml" },
      { url: "/brand/favicon.png", type: "image/png", sizes: "256x256" },
    ],
    apple: [{ url: "/brand/apple-touch-icon.png", sizes: "180x180" }],
    shortcut: "/favicon.ico",
  },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "DUI",
    title: "DUI: Interfaces you can feel",
    description: DESCRIPTION,
    images: [{ url: "/brand/og.png", width: 1200, height: 630, alt: "DUI. Interfaces you can feel. React components for websites and admin dashboards." }],
  },
  twitter: {
    card: "summary_large_image",
    title: "DUI: Interfaces you can feel",
    description: DESCRIPTION,
    images: ["/brand/og.png"],
  },
  robots: { index: true, follow: true },
};
export const viewport: Viewport = { themeColor: "#0A0A0B" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const data = siteData();
  return (
    <html lang="en" data-up-theme="dark" suppressHydrationWarning className={`${manrope.variable} ${geistMono.variable}`}>
      <head><script dangerouslySetInnerHTML={{ __html: SITE_THEME_SCRIPT }} /></head>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: "DUI",
          url: SITE_URL,
          description: DESCRIPTION,
          author: { "@type": "Person", name: AUTHOR, url: GITHUB_URL },
        }) }} />
        <WaitlistProvider><SiteProvider {...data}>{children}</SiteProvider></WaitlistProvider>
      </body>
    </html>
  );
}
