import type { Metadata } from "next";
import Link from "next/link";
import { SITE_CONFIG } from "@/config/site";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { hreflangAlternates } from "@/lib/market/seo";

export const metadata: Metadata = {
  title: "Terms of Use",
  description:
    "Terms of use, specification accuracy notices, external retailer disclaimers, and trademark attributions for GolfQuarterZip.com.",
  alternates: {
    canonical: "/terms-of-use/",
    languages: hreflangAlternates("/terms/"),
  },
};

export default function TermsOfUsePage() {
  return (
    <>
      <section className="bg-white border-b border-stone-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <Breadcrumbs
            items={[
              { name: "Home", href: "/" },
              { name: "Terms of Use", href: "/terms-of-use/" },
            ]}
          />
          <div className="space-y-3">
            <div className="font-mono text-xs uppercase tracking-[0.16em] text-fairway-700">
              Effective Date: {SITE_CONFIG.lastCatalogVerification}
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-medium text-navy-950 tracking-tight">
              Terms of Use
            </h1>
          </div>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="editorial-prose">
          <p>
            By accessing GolfQuarterZip.com, you agree to the following terms of
            use governing our editorial content, product specification records, and
            outbound retailer links.
          </p>

          <h2>1. Informational &amp; Editorial Purpose</h2>
          <p>
            All articles, comparison matrices, fit guidance, and product profiles on
            GolfQuarterZip.com are provided for general informational and shopping
            research purposes. While we verify fiber blends, fit descriptions, and
            official US MSRPs against manufacturer pages on our stated verification
            date ({SITE_CONFIG.lastCatalogVerification}), golf apparel brands
            regularly update seasonal materials, style numbers, colorways, and
            prices without notice.
          </p>

          <h2>2. External Retailers &amp; Purchases</h2>
          <p>
            GolfQuarterZip.com does not manufacture, stock, or ship apparel. Any
            purchase you make after clicking an outbound link takes place solely
            between you and the third-party merchant (such as Amazon, a golf brand
            storefront, or a golf specialty retailer). Always verify live price,
            sizing charts, return policies, and shipping terms on the merchant&apos;s
            website before ordering.
          </p>

          <h2>3. Affiliate Relationships</h2>
          <p>
            {SITE_CONFIG.amazonDisclosureStatement} Full details of our commercial
            and affiliate relationships are published on our{" "}
            <Link href="/affiliate-disclosure/">Affiliate Disclosure</Link> page.
          </p>

          <h2>4. Intellectual Property &amp; Trademark Notice</h2>
          <p>
            Original editorial copy, comparison layouts, and bespoke editorial
            visual assets on this site belong to GolfQuarterZip.com. Brand names,
            product names, and fabric trademarks referenced in our coverage
            (including Peter Millar, FootJoy, ThermoSeries, TempoSeries, Nike,
            Dri-FIT, adidas, Ultimate365, Under Armour, UA Storm, PUMA, CLOUDSPUN,
            TravisMathew, Callaway, Galvin Green, INSULA, Zero Restriction, and
            Amazon) remain the property of their respective owners and are used
            solely for truthful product identification and comparison.
          </p>

          <h2>5. Limitation of Liability</h2>
          <p>
            GolfQuarterZip.com is provided &ldquo;as is&rdquo; without warranties of
            any kind regarding uninterrupted availability or real-time merchant
            pricing accuracy. To the maximum extent permitted by law, we are not
            liable for indirect or consequential losses arising from reliance on
            editorial summaries or transactions conducted on external merchant
            websites.
          </p>
        </div>
      </div>
    </>
  );
}
