"use client";

import Link from "next/link";
import { SITE_CONFIG } from "@/config/site";
import { BRANDS } from "@/data/brands";
import { useMarket } from "@/lib/market/context";
import { editionLabel } from "@/lib/market/locale";
import { marketPath } from "@/lib/market/paths";

export function Footer() {
  const market = useMarket();
  const year = new Date().getFullYear();

  return (
    <footer className="bg-navy-950 text-paper-100/80 border-t border-white/10 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/10">
          {/* Editorial Identity Column */}
          <div className="lg:col-span-4 space-y-4">
            <Link href={marketPath("/", market)} className="inline-block">
              <span className="font-serif text-2xl font-semibold text-white tracking-tight">
                GolfQuarterZip
                <span className="text-[#6cb595] font-normal">.com</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-paper-100/70 max-w-sm">
              An independent specialist golf apparel publication focused exclusively
              on quarter-zip midlayers—comparing verified manufacturer fabrics, fit
              blocks, and weather performance across men&apos;s and women&apos;s lines.
            </p>
            <div className="pt-1 font-mono text-[11px] uppercase tracking-[0.14em] text-paper-100/50">
              Edition: {editionLabel(market)}
            </div>
          </div>

          {/* Core Buying Guides */}
          <div className="lg:col-span-3">
            <h2 className="font-mono text-[11px] uppercase tracking-[0.16em] text-white/60 mb-4">
              Core Recommendations
            </h2>
            <ul className="space-y-2.5 text-sm">
              {SITE_CONFIG.categoryNav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={marketPath(item.href, market)}
                    className="hover:text-white transition-colors"
                  >
                    {market === "UK"
                      ? item.label.replace("Under $80 (Budget)", "Budget").replace("Premium ($125+)", "Premium")
                      : item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href={marketPath("/products/", market)}
                  className="hover:text-white transition-colors"
                >
                  All 23 Verified Models
                </Link>
              </li>
            </ul>
          </div>

          {/* Top Brands */}
          <div className="lg:col-span-3">
            <h2 className="font-mono text-[11px] uppercase tracking-[0.16em] text-white/60 mb-4">
              Golf Apparel Brands
            </h2>
            <ul className="grid grid-cols-2 gap-y-2.5 gap-x-4 text-sm">
              {BRANDS.map((brand) => (
                <li key={brand.slug}>
                  <Link
                    href={marketPath(`/brands/${brand.slug}/`, market)}
                    className="hover:text-white transition-colors"
                  >
                    {brand.shortName}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Publication & Legal */}
          <div className="lg:col-span-2">
            <h2 className="font-mono text-[11px] uppercase tracking-[0.16em] text-white/60 mb-4">
              Publication
            </h2>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href={marketPath("/guides/", market)} className="hover:text-white transition-colors">
                  Editorial Guides
                </Link>
              </li>
              <li>
                <Link href={marketPath("/about/", market)} className="hover:text-white transition-colors">
                  About &amp; Methodology
                </Link>
              </li>
              <li>
                <Link href={marketPath("/contact/", market)} className="hover:text-white transition-colors">
                  Contact
                </Link>
              </li>
              <li>
                <Link
                  href={marketPath("/affiliate-disclosure/", market)}
                  className="hover:text-white transition-colors"
                >
                  Affiliate Disclosure
                </Link>
              </li>
              <li>
                <Link href={marketPath("/privacy/", market)} className="hover:text-white transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href={marketPath("/terms/", market)} className="hover:text-white transition-colors">
                  Terms of Use
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Mandatory Amazon Associates & FTC Compliance Footer Notice */}
        <div className="pt-8 space-y-3 text-xs leading-relaxed text-paper-100/60">
          <p className="text-paper-100/85 font-medium">
            {SITE_CONFIG.amazonDisclosureStatement}{" "}
            <span className="font-normal text-paper-100/65">
              We also participate in direct golf apparel and retail affiliate networks
              (including CJ Affiliate, Impact, Awin, Partnerize, and Avelon). Catalogue
              research was last updated on {SITE_CONFIG.lastCatalogVerification}. Displayed
              figures may be manufacturer reference prices or verified marketplace prices
              where noted, and they can change at merchants.
            </span>
          </p>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 text-[11px] text-paper-100/45">
            <span>
              &copy; {year} GolfQuarterZip.com. Independent Editorial Publication. All
              trademarks belong to their respective owners.
            </span>
            <span>Catalogue research {SITE_CONFIG.lastCatalogVerification}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
