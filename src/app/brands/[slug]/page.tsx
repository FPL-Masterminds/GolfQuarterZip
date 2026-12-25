import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Check } from "lucide-react";
import { BRANDS, getBrandBySlug } from "@/data/brands";
import { getPublishedProductsByBrand } from "@/lib/catalog";
import { getRequestMarket } from "@/lib/market/server";
import { marketPath } from "@/lib/market/paths";
import { hreflangAlternates, marketCanonical } from "@/lib/market/seo";
import { getGuidesBySlugs } from "@/lib/guides";
import { AFFILIATE_PARTNERS, buildMerchantUrl } from "@/config/affiliates";
import { resolveBrandDestination } from "@/lib/market/destinations";
import { SITE_CONFIG } from "@/config/site";
import { localizeMarketCopy } from "@/lib/market/editorial";
import { buildArticleSchema } from "@/lib/schema";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { DisclosureBanner } from "@/components/DisclosureBanner";
import { ComparisonMatrix } from "@/components/ComparisonMatrix";
import { ProductCard } from "@/components/ProductCard";
import { AffiliateButton } from "@/components/AffiliateButton";
import { JsonLd } from "@/components/JsonLd";

interface BrandPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return BRANDS.map((brand) => ({ slug: brand.slug }));
}

export async function generateMetadata({
  params,
}: BrandPageProps): Promise<Metadata> {
  const { slug } = await params;
  const market = await getRequestMarket();
  const brand = getBrandBySlug(slug);
  if (!brand) {
    return { title: "Brand Not Found" };
  }

  return {
    title: brand.metaTitle,
    description: brand.metaDescription,
    alternates: {
      canonical: marketCanonical(`/brands/${brand.slug}/`, market),
      languages: hreflangAlternates(`/brands/${brand.slug}/`),
    },
    openGraph: {
      title: brand.metaTitle,
      description: brand.metaDescription,
      url: marketPath(`/brands/${brand.slug}/`, market),
      images: [{ url: "/images/social/og-default.jpg", width: 1200, height: 630 }],
    },
  };
}

