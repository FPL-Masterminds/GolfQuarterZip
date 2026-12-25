import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Check,
  Minus,
  ShieldCheck,
  Thermometer,
  Shirt,
  FileText,
  Users,
  Compass,
} from "lucide-react";
import {
  getPublishedProductBySlug,
  getPublishedProducts,
  getPublishedProductsBySlugs,
} from "@/lib/catalog";
import { AFFILIATE_PARTNERS, buildMerchantUrl } from "@/config/affiliates";
import { hasVerifiedAmazonOffer } from "@/lib/market/verified-destinations";
import { buildProductSchema } from "@/lib/schema";
import { formatProductPrice, formatProductPriceReference } from "@/lib/price";
import { marketPath } from "@/lib/market/paths";
import { hreflangAlternates, marketCanonical } from "@/lib/market/seo";
import { getRequestMarket } from "@/lib/market/server";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { DisclosureBanner } from "@/components/DisclosureBanner";
import { ProductGarmentPlate } from "@/components/ProductGarmentPlate";
import { AffiliateButton } from "@/components/AffiliateButton";
import { ProductCard } from "@/components/ProductCard";
import { JsonLd } from "@/components/JsonLd";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = true;

export async function generateStaticParams() {
  const products = await getPublishedProducts();
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const market = await getRequestMarket();
  const product = await getPublishedProductBySlug(slug, market);
  if (!product) {
    return { title: "Product Not Found" };
  }

  const title = `${product.brandName} ${product.name}: Verified Specs & Fit`;
  const rawDesc = `Verified ${product.brandName} ${product.name} specs: ${product.fabricComposition}, ${product.sizeRun} sizing, ${product.weatherProtection}, and ${product.msrpLabel}.`;
  const description =
    rawDesc.length > 160 ? `${rawDesc.slice(0, 157).trimEnd()}...` : rawDesc;
  const canonicalPath = marketCanonical(`/products/${product.slug}/`, market);

  return {
    title,
    description,
    alternates: {
      canonical: canonicalPath,
      languages: hreflangAlternates(`/products/${product.slug}/`),
    },
    openGraph: {
      title,
      description,
      url: marketPath(`/products/${product.slug}/`, market),
      images: product.authorizedImageUrl
        ? [{ url: product.authorizedImageUrl, width: 1200, height: 630 }]
        : [{ url: "/images/social/og-default.jpg", width: 1200, height: 630 }],
    },
  };
}

