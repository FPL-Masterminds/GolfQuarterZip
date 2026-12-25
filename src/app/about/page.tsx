import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, FileCheck, Shield, Scale, Globe } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { getPublishedProducts } from "@/lib/catalog";
import { BRANDS } from "@/data/brands";
import { Breadcrumbs } from "@/components/Breadcrumbs";

export const metadata: Metadata = {
  title: "About GolfQuarterZip.com & Our Editorial Methodology",
  description:
    "How GolfQuarterZip.com researches, verifies, and compares golf quarter-zips—strictly separating manufacturer specs, public buyer feedback, and editorial analysis.",
  alternates: { canonical: "/about/" },
  openGraph: {
    title: "About GolfQuarterZip.com & Editorial Methodology",
    description:
      "Independent specialist golf apparel publication built on verifiable manufacturer specifications and transparent methodology.",
    url: "/about/",
    images: [{ url: "/images/social/og-default.jpg", width: 1200, height: 630 }],
  },
};

export default async function AboutPage() {
  const PRODUCTS = await getPublishedProducts();
  return (
    <>
      <section className="bg-white border-b border-stone-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <Breadcrumbs
            items={[
              { name: "Home", href: "/" },
              { name: "About & Methodology", href: "/about/" },
            ]}
          />
          <div className="space-y-4">
            <div className="font-mono text-xs uppercase tracking-[0.16em] text-fairway-700">
              Editorial Standards &amp; Independence
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-medium text-navy-950 tracking-tight leading-[1.12]">
              Why We Built a Specialist Publication Around One Garment
            </h1>
            <p className="text-base sm:text-lg text-charcoal-800/90 leading-relaxed">
              GolfQuarterZip.com exists because most golf apparel roundups fail the
              golfer actually trying to buy a pullover. Generic lists recycle
              marketing blurbs without listing fiber percentages, omit women&apos;s
              and Tall sizing altogether, and blur the line between light water
              repellency and true seam-sealed waterproofing.
            </p>
          </div>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
        {/* Core Honesty Commitment */}
        <section className="bg-paper-100 border border-stone-200 p-6 sm:p-8 space-y-3">
          <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-brass-600">
            Plain-Language Transparency Statement
          </div>
          <h2 className="font-serif text-2xl font-medium text-navy-950">
            What We Do—and What We Never Claim
          </h2>
          <p className="text-sm sm:text-base text-navy-900 leading-relaxed">
            GolfQuarterZip.com is an independent editorial research publication, not
            a laboratory wear-testing facility.{" "}
            <strong>
              We do not claim to have personally worn or mechanically tested every
              garment in our catalog.
            </strong>{" "}
            We never invent staff biographies, fake reviewer ratings, fabricated
            aggregate star scores, or fictional on-course anecdotes. Whenever a
            garment has not been physically tested by our desk, we explicitly state
            that fact and build our guidance on verifiable primary sources.
          </p>
        </section>

        {/* Three-Layer Research Architecture */}
        <section className="space-y-6">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-fairway-700">
              Our Evaluation Framework
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-medium text-navy-950 mt-1">
              How Every Product Profile Is Researched
            </h2>
            <p className="text-sm sm:text-base text-charcoal-800/90 mt-2 leading-relaxed">
              Every profile across our {PRODUCTS.length} tracked models and{" "}
              {BRANDS.length} brand dossiers explicitly separates three distinct
              information layers so you always know where a claim comes from:
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="bg-white border border-stone-200 p-6 space-y-2.5">
              <FileCheck className="w-5 h-5 text-fairway-700" aria-hidden="true" />
              <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-600">
                Layer 01
              </div>
              <h3 className="font-serif text-xl font-medium text-navy-950">
                Manufacturer Specifications
              </h3>
              <p className="text-sm text-charcoal-800/90 leading-relaxed">
                Exact polyester/elastane/cotton fiber ratios, official fit blocks
                (e.g., Classic vs. Crown Crafted Tailored), verified US MSRPs, size
                runs (including Women&apos;s XXS–XXL and Men&apos;s Tall/Big &amp;
                Tall), UPF/hydrostatic waterproof specs, and garment care labels
                verified directly against official brand pages.
              </p>
            </div>

            <div className="bg-white border border-stone-200 p-6 space-y-2.5">
              <Shield className="w-5 h-5 text-brass-600" aria-hidden="true" />
              <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-600">
                Layer 02
              </div>
              <h3 className="font-serif text-xl font-medium text-navy-950">
                Public Buyer Observations
              </h3>
              <p className="text-sm text-charcoal-800/90 leading-relaxed">
                Recurring real-world patterns documented across verified brand-site
                reviews, US specialty golf retailers, and golfer discussions (such
                as whether a pullover runs generous in the waist, rides up on tall
                frames, or omits hand pockets).
              </p>
            </div>

            <div className="bg-white border border-stone-200 p-6 space-y-2.5">
              <Scale className="w-5 h-5 text-navy-900" aria-hidden="true" />
              <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-600">
                Layer 03
              </div>
              <h3 className="font-serif text-xl font-medium text-navy-950">
                Editorial Assessment
              </h3>
              <p className="text-sm text-charcoal-800/90 leading-relaxed">
                Our structured comparative judgment matching fabric architecture,
                climate rating, and street value to specific golfers—highlighting
                explicit trade-offs alongside strengths so no garment is pitched as
                perfect for everyone.
              </p>
            </div>
          </div>
        </section>

        {/* Pricing, Imagery & Affiliate Independence */}
        <section className="bg-white border border-stone-200 p-6 sm:p-8 space-y-4">
          <h2 className="font-serif text-2xl font-medium text-navy-950">
            Pricing Accuracy, Imagery Compliance &amp; Reader Support
          </h2>
          <div className="space-y-3 text-sm sm:text-base text-charcoal-800/90 leading-relaxed">
            <p>
              <strong>No scraped or fake live prices:</strong> Catalogue research
              was last updated on {SITE_CONFIG.lastCatalogVerification}. Some
              figures are manufacturer reference MSRP or RRP. Where a marketplace
              selling price has been verified, the product page labels it as a
              verified Amazon price. We do not scrape Amazon, and we do not present
              a manufacturer reference price as a live checkout price.
            </p>
            <p>
              <strong>No fabricated product photography:</strong> We never use
              AI-generated images to impersonate trademarked commercial garments,
              and we never scrape unauthorized images from retail product pages.
              Until an authorized affiliate API or brand press image feed is
              connected for a specific SKU, our catalog renders structured technical
              garment specification plates featuring verified colorway swatches.
            </p>
            <p>
              <strong>Commercial independence:</strong> We earn affiliate
              commissions when readers purchase through links to Amazon, direct
              golf apparel brands, and specialty golf retailers. Commission rates
              never dictate our editorial distinctions—in fact, several top-ranked
              recommendations come from brands with lower or pending commission
              structures when their fabric specs and value clearly win out.{" "}
              <Link
                href="/affiliate-disclosure/"
                className="text-fairway-700 underline underline-offset-2"
              >
                Read our full Affiliate Disclosure
              </Link>
              .
            </p>
          </div>
        </section>

        {/* US Market Focus & International Architecture */}
        <section className="bg-paper-50 border border-stone-200 p-6 sm:p-8 flex flex-col sm:flex-row gap-5 items-start">
          <Globe className="w-6 h-6 text-fairway-700 shrink-0 mt-1" aria-hidden="true" />
          <div className="space-y-2">
            <h2 className="font-serif text-xl font-medium text-navy-950">
              United States Edition Today, International Markets Ahead
            </h2>
            <p className="text-sm text-charcoal-800/90 leading-relaxed">
              GolfQuarterZip.com launches with US sizing, Fahrenheit temperature
              bands, and USD manufacturer pricing to serve the largest golf apparel
              market first. Our underlying catalog and affiliate routing architecture
              are built to support United Kingdom (GBP) and Canada (CAD) editions as
              the publication expands.
            </p>
          </div>
        </section>

        {/* Next Actions */}
        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            href="/best-golf-quarter-zips/"
            className="px-5 py-2.5 bg-navy-900 hover:bg-navy-800 text-white text-sm font-medium inline-flex items-center gap-1.5 transition-colors"
          >
            Explore 2026 Top Picks
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
          <Link
            href="/contact/"
            className="px-5 py-2.5 bg-white border border-stone-300 hover:border-navy-900 text-navy-900 text-sm font-medium transition-colors"
          >
            Contact the Editorial Desk
          </Link>
        </div>
      </div>
    </>
  );
}
