import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Check, Clock, Calendar } from "lucide-react";
import {
  getAllGuides,
  getGuideBySlug,
  getGuidesBySlugs,
} from "@/lib/guides";
import { getPublishedProductsBySlugs } from "@/lib/catalog";
import { COMMERCIAL_PAGES } from "@/data/commercial-pages";
import { getRequestMarket } from "@/lib/market/server";
import { marketPath } from "@/lib/market/paths";
import { hreflangAlternates, marketCanonical } from "@/lib/market/seo";
import { localizeMarketCopy } from "@/lib/market/editorial";
import { buildArticleSchema, buildFaqSchema } from "@/lib/schema";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { DisclosureBanner } from "@/components/DisclosureBanner";
import { MarkdownRenderer } from "@/components/MarkdownRenderer";
import { ComparisonMatrix } from "@/components/ComparisonMatrix";
import { ProductCard } from "@/components/ProductCard";
import { JsonLd } from "@/components/JsonLd";

interface GuidePageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return getAllGuides().map((guide) => ({ slug: guide.slug }));
}

export async function generateMetadata({
  params,
}: GuidePageProps): Promise<Metadata> {
  const { slug } = await params;
  const market = await getRequestMarket();
  const guide = getGuideBySlug(slug);
  if (!guide) {
    return { title: "Guide Not Found" };
  }

  return {
    title: localizeMarketCopy(guide.metaTitle, market),
    description: localizeMarketCopy(guide.metaDescription, market),
    alternates: {
      canonical: marketCanonical(`/guides/${guide.slug}/`, market),
      languages: hreflangAlternates(`/guides/${guide.slug}/`),
    },
    openGraph: {
      title: localizeMarketCopy(guide.metaTitle, market),
      description: localizeMarketCopy(guide.metaDescription, market),
      type: "article",
      publishedTime: guide.publishedAt,
      modifiedTime: guide.updatedAt,
      url: marketPath(`/guides/${guide.slug}/`, market),
      images: [
        {
          url: "/images/social/og-default.jpg",
          width: 1200,
          height: 630,
          alt: guide.featuredImageAlt,
        },
      ],
    },
  };
}