export default async function ProductProfilePage({ params }: ProductPageProps) {
  const { slug } = await params;
  const market = await getRequestMarket();
  const product = await getPublishedProductBySlug(slug, market);
  if (!product) {
    notFound();
  }

  const directPartner =
    AFFILIATE_PARTNERS[product.affiliateLinks.direct.merchant];
  const directDestination = product.affiliateLinks.direct.url.trim();
  const directUrl = directDestination
    ? buildMerchantUrl(product.affiliateLinks.direct.merchant, directDestination)
    : "";
  const showAmazon = hasVerifiedAmazonOffer(
    product.affiliateLinks.amazon.asin,
    product.affiliateLinks.amazon.affiliateUrl,
  );
  const amazonUrl = showAmazon
    ? buildMerchantUrl("amazon", "", product.affiliateLinks.amazon)
    : null;
  const retailerPartner = product.affiliateLinks.retailer
    ? AFFILIATE_PARTNERS[product.affiliateLinks.retailer.merchant]
    : null;
  const retailerUrl = product.affiliateLinks.retailer
    ? buildMerchantUrl(
        product.affiliateLinks.retailer.merchant,
        product.affiliateLinks.retailer.url
      )
    : null;
  const hasPurchaseOption = Boolean(directUrl || amazonUrl || (retailerPartner && retailerUrl));

  const alternatives = await getPublishedProductsBySlugs(product.alternativeSlugs, market);
  const catalogueSize = (await getPublishedProducts(market)).length;

  return (
    <>
      <JsonLd data={buildProductSchema(product, market)} />

      {/* Product Masthead */}
      <section className="bg-white border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
          <Breadcrumbs
            items={[
              { name: "Home", href: marketPath("/", market) },
              { name: "All Models", href: marketPath("/products/", market) },
              ...(product.brandSlug
                ? [
                    {
                      name: product.brandName,
                      href: marketPath(`/brands/${product.brandSlug}/`, market),
                    },
                  ]
                : []),
              {
                name: product.name,
                href: marketPath(`/products/${product.slug}/`, market),
              },
            ]}
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Left: Interactive Technical Garment Spec Plate */}
            <div className="lg:col-span-5 space-y-4">
              <ProductGarmentPlate product={product} showImageCaption />

              {/* Compact Key Telemetry Row */}
              <div className="grid grid-cols-3 gap-2.5 text-center">
                <div className="bg-paper-50 border border-stone-200 p-3">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-slate-600">
                    Weight Class
                  </div>
                  <div className="text-xs font-semibold text-navy-950 mt-1">
                    {product.weightClass}
                  </div>
                </div>
                <div className="bg-paper-50 border border-stone-200 p-3">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-slate-600">
                    Warmth Index
                  </div>
                  <div className="text-xs font-semibold text-navy-950 mt-1">
                    {product.warmthRating} / 5
                  </div>
                </div>
                <div className="bg-paper-50 border border-stone-200 p-3">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-slate-600">
                    Target Temp
                  </div>
                  <div className="text-xs font-semibold text-navy-950 mt-1">
                    {product.temperatureRange.split(" (")[0]}
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Core Profile Identity & Multi-Merchant Commercial Links */}
            <div className="lg:col-span-7 space-y-5">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  {product.editorialDistinction && (
                    <span className="px-2.5 py-1 bg-navy-900 text-brass-100 font-mono text-[10px] uppercase tracking-[0.16em]">
                      {product.editorialDistinction}
                    </span>
                  )}
                  <span className="px-2.5 py-1 bg-paper-100 border border-stone-200 font-mono text-[10px] uppercase tracking-[0.14em] text-navy-900">
                    {product.gender === "women" ? "Women's" : "Men's"} ·{" "}
                    {product.priceTier}
                  </span>
                  {product.styleCode && (
                    <span className="font-mono text-[10px] uppercase tracking-wider text-slate-600">
                      Style #{product.styleCode}
                    </span>
                  )}
                </div>

                <div>
                  {product.brandSlug ? (
                    <Link
                      href={marketPath(`/brands/${product.brandSlug}/`, market)}
                      className="font-mono text-xs uppercase tracking-[0.16em] text-fairway-700 hover:text-navy-950 transition-colors"
                    >
                      {product.brandName}
                    </Link>
                  ) : (
                    <span className="font-mono text-xs uppercase tracking-[0.16em] text-fairway-700">
                      {product.brandName}
                    </span>
                  )}
                  <h1 className="font-serif text-3xl sm:text-4xl font-medium text-navy-950 tracking-tight leading-[1.14] mt-1">
                    {product.name}
                  </h1>
                </div>
              </div>

              <p className="text-base sm:text-lg text-charcoal-800/90 leading-relaxed">
                {product.shortSummary}
              </p>

              {/* Verified Reference MSRP & Availability Box */}
              <div className="bg-paper-50 border border-stone-200 p-5 space-y-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-stone-200/80">
                  <div className="flex flex-wrap items-baseline gap-2">
                    <span className="font-serif text-3xl font-semibold text-navy-950">
                      {formatProductPrice(product)}
                    </span>
                    <span className="font-mono text-xs uppercase tracking-wider text-slate-600">
                      {formatProductPriceReference(product, market)}
                    </span>
                  </div>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-slate-600">
                    Specs verified {product.lastVerifiedDate}
                  </span>
                </div>

                <div className="space-y-2.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {directUrl ? (
                    <AffiliateButton
                      href={directUrl}
                      label={directPartner.ctaLabel}
                      merchant={product.affiliateLinks.direct.merchant}
                      productId={product.id}
                      productName={product.name}
                      brand={product.brandName}
                      placement="product_profile_primary"
                      variant="primary"
                      fullWidth
                    />
                    ) : null}
                    {amazonUrl ? (
                    <AffiliateButton
                      href={amazonUrl}
                      label="Check Price on Amazon"
                      merchant="amazon"
                      productId={product.id}
                      productName={product.name}
                      brand={product.brandName}
                      placement="product_profile_amazon"
                      variant="secondary"
                      fullWidth
                    />
                    ) : null}
                    {!hasPurchaseOption ? (
                      <p className="sm:col-span-2 text-sm text-slate-700 leading-relaxed">
                        No verified purchase destination is available for this market.
                      </p>
                    ) : null}
                  </div>
                  {retailerPartner && retailerUrl && product.affiliateLinks.retailer && (
                    <AffiliateButton
                      href={retailerUrl}
                      label={retailerPartner.ctaLabel}
                      merchant={product.affiliateLinks.retailer.merchant}
                      productId={product.id}
                      productName={product.name}
                      brand={product.brandName}
                      placement="product_profile_retailer"
                      variant="subtle"
                      size="sm"
                      fullWidth
                    />
                  )}
                </div>

                <p className="text-[11px] text-slate-600 leading-relaxed">
                  {product.marketPrice?.kind === "amazon"
                    ? market === "UK"
                      ? "Displayed price is a verified UK Amazon selling price from our catalogue research. It is not a manufacturer RRP, and it can change."
                      : "Displayed price is a verified US Amazon selling price from our catalogue research. It is not a manufacturer MSRP, and it can change."
                    : product.marketPrice?.referenceOnly || product.marketPrice?.kind === "msrp"
                      ? "Displayed figure is manufacturer MSRP from our catalogue research—not a verified live US retail or Amazon price."
                      : product.marketPrice?.verified
                        ? market === "UK"
                          ? "Displayed price is a verified UK reference figure from our catalogue research."
                          : "Displayed price is a verified US reference figure from our catalogue research."
                        : market === "UK"
                          ? "We have not yet verified a UK reference price for this model."
                          : "We have not verified a live US retail price for this model."}{" "}
                  {hasPurchaseOption
                    ? "Click any merchant link to check real-time availability."
                    : "No verified purchase destination is available for this market."}
                </p>
              </div>

              {/* Quick Intended Customer Strip */}
              <div className="border-l-2 border-fairway-700 pl-4 py-1">
                <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-fairway-700">
                  Best Use Case &amp; Intended Golfer
                </div>
                <p className="text-sm text-navy-900 font-medium mt-0.5 leading-relaxed">
                  {product.bestFor}
                </p>
              </div>

              <DisclosureBanner compact />
            </div>
          </div>
        </div>
      </section>

      {/* Editorial Research Breakdown — Transparent Source Separation */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
        {/* Structured Specification Ledger */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-8">
            {/* 1. Independent Editorial Assessment */}
            <div className="bg-white border border-stone-200 p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-fairway-700">
                <Compass className="w-4 h-4" aria-hidden="true" />
                <span>Independent Editorial Assessment</span>
              </div>
              <h2 className="font-serif text-2xl font-medium text-navy-950">
                Why We Selected the {product.brandName} {product.name}
              </h2>
              <p className="text-base text-charcoal-800 leading-relaxed">
                {product.editorialAssessment}
              </p>

              {/* Pros & Cons Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-4 border-t border-stone-200">
                <div className="space-y-2.5">
                  <h3 className="font-mono text-[11px] uppercase tracking-[0.14em] text-fairway-700 font-semibold">
                    Key Strengths
                  </h3>
                  <ul className="space-y-2 text-sm text-charcoal-800">
                    {product.pros.map((pro, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <Check
                          className="w-4 h-4 text-fairway-700 shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{pro}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2.5">
                  <h3 className="font-mono text-[11px] uppercase tracking-[0.14em] text-brass-600 font-semibold">
                    Trade-Offs to Consider
                  </h3>
                  <ul className="space-y-2 text-sm text-slate-600">
                    {product.cons.map((con, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <Minus
                          className="w-4 h-4 text-brass-600 shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{con}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* 2. Verified Manufacturer Specifications */}
            <div className="bg-white border border-stone-200 p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-navy-900">
                <FileText className="w-4 h-4 text-fairway-700" aria-hidden="true" />
                <span>Source Layer 1 · Manufacturer Specifications</span>
              </div>
              <h2 className="font-serif text-2xl font-medium text-navy-950">
                Verified Construction &amp; Fabric Details
              </h2>
              <ul className="space-y-2.5 text-sm sm:text-base text-charcoal-800">
                {product.manufacturerSpecs.map((spec, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="text-fairway-700 font-bold mt-0.5">·</span>
                    <span>{spec}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* 3. Verified Public Buyer Observations */}
            <div className="bg-paper-100/80 border border-stone-200 p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-brass-600">
                <Users className="w-4 h-4" aria-hidden="true" />
                <span>Source Layer 2 · Public Buyer Observations</span>
              </div>
              <h2 className="font-serif text-2xl font-medium text-navy-950">
                What Verified Buyers Report on Fit &amp; Real-World Wear
              </h2>
              <p className="text-xs text-slate-600">
                Note: GolfQuarterZip.com has not conducted physical laboratory
                wear-testing on this garment. The observations below synthesize
                documented patterns from verified manufacturer reviews, US golf
                retailer feedback, and golfer communities.
              </p>
              <ul className="space-y-2.5 text-sm sm:text-base text-navy-900">
                {product.buyerObservations.map((obs, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="text-brass-600 font-bold mt-0.5">·</span>
                    <span>{obs}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right Sidebar: Complete Technical Specification Table */}
          <aside className="lg:col-span-5 space-y-6">
            <div className="bg-white border border-stone-200 overflow-hidden">
              <div className="px-6 py-4 bg-navy-950 text-white">
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-brass-100 block">
                  Technical Fact Sheet
                </span>
                <h2 className="font-serif text-xl font-medium mt-0.5">
                  Full Specifications
                </h2>
              </div>
              <dl className="divide-y divide-stone-200 text-sm">
                <div className="px-6 py-3.5 grid grid-cols-3 gap-2">
                  <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
                    <Shirt className="w-3.5 h-3.5" aria-hidden="true" />
                    Fabric
                  </dt>
                  <dd className="col-span-2 text-navy-900 font-medium">
                    {product.fabricComposition}
                  </dd>
                </div>
                <div className="px-6 py-3.5 grid grid-cols-3 gap-2">
                  <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-600">
                    Fit Profile
                  </dt>
                  <dd className="col-span-2 text-charcoal-800">
                    {product.fitProfile}
                  </dd>
                </div>
                <div className="px-6 py-3.5 grid grid-cols-3 gap-2">
                  <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-600">
                    Verified Sizes
                  </dt>
                  <dd className="col-span-2 text-navy-900 font-medium">
                    {product.sizeRun}
                  </dd>
                </div>
                <div className="px-6 py-3.5 grid grid-cols-3 gap-2">
                  <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
                    <Thermometer className="w-3.5 h-3.5" aria-hidden="true" />
                    Temp Band
                  </dt>
                  <dd className="col-span-2 text-charcoal-800">
                    {product.temperatureRange}
                  </dd>
                </div>
                <div className="px-6 py-3.5 grid grid-cols-3 gap-2">
                  <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                    Protection
                  </dt>
                  <dd className="col-span-2 text-navy-900 font-medium">
                    {product.weatherProtection}
                  </dd>
                </div>
                <div className="px-6 py-3.5 grid grid-cols-3 gap-2">
                  <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-600">
                    Care Guide
                  </dt>
                  <dd className="col-span-2 text-charcoal-800">
                    {product.careInstructions}
                  </dd>
                </div>
                <div className="px-6 py-3.5 grid grid-cols-3 gap-2">
                  <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-600">
                    Colorways
                  </dt>
                  <dd className="col-span-2">
                    <div className="flex flex-wrap gap-1.5">
                      {product.colorways.map((color) => (
                        <span
                          key={color.name}
                          className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-paper-50 border border-stone-200 text-xs text-charcoal-800"
                        >
                          <span
                            className="w-2.5 h-2.5 rounded-full border border-black/15"
                            style={{ backgroundColor: color.hex }}
                            aria-hidden="true"
                          />
                          {color.name}
                        </span>
                      ))}
                    </div>
                  </dd>
                </div>
              </dl>
            </div>

            {/* Methodology Trust Box */}
            <div className="bg-paper-50 border border-stone-200 p-5 space-y-2 text-xs text-slate-600 leading-relaxed">
              <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-navy-900 font-semibold">
                Editorial Integrity Standard
              </div>
              <p>
                We never fabricate star ratings, review counts, or invented wear-test
                anecdotes. Every specification above is verified directly against
                official manufacturer product pages and separated from our analytical
                assessment.{" "}
                <Link
                  href={marketPath("/about/", market)}
                  className="text-fairway-700 underline underline-offset-2"
                >
                  Read our research methodology
                </Link>
                .
              </p>
            </div>
          </aside>
        </section>

        {/* Related Alternatives */}
        {alternatives.length > 0 && (
          <section className="pt-8 border-t border-stone-200 space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-fairway-700">
                  Cross-Shop Alternatives
                </span>
                <h2 className="font-serif text-2xl sm:text-3xl font-medium text-navy-950 mt-1">
                  Comparable Quarter-Zips Worth Considering
                </h2>
              </div>
              <Link
                href={marketPath("/products/", market)}
                className="text-xs font-semibold uppercase tracking-wider text-navy-900 hover:text-fairway-700"
              >
                Compare All {catalogueSize} Models →
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {alternatives.map((alt) => (
                <ProductCard
                  key={alt.id}
                  product={alt}
                  market={market}
                  placement="product_alternatives"
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
}
