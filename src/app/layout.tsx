import type { Metadata, Viewport } from "next";
import { Anybody, Geist } from "next/font/google";
import type { ReactNode } from "react";
import StageHost from "@/components/canvas/StageHost";
import { copy, profile } from "@/data/profile";
import { siteDescription, siteTitle, siteUrl } from "@/lib/site";
import "@/styles/globals.scss";

const anybody = Anybody({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-anybody",
  display: "swap",
});

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: siteTitle,
  description: siteDescription,
  alternates: { canonical: "/" },
  openGraph: {
    type: "profile",
    url: "/",
    siteName: profile.name,
    title: siteTitle,
    description: siteDescription,
    locale: "en_IN",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#07080D", colorScheme: "dark" };

/**
 * Runs before the first paint, so nothing flashes: the name starts out faint
 * where threads are going to weave it, and the scene starts out dark when the
 * opening is about to play, once per session.
 */
const waitForThreads = `if(location.pathname==="/"&&window.WebGL2RenderingContext&&!location.hash&&!matchMedia("(prefers-reduced-motion: reduce)").matches){var d=document.documentElement.dataset;d.name="wait";try{if(!sessionStorage.getItem("opening-seen"))d.opening="wait"}catch(e){}}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${anybody.variable} ${geist.variable}`} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: waitForThreads }} />
        <a className="skip-link" href="#main">
          {copy.skipLink}
        </a>
        <StageHost />
        {children}
      </body>
    </html>
  );
}
