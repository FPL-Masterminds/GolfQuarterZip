import type { Metadata } from "next";
import Link from "next/link";
import { getPublishedProducts } from "@/lib/catalog";
import { getRequestMarket } from "@/lib/market/server";
import { marketPath } from "@/lib/market/paths";
import { hreflangAlternates, marketCanonical } from "@/lib/market/seo";
import { SITE_CONFIG } from "@/config/site";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { DisclosureBanner } from "@/components/DisclosureBanner";
import { ComparisonMatrix } from "@/components/ComparisonMatrix";
import { ProductCard } from "@/components/ProductCard";

export async function generateMetadata(): Promise<Metadata> {
  const market = await getRequestMarket();
  return {
    title: "All 23 Verified Golf Quarter-Zips Compared (2026 Catalog)",
    description:
      "Filter and compare all 23 verified men's and women's golf quarter-zips across Peter Millar, FootJoy, Under Armour, Nike, adidas, PUMA, TravisMathew, Callaway, Galvin Green, Zero Restriction, and MAELREG.",
    alternates: {
      canonical: marketCanonical("/products/", market),
      languages: hreflangAlternates("/products/"),
    },
    openGraph: {
      title: "All 23 Verified Golf Quarter-Zips Compared | GolfQuarterZip.com",
      description:
        "Interactive comparison matrix of verified fabrics, fit profiles, warmth levels, and reference prices across 23 flagship golf quarter-zips.",
      url: marketPath("/products/", market),
      images: [{ url: "/images/social/og-default.jpg", width: 1200, height: 630 }],
    },
  };
}

export default async function ProductsCatalogPage() {
  const market = await getRequestMarket();
  const PRODUCTS = await getPublishedProducts(market);
  return (
    <>
      <section className="bg-white border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <Breadcrumbs
            items={[
              { name: "Home", href: marketPath("/", market) },
              { name: "All Verified Models", href: marketPath("/products/", market) },
            ]}
          />
          <div className="max-w-3xl space-y-4">
            <div className="font-mono text-xs uppercase tracking-[0.16em] text-fairway-700">
              Complete Catalog · Verified {SITE_CONFIG.lastCatalogVerification}
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-medium text-navy-950 tracking-tight leading-[1.12]">
              All {PRODUCTS.length} Verified Golf Quarter-Zips
            </h1>
            <p className="text-base sm:text-lg text-charcoal-800/90 leading-relaxed">
              Filter our complete {market === "UK" ? "UK" : "US"} catalog by gender, fabric weight, cold-weather
              insulation, budget, or rain protection—then click any model for full
              manufacturer specifications, buyer observations, and retailer links.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {SITE_CONFIG.categoryNav.map((cat) => (
                <Link
                  key={cat.href}
                  href={marketPath(cat.href, market)}
                  className="px-3 py-1.5 text-xs font-medium bg-paper-50 border border-stone-200 text-navy-900 hover:border-navy-900/40 transition-colors"
                >
                  {market === "UK"
                    ? cat.label.replace("Under $80 (Budget)", "Budget").replace("Premium ($125+)", "Premium")
                    : cat.label}
                </Link>
              ))}
            </div>
            <div className="pt-2">
              <DisclosureBanner compact />
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-14">
        {/* Interactive Full-Catalog Matrix */}
        <ComparisonMatrix
          products={PRODUCTS}
          market={market}
          title="Interactive Quarter-Zip Specification Ledger"
          subtitle="Filter by gender, weight class, budget, or weather protection—or sort by verified reference price and warmth."
          enableFilters
          placement="catalog_matrix"
        />

        {/* Editorial Spec Cards Grid */}
        <section className="space-y-6">
          <div className="border-b border-stone-200 pb-4">
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-fairway-700">
              Complete Specification Index
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-medium text-navy-950 mt-1">
              Browse All {PRODUCTS.length} Individual Product Profiles
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {PRODUCTS.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                market={market}
                placement="catalog_grid"
              />
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