export default async function BrandDetailPage({ params }: BrandPageProps) {
  const { slug } = await params;
  const brand = getBrandBySlug(slug);
  if (!brand) {
    notFound();
  }

  const market = await getRequestMarket();
  const brandProducts = await getPublishedProductsByBrand(brand.slug, market);
  const relatedGuides = getGuidesBySlugs(brand.relatedGuideSlugs);
  const partner = AFFILIATE_PARTNERS[brand.affiliateMerchant];
  const officialDestination = resolveBrandDestination({
    market,
    brandSlug: brand.slug,
    seedUrl: brand.officialQuarterZipUrl,
  });
  const officialUrl = officialDestination
    ? buildMerchantUrl(brand.affiliateMerchant, officialDestination)
    : "";
  const otherBrands = BRANDS.filter((b) => b.slug !== brand.slug).slice(0, 6);

  return (
    <>
      <JsonLd
        data={buildArticleSchema({
          title: `${brand.name} Golf Quarter-Zips`,
          description: brand.metaDescription,
          url: marketPath(`/brands/${brand.slug}/`, market),
          image: "/images/social/og-default.jpg",
          publishedAt: SITE_CONFIG.lastCatalogVerification,
          updatedAt: SITE_CONFIG.lastCatalogVerification,
        })}
      />

      {/* Brand Editorial Header */}
      <section className="bg-white border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <Breadcrumbs
            items={[
              { name: "Home", href: marketPath("/", market) },
              { name: "Brands", href: marketPath("/brands/", market) },
              { name: brand.name, href: marketPath(`/brands/${brand.slug}/`, market) },
            ]}
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            <div className="lg:col-span-8 space-y-4">
              <div className="font-mono text-xs uppercase tracking-[0.16em] text-fairway-700">
                Brand Dossier · {brand.priceTier} · {market === "UK" ? `US MSRP ${brand.typicalMsrpRange}` : brand.typicalMsrpRange}
              </div>
              <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-medium text-navy-950 tracking-tight leading-[1.12]">
                {brand.name} Golf Quarter-Zips
              </h1>
              <p className="font-mono text-[11px] uppercase tracking-wider text-slate-600">
                {brand.origin}
              </p>
              <div className="space-y-3 text-base text-charcoal-800/90 leading-relaxed max-w-3xl pt-1">
                {brand.overview.map((paragraph, idx) => (
                  <p key={idx}>
                    {localizeMarketCopy(paragraph, market)}
                  </p>
                ))}
              </div>
              <div className="pt-2">
                <DisclosureBanner compact />
              </div>
            </div>

            {/* Technical Brand Snapshot Card */}
            <aside className="lg:col-span-4 bg-paper-50 border border-stone-200 p-6 space-y-4">
              <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-brass-600">
                Verified Brand Snapshot
              </div>
              <dl className="space-y-3 text-sm">
                <div className="pb-3 border-b border-stone-200/80">
                  <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-600">
                    Typical US MSRP Range
                  </dt>
                  <dd className="font-serif text-lg font-semibold text-navy-950 mt-0.5">
                    {brand.typicalMsrpRange}
                  </dd>
                </div>
                <div className="pb-3 border-b border-stone-200/80">
                  <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-600">
                    Fit Tendency
                  </dt>
                  <dd className="text-xs text-charcoal-800 mt-1 leading-relaxed">
                    {brand.fitTendency}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-600">
                    Signature Fabrics
                  </dt>
                  <dd className="mt-1.5 space-y-1 text-xs text-navy-900">
                    {brand.signatureFabrics.map((fabric) => (
                      <div key={fabric} className="flex items-start gap-1.5">
                        <span className="text-fairway-700 font-bold">·</span>
                        <span>{fabric}</span>
                      </div>
                    ))}
                  </dd>
                </div>
              </dl>

              <div className="pt-2">
                {officialUrl ? (
                  <>
                <AffiliateButton
                  href={officialUrl}
                  label={partner.ctaLabel}
                  merchant={brand.affiliateMerchant}
                  productId={`brand_${brand.slug}`}
                  productName={`${brand.name} Quarter-Zip Collection`}
                  brand={brand.name}
                  placement={`brand_hub_${brand.slug}`}
                  variant="primary"
                  fullWidth
                />
                <p className="text-[11px] text-slate-600 mt-2 text-center">
                  Opens official {brand.shortName} quarter-zip catalog
                </p>
                  </>
                ) : null}
              </div>
            </aside>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-14">
        {/* Side-by-Side Comparison when brand has 2+ models */}
        {brandProducts.length >= 2 && (
          <ComparisonMatrix
            products={brandProducts}
            market={market}
            title={`Compare Verified ${brand.shortName} Quarter-Zips`}
            subtitle={`Side-by-side manufacturer fabrics, warmth ratings, fit blocks, and market prices across ${brand.name}'s current lineup.`}
            placement={`brand_${brand.slug}_matrix`}
          />
        )}

        {/* Product Cards Grid */}
        <section className="space-y-6">
          <div className="border-b border-stone-200 pb-4">
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-fairway-700">
              Verified Models ({brandProducts.length})
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-medium text-navy-950 mt-1">
              {brand.name} Quarter-Zip Profiles
            </h2>
          </div>

          <div
            className={`grid grid-cols-1 md:grid-cols-2 ${
              brandProducts.length >= 3 ? "lg:grid-cols-3" : ""
            } gap-6`}
          >
            {brandProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                market={market}
                placement={`brand_${brand.slug}_card`}
              />
            ))}
          </div>
        </section>

        {/* Brand-Specific Buying Advice */}
        <section className="bg-paper-100 border border-stone-200 p-6 sm:p-9 space-y-5">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-brass-600">
              Editorial Sizing &amp; Buying Notes
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-medium text-navy-950 mt-1">
              What to Know Before Buying {brand.name}
            </h2>
          </div>
          <ul className="space-y-3">
            {brand.buyingAdvice.map((tip, idx) => (
              <li
                key={idx}
                className="flex items-start gap-3 text-sm sm:text-base text-navy-900 leading-relaxed"
              >
                <Check
                  className="w-4 h-4 text-fairway-700 shrink-0 mt-1"
                  aria-hidden="true"
                />
                <span>{localizeMarketCopy(tip, market)}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Related Brand Comparisons & Guides */}
        {relatedGuides.length > 0 && (
          <section className="space-y-5">
            <div className="flex items-end justify-between gap-4 border-b border-stone-200 pb-3">
              <div>
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-fairway-700">
                  Deep-Dive Analysis
                </span>
                <h2 className="font-serif text-2xl font-medium text-navy-950 mt-1">
                  Guides Featuring {brand.shortName}
                </h2>
              </div>
              <Link
                href={marketPath("/guides/", market)}
                className="text-xs font-semibold uppercase tracking-wider text-navy-900 hover:text-fairway-700 inline-flex items-center gap-1"
              >
                All Guides
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {relatedGuides.map((guide) => (
                <Link
                  key={guide.slug}
                  href={marketPath(`/guides/${guide.slug}/`, market)}
                  className="group bg-white border border-stone-200 p-5 flex flex-col justify-between hover:border-navy-900/40 transition-colors"
                >
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-fairway-700">
                      {guide.category}
                    </span>
                    <h3 className="font-serif text-lg font-medium text-navy-950 group-hover:text-fairway-700 leading-snug mt-1.5">
                      {localizeMarketCopy(guide.title, market)}
                    </h3>
                    <p className="text-xs text-slate-600 mt-2 line-clamp-3 leading-relaxed">
                      {localizeMarketCopy(guide.excerpt, market)}
                    </p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-navy-900 group-hover:text-fairway-700">
                    Read Guide
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Cross-Link to Other Brands */}
        <section className="pt-8 border-t border-stone-200 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl font-medium text-navy-950">
              Compare Other Golf Apparel Brands
            </h2>
            <Link
              href={marketPath("/brands/", market)}
              className="text-xs font-semibold uppercase tracking-wider text-fairway-700 hover:text-navy-950"
            >
              View All 10 Brands
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {otherBrands.map((b) => (
              <Link
                key={b.slug}
                href={marketPath(`/brands/${b.slug}/`, market)}
                className="bg-white border border-stone-200 px-4 py-3 text-center hover:border-navy-900/40 transition-colors"
              >
                <div className="font-serif text-sm font-semibold text-navy-950">
                  {b.shortName}
                </div>
                <div className="font-mono text-[10px] text-slate-600 mt-0.5">
                  {market === "UK" ? `US MSRP ${b.typicalMsrpRange}` : b.typicalMsrpRange}
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
