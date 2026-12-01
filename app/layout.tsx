import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "@fontsource/spectral/400.css";
import "@fontsource/spectral/400-italic.css";
import "@fontsource/spectral/500.css";
import "@fontsource/spectral/600.css";
import "@fontsource-variable/instrument-sans";
import "./globals.css";
import { Nav } from "@/components/Nav";
import { Star } from "@/components/Star";
import { Hello, RequireMe } from "@/components/Who";
import { Chrome, HeaderHeight } from "@/components/Chrome";
import { RouteMemory } from "@/components/BackLink";
import { ServiceWorker } from "@/components/Notify";

const DESCRIPTION = "Raymond and Rose Marie Toronto's family tree, from Marsico Nuovo, Sicily and Damascus to today. Explore the family, read the stories and share your own memories.";
export const metadata: Metadata = {
  metadataBase: new URL("https://toronto-family.vercel.app"),
  title: { default: "The Toronto Family", template: "%s · The Toronto Family" },
  description: DESCRIPTION,
  applicationName: "The Toronto Family",
  openGraph: { type: "website", siteName: "The Toronto Family", title: "The Toronto Family", description: DESCRIPTION, url: "/" },
  twitter: { card: "summary_large_image", title: "The Toronto Family", description: DESCRIPTION },
  robots: { index: false, follow: false },
  appleWebApp: { capable: true, title: "Toronto", statusBarStyle: "default" },
};
export const viewport: Viewport = { themeColor: "#9b2c3c", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Chrome>
        <header className="top">
          <div className="top-in">
            <Link href="/" className="brand"><Star size={28} />The Toronto Family</Link>
            <Nav />
            <span className="top-end"><Hello /><Link href="/share" className="btn share-btn" aria-label="Share a memory">Share<span className="share-more"> a memory</span></Link></span>
          </div>
        </header>
        <HeaderHeight />
        <RouteMemory />
        <RequireMe />
        <ServiceWorker />
        </Chrome>
        <main>{children}</main>
        <Chrome hideOn={["/welcome", "/"]}>
        <footer className="foot">
          <div className="wrap">
            <span>Made for the family, Christmas 2026. <Link href="/about">About this app and the family star</Link></span>
            <span>Every person and fact is marked with how sure we are. <Link href="/research#key">What the colors mean</Link></span>
          </div>
        </footer>
        </Chrome>
      </body>
    </html>
  );
}
