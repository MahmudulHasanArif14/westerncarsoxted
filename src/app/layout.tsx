import type { Metadata, Viewport } from "next";
import { Raleway } from "next/font/google";
import { CookieBanner } from "@/components/cookie-banner";
import { SiteHeader } from "@/components/site-header";
import { MobileContactBar, SiteFooter } from "@/components/site-footer";
import { business } from "@/lib/business";
import { organizationSchema } from "@/lib/schema";
import "./globals.css";

const raleway = Raleway({
  variable: "--font-raleway",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL(business.url),
  title: {
    default: `${business.name} | ${business.tagline}`,
    template: `%s | ${business.name}`,
  },
  description: `Western Cars Oxted provides taxi and private hire services in Oxted and East Sussex, including airport transfers, local journeys, accessible travel and executive transport. Call ${business.phone}.`,
  keywords: [
    "taxi Oxted",
    "Oxted taxi service",
    "private hire Oxted",
    "airport transfer Oxted",
    "Gatwick airport transfer Oxted",
    "Heathrow transfer Oxted",
    "wheelchair accessible taxi Oxted",
    "minibus hire Oxted",
    "executive chauffeur Oxted",
    "wedding car hire Oxted",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_GB",
    url: business.url,
    siteName: business.name,
    title: `${business.name} | ${business.tagline}`,
    description: `Fixed-price airport transfers, local taxis and executive travel across ${business.area}. Available ${business.hours}.`,
  },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#141C34",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en-GB" className={`${raleway.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col pb-[76px] lg:pb-0">
        <script
          type="application/ld+json"
          // Static, build-time JSON from our own data — no user input.
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationSchema()),
          }}
        />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-sm focus:bg-primary focus:px-4 focus:py-3 focus:text-sm focus:font-semibold focus:text-surface"
        >
          Skip to content
        </a>
        <SiteHeader />
        <main id="main" className="flex-1">
          {children}
        </main>
        <SiteFooter />
        <MobileContactBar />
        <CookieBanner />
      </body>
    </html>
  );
}
