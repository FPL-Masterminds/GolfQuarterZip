import type { Metadata } from "next";
import Link from "next/link";
import { Mail, FileWarning, Building2 } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { Breadcrumbs } from "@/components/Breadcrumbs";

export const metadata: Metadata = {
  title: "Contact Editorial Desk & Brand Inquiries",
  description:
    "Contact the GolfQuarterZip.com editorial desk to report outdated product specifications, request a brand review inclusion, or share authorized press assets.",
  alternates: { canonical: "/contact/" },
};

export default function ContactPage() {
  return (
    <>
      <section className="bg-white border-b border-stone-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <Breadcrumbs
            items={[
              { name: "Home", href: "/" },
              { name: "Contact", href: "/contact/" },
            ]}
          />
          <div className="space-y-4">
            <div className="font-mono text-xs uppercase tracking-[0.16em] text-fairway-700">
              Editorial Correspondence
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-medium text-navy-950 tracking-tight leading-[1.12]">
              Contact GolfQuarterZip.com
            </h1>
            <p className="text-base sm:text-lg text-charcoal-800/90 leading-relaxed max-w-2xl">
              Notice a discontinued style code, updated fabric percentage, or
              revised manufacturer MSRP? Reach our editorial desk directly by email.
            </p>
          </div>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white border border-stone-200 p-6 space-y-3">
            <Mail className="w-5 h-5 text-fairway-700" aria-hidden="true" />
            <h2 className="font-serif text-xl font-medium text-navy-950">
              General Editorial
            </h2>
            <p className="text-sm text-charcoal-800/90 leading-relaxed">
              Reader questions, topic suggestions, and layering comparisons you want
              our editorial desk to evaluate next.
            </p>
            <a
              href={`mailto:${SITE_CONFIG.email}?subject=Editorial%20Inquiry`}
              className="inline-block font-mono text-xs text-fairway-700 underline underline-offset-2 hover:text-navy-950"
            >
              {SITE_CONFIG.email}
            </a>
          </div>

          <div className="bg-white border border-stone-200 p-6 space-y-3">
            <FileWarning className="w-5 h-5 text-brass-600" aria-hidden="true" />
            <h2 className="font-serif text-xl font-medium text-navy-950">
              Spec Corrections
            </h2>
            <p className="text-sm text-charcoal-800/90 leading-relaxed">
              Golf apparel brands update style numbers, blends, and MSRPs every
              season. Send a link to the official product page and we will update
              our record promptly.
            </p>
            <a
              href={`mailto:${SITE_CONFIG.email}?subject=Product%20Spec%20Correction`}
              className="inline-block font-mono text-xs text-fairway-700 underline underline-offset-2 hover:text-navy-950"
            >
              Report a spec update
            </a>
          </div>

          <div className="bg-white border border-stone-200 p-6 space-y-3">
            <Building2 className="w-5 h-5 text-navy-900" aria-hidden="true" />
            <h2 className="font-serif text-xl font-medium text-navy-950">
              Brands &amp; Affiliate Partners
            </h2>
            <p className="text-sm text-charcoal-800/90 leading-relaxed">
              For affiliate program onboarding, authorized product image feeds, or
              official press lookbooks. Please note we do not publish paid product
              placements or sponsored rankings.
            </p>
            <a
              href={`mailto:${SITE_CONFIG.email}?subject=Brand%20or%20Affiliate%20Partnership`}
              className="inline-block font-mono text-xs text-fairway-700 underline underline-offset-2 hover:text-navy-950"
            >
              Partnership inquiries
            </a>
          </div>
        </div>

        <section className="bg-paper-100 border border-stone-200 p-6 sm:p-8 text-sm text-charcoal-800/90 space-y-2 leading-relaxed">
          <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-navy-900 font-semibold">
            Retail Order Support Notice
          </div>
          <p>
            GolfQuarterZip.com is an independent publication and does not sell,
            ship, or process returns for apparel directly. For questions about an
            existing order, shipping, or size exchanges, please contact the retailer
            where you completed your purchase (such as Amazon, Peter Millar,
            FootJoy, Nike, adidas, Under Armour, or PGA TOUR Superstore).
          </p>
          <p className="pt-1">
            Learn more about how our site operates on our{" "}
            <Link
              href="/about/"
              className="text-fairway-700 underline underline-offset-2"
            >
              About &amp; Methodology
            </Link>{" "}
            and{" "}
            <Link
              href="/affiliate-disclosure/"
              className="text-fairway-700 underline underline-offset-2"
            >
              Affiliate Disclosure
            </Link>{" "}
            pages.
          </p>
        </section>
      </div>
    </>
  );
}
