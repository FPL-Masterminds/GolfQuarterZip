import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import type { CommercialPageConfig } from "@/data/commercial-pages";
import { getPublishedProductsBySlugs } from "@/lib/catalog";
import type { PublicMarket } from "@/lib/market/types";
import { marketPath } from "@/lib/market/paths";
import { getGuidesBySlugs } from "@/lib/guides";
import { localizeMarketCopy } from "@/lib/market/editorial";
import { buildArticleSchema, buildFaqSchema } from "@/lib/schema";
import { Breadcrumbs } from "./Breadcrumbs";
import { DisclosureBanner } from "./DisclosureBanner";
import { ComparisonMatrix } from "./ComparisonMatrix";
import { ProductCard } from "./ProductCard";
import { JsonLd } from "./JsonLd";

export async function CommercialPageTemplate({
  config,
  market = "UK",
}: {
  config: CommercialPageConfig;
  market?: PublicMarket;
}) {
  const products = await getPublishedProductsBySlugs(
    config.picks.map((p) => p.productSlug),
    market,
  );
  const awardMap = new Map(
    config.picks.map((p) => [p.productSlug, { award: p.awardLabel, verdict: p.verdict }])
  );
  const relatedGuides = getGuidesBySlugs(config.relatedGuideSlugs);

  return (
    <>
      <JsonLd
        data={buildArticleSchema({
          title: config.h1,
          description: config.metaDescription,
          url: marketPath(`/${config.slug}/`, market),
          image: config.heroImage,
          publishedAt: config.updatedAt,
          updatedAt: config.updatedAt,
        })}
      />
      <JsonLd data={buildFaqSchema(config.faqs)} />

      {/* Editorial Opening Masthead */}
      <section className="border-b border-stone-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <Breadcrumbs
            items={[
              { name: "Home", href: marketPath("/", market) },
              { name: config.navLabel, href: marketPath(`/${config.slug}/`, market) },
            ]}
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="font-mono text-xs uppercase tracking-[0.16em] text-fairway-700">
                {config.eyebrow} · Updated {config.updatedAt}
              </div>
              <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-medium text-navy-950 tracking-tight leading-[1.12]">
                {config.h1}
              </h1>
              <p className="text-base sm:text-lg text-charcoal-800/90 leading-relaxed max-w-2xl">
                {config.intro}
              </p>
              <div className="pt-2">
                <DisclosureBanner compact />
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative aspect-[3/2] overflow-hidden border border-stone-200 bg-paper-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={config.heroImage}
                  alt={config.heroImageAlt}
                  className="w-full h-full object-cover"
                />
              </div>
              <p className="mt-2 font-mono text-[10px] uppercase tracking-wider text-slate-600">
                Editorial layering reference · Independent spec comparison
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-14">
        {/* Fast Editorial Verdict Box */}
        <section className="bg-paper-100 border border-stone-200 p-6 sm:p-8">
          <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-brass-600 mb-3">
            Quick Editorial Summary
          </div>
          <ul className="space-y-2.5">
            {config.quickVerdictBullets.map((bullet, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 text-sm sm:text-base text-navy-900 leading-relaxed"
              >
                <Check
                  className="w-4 h-4 text-fairway-700 shrink-0 mt-1"
                  aria-hidden="true"
                />
                <span>{bullet}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Side-by-Side Comparison Matrix right near the top */}
        <ComparisonMatrix
          market={market}
          products={products}
          title={`${config.navLabel}: Side-by-Side Comparison`}
          subtitle="Verified fiber blends, fit cuts, warmth ratings, and market prices."
          placement={`commercial_${config.slug}_table`}
        />

        {/* Curated Ranked Recommendations */}
        <section className="space-y-6">
          <div className="border-b border-stone-200 pb-4">
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-fairway-700">
              In-Depth Selections
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-medium text-navy-950 mt-1">
              Our Curated {config.navLabel}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((product) => {
              const info = awardMap.get(product.slug);
              return (
                <ProductCard
                  key={product.id}
                  product={product}
                  market={market}
                  awardOverride={info?.award}
                  placement={`commercial_${config.slug}_card`}
                />
              );
            })}
          </div>
        </section>

        {/* Practical Buying Criteria */}
        <section className="bg-white border border-stone-200 p-6 sm:p-10 space-y-6">
          <div className="max-w-3xl">
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-fairway-700">
              Buyer&apos;s Criteria
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-medium text-navy-950 mt-1">
              {config.buyingCriteriaTitle}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            {config.buyingCriteria.map((item) => (
              <div
                key={item.heading}
                className="p-5 bg-paper-50 border border-stone-200/80 space-y-2"
              >
                <h3 className="font-serif text-xl font-medium text-navy-950">
                  {item.heading}
                </h3>
                <p className="text-sm text-charcoal-800/90 leading-relaxed">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Frequently Asked Questions */}
        {config.faqs.length > 0 && (
          <section className="space-y-5">
            <h2 className="font-serif text-2xl sm:text-3xl font-medium text-navy-950">
              Frequently Asked Questions
            </h2>
            <div className="divide-y divide-stone-200 border border-stone-200 bg-white">
              {config.faqs.map((faq) => (
                <div key={faq.question} className="p-5 sm:p-6 space-y-2">
                  <h3 className="font-serif text-lg font-semibold text-navy-950">
                    {faq.question}
                  </h3>
                  <p className="text-sm sm:text-base text-charcoal-800/90 leading-relaxed">
                    {faq.answer}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Related Specialist Guides (Internal Linking Cluster) */}
        {relatedGuides.length > 0 && (
          <section className="space-y-5 pt-4 border-t border-stone-200">
            <div className="flex items-end justify-between gap-4">
              <div>
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-fairway-700">
                  Continue Reading
                </span>
                <h2 className="font-serif text-2xl font-medium text-navy-950 mt-1">
                  Related Fit, Fabric &amp; Brand Guides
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
      </div>
    </>
  );
}
