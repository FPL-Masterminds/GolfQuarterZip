import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";
import { getAllGuides } from "@/lib/guides";
import { SITE_CONFIG } from "@/config/site";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { getRequestMarket } from "@/lib/market/server";
import { marketPath } from "@/lib/market/paths";
import { hreflangAlternates, marketCanonical } from "@/lib/market/seo";
import { localizeMarketCopy } from "@/lib/market/editorial";

export async function generateMetadata(): Promise<Metadata> {
  const market = await getRequestMarket();
  return {
    title: "Golf Quarter-Zip Buying Guides, Brand Comparisons & Fit Advice",
    description:
      "Read specialist golf layering guides: Peter Millar vs. FootJoy, Nike vs. adidas, waterproof vs. DWR fabrics, cold-weather layering systems, fit advice, and garment care.",
    alternates: {
      canonical: marketCanonical("/guides/", market),
      languages: hreflangAlternates("/guides/"),
    },
    openGraph: {
      title: "Specialist Golf Quarter-Zip Buying Guides | GolfQuarterZip.com",
      description:
        "In-depth editorial guides covering head-to-head brand comparisons, fabric science, fit & tall sizing, club etiquette, and garment care.",
      url: marketPath("/guides/", market),
      images: [{ url: "/images/social/og-default.jpg", width: 1200, height: 630 }],
    },
  };
}

export default async function GuidesIndexPage() {
  const market = await getRequestMarket();
  const guides = getAllGuides();
  const categories = Array.from(new Set(guides.map((g) => g.category)));

  return (
    <>
      <section className="bg-white border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <Breadcrumbs
            items={[
              { name: "Home", href: marketPath("/", market) },
              { name: "Editorial Guides", href: marketPath("/guides/", market) },
            ]}
          />
          <div className="max-w-3xl space-y-4">
            <div className="font-mono text-xs uppercase tracking-[0.16em] text-fairway-700">
              Editorial Desk · {guides.length} Specialist Guides
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-medium text-navy-950 tracking-tight leading-[1.12]">
              Golf Layering Guides, Comparisons &amp; Fabric Notes
            </h1>
            <p className="text-base sm:text-lg text-charcoal-800/90 leading-relaxed">
              Practical, filler-free answers on golf quarter-zip sizing, brand
              matchups, waterproof ratings, merino versus synthetic fabrics, and
              how to keep technical DWR knits performing season after season.
            </p>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
        {/* Core Commercial Hubs Quick Strip */}
        <section className="bg-paper-100 border border-stone-200 p-6">
          <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-brass-600 mb-3">
            Looking for Ranked Product Picks?
          </div>
          <div className="flex flex-wrap gap-2.5">
            {SITE_CONFIG.categoryNav.map((item) => (
              <Link
                key={item.href}
                href={marketPath(item.href, market)}
                className="px-3.5 py-2 bg-white border border-stone-200 text-xs sm:text-sm font-medium text-navy-900 hover:border-fairway-700 hover:text-fairway-700 transition-colors"
              >
                {market === "UK"
                  ? item.label.replace("Under $80 (Budget)", "Budget").replace("Premium ($125+)", "Premium")
                  : item.label}{" "}
                →
              </Link>
            ))}
          </div>
        </section>

        {/* Guides Organized by Editorial Desk Category */}
        {categories.map((category) => {
          const catGuides = guides.filter((g) => g.category === category);
          return (
            <section key={category} className="space-y-6">
              <div className="border-b border-stone-200 pb-3 flex items-baseline justify-between">
                <h2 className="font-serif text-2xl sm:text-3xl font-medium text-navy-950">
                  {category}
                </h2>
                <span className="font-mono text-[11px] uppercase tracking-wider text-slate-600">
                  {catGuides.length} {catGuides.length === 1 ? "Article" : "Articles"}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {catGuides.map((guide) => (
                  <article
                    key={guide.slug}
                    className="group bg-white border border-stone-200 flex flex-col justify-between overflow-hidden hover:border-navy-900/40 transition-colors"
                  >
                    <div>
                      <Link
                        href={marketPath(`/guides/${guide.slug}/`, market)}
                        className="block relative aspect-[3/2] bg-paper-100 overflow-hidden border-b border-stone-200"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={guide.featuredImage}
                          alt={guide.featuredImageAlt}
                          loading="lazy"
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                        />
                      </Link>
                      <div className="p-5 space-y-2.5">
                        <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-fairway-700">
                          <span>{guide.category}</span>
                          <span className="inline-flex items-center gap-1 text-slate-600">
                            <Clock className="w-3 h-3" aria-hidden="true" />
                            {guide.readingTimeMinutes} min
                          </span>
                        </div>
                        <h3 className="font-serif text-xl font-medium text-navy-950 group-hover:text-fairway-700 leading-snug">
                          <Link href={marketPath(`/guides/${guide.slug}/`, market)}>
                            {localizeMarketCopy(guide.title, market)}
                          </Link>
                        </h3>
                        <p className="text-sm text-charcoal-800/85 line-clamp-3 leading-relaxed">
                          {localizeMarketCopy(guide.excerpt, market)}
                        </p>
                      </div>
                    </div>

                    <div className="px-5 pb-5 pt-2 flex items-center justify-between text-xs">
                      <span className="font-mono text-[10px] text-slate-600">
                        Updated {guide.updatedAt}
                      </span>
                      <Link
                        href={marketPath(`/guides/${guide.slug}/`, market)}
                        className="inline-flex items-center gap-1 font-semibold text-navy-900 group-hover:text-fairway-700"
                      >
                        Read Article
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          );
        })}

        {/* Pinterest Visual Layering Distribution Feature */}
        <section className="bg-navy-950 text-white p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-brass-100">
              Visual Layering Reference · Save for Your Next Tee Time
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-medium leading-tight">
              The 3-Layer Golf Kit Blueprint (40°F to 70°F)
            </h2>
            <p className="text-sm sm:text-base text-paper-100/80 leading-relaxed max-w-xl">
              Not sure what to wear for a 48°F morning shotgun that finishes at
              64°F? Our visual flat-lay reference breaks down exact base layers,
              quarter-zip weights, and packable vests by 10-degree temperature band.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                href={marketPath("/guides/three-layer-golf-layering-system-by-temperature/", market)}
                className="px-5 py-2.5 bg-fairway-700 hover:bg-fairway-800 text-white text-xs sm:text-sm font-semibold transition-colors inline-flex items-center gap-1.5"
              >
                Open Temperature Layering Guide
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link
                href={marketPath("/golf-quarter-zips-for-winter/", market)}
                className="px-5 py-2.5 border border-white/25 hover:border-white text-white text-xs sm:text-sm font-medium transition-colors"
              >
                Winter Quarter-Zips
              </Link>
            </div>
          </div>
          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <div className="w-60 sm:w-64 aspect-[2/3] overflow-hidden border border-white/15 bg-navy-900">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/editorial/pinterest-layering-kit.webp"
                alt="Vertical studio flat-lay of a three-layer golf outfit with an unbranded navy quarter-zip, ivory polo, and stone vest"
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