export default async function GuideArticlePage({ params }: GuidePageProps) {
  const { slug } = await params;
  const market = await getRequestMarket();
  const guide = getGuideBySlug(slug);
  if (!guide) {
    notFound();
  }

  const L = (text: string) => localizeMarketCopy(text, market);
  const localizedGuide = {
    ...guide,
    title: L(guide.title),
    excerpt: L(guide.excerpt),
    metaDescription: L(guide.metaDescription),
    content: L(guide.content),
    keyTakeaways: guide.keyTakeaways.map(L),
    faqs: guide.faqs.map((faq) => ({
      question: L(faq.question),
      answer: L(faq.answer),
    })),
  };

  const featuredProducts = await getPublishedProductsBySlugs(guide.featuredProducts, market);
  const relatedGuides = getGuidesBySlugs(guide.relatedGuides);
  const relatedCommercial = guide.relatedCommercialPages
    .map((key) => COMMERCIAL_PAGES[key])
    .filter(Boolean);

  // Extract H2 headings for lightweight jump-link Table of Contents
  const tocHeadings = localizedGuide.content
    .split("\n")
    .filter((line) => line.trim().startsWith("## "))
    .map((line) => {
      const label = line.trim().replace(/^##\s+/, "");
      const id = label
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
      return { id, label };
    });

  return (
    <>
      <JsonLd
        data={buildArticleSchema({
          title: localizedGuide.title,
          description: localizedGuide.metaDescription,
          url: marketPath(`/guides/${guide.slug}/`, market),
          image: guide.featuredImage,
          publishedAt: guide.publishedAt,
          updatedAt: guide.updatedAt,
        })}
      />
      <JsonLd data={buildFaqSchema(localizedGuide.faqs)} />

      {/* Editorial Article Header */}
      <article>
        <header className="bg-white border-b border-stone-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
            <Breadcrumbs
              items={[
                { name: "Home", href: marketPath("/", market) },
                { name: "Guides", href: marketPath("/guides/", market) },
                { name: localizedGuide.title, href: marketPath(`/guides/${guide.slug}/`, market) },
              ]}
            />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="lg:col-span-7 space-y-4">
                <div className="flex flex-wrap items-center gap-3 font-mono text-xs uppercase tracking-[0.14em] text-fairway-700">
                  <span>{guide.category}</span>
                  <span className="text-stone-300">·</span>
                  <span className="inline-flex items-center gap-1 text-slate-600">
                    <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                    {guide.readingTimeMinutes} min read
                  </span>
                  <span className="text-stone-300">·</span>
                  <span className="inline-flex items-center gap-1 text-slate-600">
                    <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                    Updated {guide.updatedAt}
                  </span>
                </div>

                <h1 className="font-serif text-3xl sm:text-4xl lg:text-[2.75rem] font-medium text-navy-950 tracking-tight leading-[1.12]">
                  {localizedGuide.title}
                </h1>

                <p className="text-base sm:text-lg text-charcoal-800/90 leading-relaxed max-w-2xl">
                  {localizedGuide.excerpt}
                </p>

                <div className="text-xs text-slate-600 font-mono uppercase tracking-wider pt-1">
                  By GolfQuarterZip.com Editorial Desk · Verified Manufacturer Specs
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="relative aspect-[3/2] overflow-hidden border border-stone-200 bg-paper-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={guide.featuredImage}
                    alt={guide.featuredImageAlt}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Main Editorial Body + Sticky TOC Sidebar */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Primary Content Column */}
            <div className="lg:col-span-8 space-y-8 min-w-0">
              {/* Quick Answer / Key Takeaways near top */}
              {localizedGuide.keyTakeaways.length > 0 && (
                <section
                  aria-label="Key takeaways"
                  className="bg-paper-100 border border-stone-200 p-6 sm:p-7 space-y-3"
                >
                  <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-brass-600">
                    Key Takeaways
                  </div>
                  <ul className="space-y-2.5">
                    {localizedGuide.keyTakeaways.map((point, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-sm sm:text-base text-navy-900 leading-relaxed"
                      >
                        <Check
                          className="w-4 h-4 text-fairway-700 shrink-0 mt-1"
                          aria-hidden="true"
                        />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              <DisclosureBanner compact />

              {/* MDX Body */}
              <MarkdownRenderer content={localizedGuide.content} market={market} />
            </div>

            {/* Right Editorial Rail */}
            <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-28">
              {tocHeadings.length > 0 && (
                <nav
                  aria-label="Article contents"
                  className="bg-white border border-stone-200 p-5 space-y-3"
                >
                  <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-600">
                    In This Guide
                  </div>
                  <ol className="space-y-2 text-xs sm:text-sm">
                    {tocHeadings.map((item, idx) => (
                      <li key={item.id}>
                        <a
                          href={`#${item.id}`}
                          className="text-navy-900 hover:text-fairway-700 transition-colors flex items-baseline gap-2"
                        >
                          <span className="font-mono text-[10px] text-slate-600">
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                          <span>{item.label}</span>
                        </a>
                      </li>
                    ))}
                  </ol>
                </nav>
              )}

              {relatedCommercial.length > 0 && (
                <div className="bg-paper-50 border border-stone-200 p-5 space-y-3">
                  <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-fairway-700">
                    Related Buying Guides
                  </div>
                  <div className="space-y-2.5">
                    {relatedCommercial.map((hub) => (
                      <Link
                        key={hub.slug}
                        href={marketPath(`/${hub.slug}/`, market)}
                        className="block p-3 bg-white border border-stone-200 hover:border-navy-900/40 transition-colors"
                      >
                        <div className="font-serif text-base font-medium text-navy-950">
                          {L(hub.navLabel)}
                        </div>
                        <div className="text-xs text-slate-600 mt-0.5 line-clamp-2">
                          {L(hub.metaDescription)}
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </aside>
          </div>

          {/* Featured Products Referenced in Article */}
          {featuredProducts.length > 0 && (
            <section className="pt-10 border-t border-stone-200 space-y-8">
              {featuredProducts.length >= 2 && (
                <ComparisonMatrix
                  products={featuredProducts}
                  market={market}
                  title="Featured Quarter-Zips Compared"
                  subtitle="Side-by-side specifications for every model evaluated in this guide."
                  placement={`guide_${guide.slug}_matrix`}
                />
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {featuredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    market={market}
                    placement={`guide_${guide.slug}_card`}
                  />
                ))}
              </div>
            </section>
          )}

          {/* Article FAQs */}
          {localizedGuide.faqs.length > 0 && (
            <section className="space-y-5 max-w-4xl">
              <h2 className="font-serif text-2xl sm:text-3xl font-medium text-navy-950">
                Frequently Asked Questions
              </h2>
              <div className="divide-y divide-stone-200 border border-stone-200 bg-white">
                {localizedGuide.faqs.map((faq) => (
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

          {/* Related Specialist Guides */}
          {relatedGuides.length > 0 && (
            <section className="pt-8 border-t border-stone-200 space-y-5">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-fairway-700">
                    Continue Reading
                  </span>
                  <h2 className="font-serif text-2xl font-medium text-navy-950 mt-1">
                    Related Specialist Guides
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
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {relatedGuides.map((rel) => (
                  <Link
                    key={rel.slug}
                    href={marketPath(`/guides/${rel.slug}/`, market)}
                    className="group bg-white border border-stone-200 p-5 flex flex-col justify-between hover:border-navy-900/40 transition-colors"
                  >
                    <div>
                      <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-fairway-700">
                        {rel.category}
                      </span>
                      <h3 className="font-serif text-lg font-medium text-navy-950 group-hover:text-fairway-700 leading-snug mt-1.5">
                        {L(rel.title)}
                      </h3>
                      <p className="text-xs text-slate-600 mt-2 line-clamp-3 leading-relaxed">
                        {L(rel.excerpt)}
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
      </article>
    </>
  );
}
