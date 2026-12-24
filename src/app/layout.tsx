import type { Metadata } from "next";
import { Newsreader, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import { SITE_CONFIG } from "@/config/site";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { JsonLd } from "@/components/JsonLd";
import { GoogleAnalytics } from "@/components/GoogleAnalytics";
import { MarketProvider } from "@/lib/market/context";
import { htmlLang, openGraphLocale } from "@/lib/market/locale";
import { getRequestMarket } from "@/lib/market/server";
import { buildOrganizationSchema, buildWebsiteSchema } from "@/lib/schema";
import "./globals.css";

const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-newsreader",
  display: "swap",
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.url),
  title: {
    default: "GolfQuarterZip.com — Independent Guide to the Best Golf Quarter-Zips",
    template: "%s | GolfQuarterZip.com",
  },
  description: SITE_CONFIG.description,
  openGraph: {
    type: "website",
    locale: "en_GB",
    url: SITE_CONFIG.url,
    siteName: SITE_CONFIG.name,
    title: "GolfQuarterZip.com — Independent Guide to the Best Golf Quarter-Zips",
    description: SITE_CONFIG.description,
    images: [
      {
        url: "/images/social/og-default.jpg",
        width: 1200,
        height: 630,
        alt: "GolfQuarterZip.com editorial layering guide on coastal links",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "GolfQuarterZip.com — Specialist Golf Quarter-Zip Guide",
    description: SITE_CONFIG.description,
    images: ["/images/social/og-default.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const market = await getRequestMarket();
  const lang = htmlLang(market);
  const ogLocale = openGraphLocale(market);

  return (
    <html
      lang={lang}
      className={`${newsreader.variable} ${plusJakarta.variable} ${jetbrainsMono.variable}`}
    >
      {/* Browser extensions (e.g. Feedly) add attributes to <body> before React hydrates. */}
      <body
        suppressHydrationWarning
        className="min-h-screen flex flex-col bg-paper-50 text-charcoal-800 antialiased"
      >
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-navy-950 focus:text-white focus:px-4 focus:py-2 focus:text-sm"
        >
          Skip to main content
        </a>
        <JsonLd data={buildOrganizationSchema()} />
        <JsonLd data={buildWebsiteSchema(market)} />
        <GoogleAnalytics />
        <MarketProvider market={market}>
          <Header />
          <main id="main-content" className="flex-1">
            {children}
          </main>
          <Footer />
        </MarketProvider>
      </body>
    </html>
  );
}
