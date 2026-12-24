import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BRANDS } from "@/data/brands";
import { getPublishedProductsByBrand } from "@/lib/catalog";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { DisclosureBanner } from "@/components/DisclosureBanner";

export const metadata: Metadata = {
  title: "Golf Quarter-Zip Brands Compared (2026): Fit, Fabrics & Price Tiers",
  description:
    "Compare 10 leading golf quarter-zip brands including Peter Millar, FootJoy, Nike, adidas, Under Armour, PUMA, TravisMathew, Callaway, Galvin Green, and Zero Restriction.",
  alternates: { canonical: "/brands/" },
  openGraph: {
    title: "Golf Quarter-Zip Brands Compared (2026) | GolfQuarterZip.com",
    description:
      "Compare fit blocks, signature fabrics, and typical MSRP ranges across 10 specialist golf apparel brands.",
    url: "/brands/",
    images: [{ url: "/images/social/og-default.jpg", width: 1200, height: 630 }],
  },
};

export default async function BrandsIndexPage() {
  const brandCounts = Object.fromEntries(
    await Promise.all(BRANDS.map(async (brand) => [brand.slug, (await getPublishedProductsByBrand(brand.slug)).length])),
  );
  return (
    <>
      <section className="bg-white border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <Breadcrumbs
            items={[
              { name: "Home", href: "/" },
              { name: "Brands", href: "/brands/" },
            ]}
          />
          <div className="max-w-3xl space-y-4">
            <div className="font-mono text-xs uppercase tracking-[0.16em] text-fairway-700">
              Brand Directory · 10 Verified Golf Labels
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-medium text-navy-950 tracking-tight leading-[1.12]">
              Golf Quarter-Zip Brands: Fit, Fabric &amp; Value Compared
            </h1>
            <p className="text-base sm:text-lg text-charcoal-800/90 leading-relaxed">
              Every major golf apparel label cuts its quarter-zips to a distinct
              shoulder block, elastane ratio, and climate target. Browse our brand
              dossiers below to match your frame and budget before ordering online.
            </p>
            <div className="pt-2">
              <DisclosureBanner compact />
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
        {/* Desktop Quick Brand Comparison Ledger */}
        <section aria-label="Brand comparison overview" className="hidden lg:block">
          <div className="bg-white border border-stone-200 overflow-hidden">
            <div className="px-6 py-4 bg-paper-100/80 border-b border-stone-200">
              <h2 className="font-serif text-xl font-medium text-navy-950">
                At-a-Glance Brand Fit &amp; Pricing Matrix
              </h2>
            </div>
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-paper-50 border-b border-stone-200 font-mono text-[10px] uppercase tracking-[0.14em] text-slate-600">
                  <th className="py-3 px-5">Brand</th>
                  <th className="py-3 px-4">Tier &amp; MSRP</th>
                  <th className="py-3 px-4">Fit Tendency</th>
                  <th className="py-3 px-4">Known For</th>
                  <th className="py-3 px-5 text-right">Dossier</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200/80">
                {BRANDS.map((brand) => {
                  const count = brandCounts[brand.slug] ?? 0;
                  return (
                    <tr
                      key={brand.slug}
                      className="hover:bg-paper-50/70 transition-colors align-top"
                    >
                      <td className="py-3.5 px-5">
                        <Link
                          href={`/brands/${brand.slug}/`}
                          className="font-serif text-base font-semibold text-navy-950 hover:text-fairway-700"
                        >
                          {brand.name}
                        </Link>
                        <div className="font-mono text-[10px] uppercase text-slate-600 mt-0.5">
                          {count} verified {count === 1 ? "model" : "models"}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="font-medium text-navy-900">
                          {brand.typicalMsrpRange}
                        </div>
                        <div className="font-mono text-[10px] uppercase text-fairway-700 mt-0.5">
                          {brand.priceTier}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-charcoal-800 max-w-xs leading-relaxed">
                        {brand.fitTendency}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-600 max-w-xs leading-relaxed">
                        {brand.bestKnownFor}
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <Link
                          href={`/brands/${brand.slug}/`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-navy-900 hover:text-fairway-700"
                        >
                          Explore
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Brand Editorial Dossier Cards */}
        <section className="space-y-5">
          <div className="border-b border-stone-200 pb-3">
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-fairway-700">
              Individual Brand Profiles
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-medium text-navy-950 mt-1">
              Explore by Manufacturer
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {BRANDS.map((brand) => {
              const count = brandCounts[brand.slug] ?? 0;
              return (
                <article
                  key={brand.slug}
                  className="bg-white border border-stone-200 p-6 flex flex-col justify-between hover:border-navy-900/40 transition-colors"
                >
                  <div className="space-y-3.5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-fairway-700">
                          {brand.priceTier} · {brand.typicalMsrpRange}
                        </span>
                        <h3 className="font-serif text-2xl font-medium text-navy-950 mt-0.5">
                          <Link
                            href={`/brands/${brand.slug}/`}
                            className="hover:text-fairway-700 transition-colors"
                          >
                            {brand.name}
                          </Link>
                        </h3>
                        <p className="font-mono text-[10px] uppercase tracking-wider text-slate-600 mt-0.5">
                          {brand.origin}
                        </p>
                      </div>
                      <span className="px-2.5 py-1 bg-paper-100 border border-stone-200 font-mono text-[10px] uppercase tracking-wider text-navy-900 shrink-0">
                        {count} {count === 1 ? "Model" : "Models"}
                      </span>
                    </div>

                    <p className="text-sm text-charcoal-800/90 leading-relaxed">
                      {brand.bestKnownFor}
                    </p>

                    <div className="pt-2 border-t border-stone-200/80 space-y-2 text-xs">
                      <div>
                        <span className="font-mono text-[10px] uppercase tracking-wider text-slate-600 block">
                          Fit Tendency
                        </span>
                        <p className="text-charcoal-800 mt-0.5 leading-relaxed">
                          {brand.fitTendency}
                        </p>
                      </div>
                      <div>
                        <span className="font-mono text-[10px] uppercase tracking-wider text-slate-600 block">
                          Signature Fabrics
                        </span>
                        <p className="text-navy-900 font-medium mt-0.5">
                          {brand.signatureFabrics[0]}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-5 mt-5 border-t border-stone-200/80 flex items-center justify-between">
                    <Link
                      href={`/brands/${brand.slug}/`}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.1em] text-navy-900 hover:text-fairway-700 transition-colors"
                    >
                      View {brand.shortName} Buying Guide
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </>
  );
}
