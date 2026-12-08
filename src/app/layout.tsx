import type { Metadata, Viewport } from "next";
import { Manrope, Geist_Mono } from "next/font/google";
import "./globals.css";
import { WaitlistProvider } from "@/components/Waitlist";

const manrope = Manrope({ subsets: ["latin"], weight: ["200", "400", "500", "600", "700"], variable: "--font-manrope" });
const geistMono = Geist_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-geist-mono" });

export const metadata: Metadata = {
  title: "DUI: Interfaces you can feel",
  description: "Components built on shaders, springs and physics. Copy the code. Ship the feeling.",
  icons: { icon: "/brand/favicon.png", apple: "/brand/og.png" },
  openGraph: { title: "DUI: Interfaces you can feel", description: "Components built on shaders, springs and physics. Copy the code. Ship the feeling." },
};
export const viewport: Viewport = { themeColor: "#0A0A0B" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-up-theme="dark" suppressHydrationWarning className={`${manrope.variable} ${geistMono.variable}`}>
      <body>
        <WaitlistProvider>{children}</WaitlistProvider>
      </body>
    </html>
  );
}
