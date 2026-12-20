import type { Metadata, Viewport } from "next";
import { site } from "@/content/site.config";
import { getSiteUrl, isIndexingAllowed } from "@/lib/site-url";
import { archivo, newsreader } from "./fonts";
import "./globals.css";

const indexable = isIndexingAllowed();

export const metadata: Metadata = {
  metadataBase: getSiteUrl(),
  title: site.seo.title,
  description: site.seo.description,
  applicationName: site.creator.brand,
  authors: [{ name: site.creator.name, url: site.creator.tiktokUrl }],
  creator: site.creator.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "profile",
    title: site.seo.title,
    description: site.seo.description,
    siteName: site.creator.brand,
    url: "/",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: site.seo.title,
    description: site.seo.description,
  },
  robots: indexable
    ? { index: true, follow: true }
    : { index: false, follow: false, googleBot: { index: false, follow: false } },
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = {
  themeColor: "#0c0b0a",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

// Runs before first paint: shows the intro once per session, lifts it as
// soon as fonts are ready (never longer than 1.4s), and skips it on repeat views.
const introScript = `(function(){var d=document.documentElement;try{if(sessionStorage.getItem("swl-intro")){d.setAttribute("data-seen","");return}sessionStorage.setItem("swl-intro","1")}catch(e){}var t=performance.now(),done=false;function lift(){if(done)return;done=true;setTimeout(function(){d.setAttribute("data-ready","")},Math.max(0,650-(performance.now()-t)))}if(document.fonts&&document.fonts.ready){document.fonts.ready.then(lift)}setTimeout(lift,1400)})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${archivo.variable} ${newsreader.variable}`}
      style={{ backgroundColor: "#0c0b0a" }}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
        <noscript>
          <style>{`.loader{display:none}`}</style>
        </noscript>
      </head>
      <body className="grain min-h-svh bg-duvetyne text-bounce">
        <div className="loader" aria-hidden="true">
          <div className="loader-frame">
            <i />
            <i />
            <i />
            <i />
          </div>
          <p className="loader-name">{site.creator.brand}</p>
        </div>
        {children}
      </body>
    </html>
  );
}
