export type MarketCode = "US" | "UK" | "CA";

export interface MarketConfig {
  code: MarketCode;
  locale: string;
  currency: "USD" | "GBP" | "CAD";
  currencySymbol: "$" | "£" | "CA$";
  amazonDomain: string;
  amazonTagEnvKey: string;
  defaultLabel: string;
}

export const MARKETS: Record<MarketCode, MarketConfig> = {
  US: {
    code: "US",
    locale: "en-US",
    currency: "USD",
    currencySymbol: "$",
    amazonDomain: "www.amazon.com",
    amazonTagEnvKey: "NEXT_PUBLIC_AMAZON_US_TAG",
    defaultLabel: "United States (USD)",
  },
  UK: {
    code: "UK",
    locale: "en-GB",
    currency: "GBP",
    currencySymbol: "£",
    amazonDomain: "www.amazon.co.uk",
    amazonTagEnvKey: "NEXT_PUBLIC_AMAZON_UK_TAG",
    defaultLabel: "United Kingdom (GBP)",
  },
  CA: {
    code: "CA",
    locale: "en-CA",
    currency: "CAD",
    currencySymbol: "CA$",
    amazonDomain: "www.amazon.ca",
    amazonTagEnvKey: "NEXT_PUBLIC_AMAZON_CA_TAG",
    defaultLabel: "Canada (CAD)",
  },
};

export const SITE_CONFIG = {
  name: "GolfQuarterZip.com",
  shortName: "GolfQuarterZip",
  tagline: "Independent Specialist Guide to Golf Quarter-Zips & Performance Layering",
  description:
    "Specialist golf apparel publication comparing the best men's and women's golf quarter-zips across fabric weight, fit, weather protection, and verified manufacturer specifications.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://golfquarterzip.com",
  defaultMarket: "UK" as MarketCode,
  language: "en-US",
  email: "editorial@golfquarterzip.com",
  gaMeasurementId: process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || "",
  lastCatalogVerification: "2026-12-24",
  amazonDisclosureStatement:
    "As an Amazon Associate I earn from qualifying purchases.",
  shortCommercialDisclosure:
    "GolfQuarterZip.com is reader-supported. When you buy through merchant links on our site, we may earn an affiliate commission at no extra cost to you.",
  social: {
    pinterest: "https://www.pinterest.com/golfquarterzip/",
    instagram: "https://www.instagram.com/golfquarterzip/",
    x: "https://x.com/golfquarterzip",
  },
  mainNav: [
    { label: "Best Quarter-Zips", href: "/best-golf-quarter-zips/" },
    { label: "Men's", href: "/best-mens-golf-quarter-zips/" },
    { label: "Women's", href: "/best-womens-golf-quarter-zips/" },
    { label: "Brands", href: "/brands/" },
    { label: "Guides", href: "/guides/" },
    { label: "About", href: "/about/" },
  ],
  categoryNav: [
    { label: "Best Overall", href: "/best-golf-quarter-zips/" },
    { label: "Men's Picks", href: "/best-mens-golf-quarter-zips/" },
    { label: "Women's Picks", href: "/best-womens-golf-quarter-zips/" },
    { label: "Under $80 (Budget)", href: "/affordable-golf-quarter-zips/" },
    { label: "Premium ($125+)", href: "/premium-golf-quarter-zips/" },
    { label: "Lightweight & UPF", href: "/lightweight-golf-quarter-zips/" },
    { label: "Cold Weather & Winter", href: "/golf-quarter-zips-for-winter/" },
  ],
} as const;
