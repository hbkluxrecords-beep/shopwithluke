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
  appleWebApp: { capable: true, title: site.creator.brand, statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = {
  themeColor: "#070708",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${archivo.variable} ${newsreader.variable}`}
      style={{ backgroundColor: "#070708" }}
    >
      <body className="grain min-h-svh bg-set text-ivory">{children}</body>
    </html>
  );
}
