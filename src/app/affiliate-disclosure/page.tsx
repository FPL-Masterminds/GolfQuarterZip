import type { Metadata } from "next";
import Link from "next/link";
import { SITE_CONFIG } from "@/config/site";
import { AFFILIATE_PARTNERS } from "@/config/affiliates";
import { Breadcrumbs } from "@/components/Breadcrumbs";

export const metadata: Metadata = {
  title: "Affiliate Disclosure & Commercial Transparency",
  description:
    "Full Amazon Associates statement, FTC affiliate disclosure, merchant network list, and pricing/imagery compliance policies for GolfQuarterZip.com.",
  alternates: { canonical: "/affiliate-disclosure/" },
};

export default function AffiliateDisclosurePage() {
  const partners = Object.values(AFFILIATE_PARTNERS);

  return (
    <>
      <section className="bg-white border-b border-stone-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <Breadcrumbs
            items={[
              { name: "Home", href: "/" },
              { name: "Affiliate Disclosure", href: "/affiliate-disclosure/" },
            ]}
          />
          <div className="space-y-4">
            <div className="font-mono text-xs uppercase tracking-[0.16em] text-fairway-700">
              Commercial Transparency · Updated {SITE_CONFIG.lastCatalogVerification}
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-medium text-navy-950 tracking-tight leading-[1.12]">
              Affiliate Disclosure
            </h1>
            <p className="text-base sm:text-lg text-charcoal-800/90 leading-relaxed">
              GolfQuarterZip.com is an independent, reader-supported golf apparel
              publication. In accordance with U.S. Federal Trade Commission (FTC)
              endorsement guidelines and affiliate program operating agreements,
              this page explains how outbound product links work on our site.
            </p>
          </div>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
        {/* Mandatory Amazon Associates Statement */}
        <section className="bg-navy-950 text-white p-6 sm:p-8 space-y-3">
          <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-brass-100">
            Amazon Associates Program Notice
          </div>
          <p className="font-serif text-2xl sm:text-3xl font-medium leading-snug">
            &ldquo;{SITE_CONFIG.amazonDisclosureStatement}&rdquo;
          </p>
          <p className="text-sm text-paper-100/80 leading-relaxed">
            GolfQuarterZip.com participates in the Amazon Services LLC Associates
            Program, an affiliate advertising program designed to provide a means
            for sites to earn advertising fees by advertising and linking to
            Amazon.com (and international Amazon storefronts as expanded).
          </p>
        </section>

        {/* How Affiliate Links Work */}
        <section className="editorial-prose">
          <h2>How Reader-Supported Links Work</h2>
          <p>
            When you click a merchant button (such as &ldquo;Check Price on
            Amazon&rdquo;, &ldquo;Shop at Peter Millar&rdquo;, &ldquo;Shop at
            FootJoy&rdquo;, or &ldquo;Check at PGA TOUR Superstore&rdquo;) and
            complete a qualifying purchase, GolfQuarterZip.com may receive an
            affiliate commission from that merchant or affiliate network.{" "}
            <strong>
              This commission never increases the price you pay for any garment.
            </strong>
          </p>
          <p>
            All commercial affiliate links on this site carry standard{" "}
            <code>rel=&quot;sponsored noopener noreferrer&quot;</code> HTML
            attributes so both readers and search engines can identify outbound
            commercial destinations clearly.
          </p>

          <h2>Editorial Independence</h2>
          <p>
            Our product selections, comparison matrices, and category awards (such
            as Best Overall, Best Value, or Best for Cold Weather) are determined
            strictly by verified manufacturer specifications, fit versatility,
            weather protection, and overall value—not by commission rates. We
            routinely recommend garments with lower or pending affiliate payouts
            when they outperform higher-commission alternatives. We do not accept
            paid placements, sponsored rankings, or pay-to-play reviews.
          </p>

          <h2>Pricing, Availability &amp; Product Image Compliance</h2>
          <ul>
            <li>
              <strong>Reference prices and verified marketplace prices:</strong> Catalogue
              research was last updated on {SITE_CONFIG.lastCatalogVerification}.
              Many figures remain manufacturer reference MSRP or RRP. Where a
              marketplace selling price has been verified, the product page labels
              it as a verified Amazon price. We do not scrape Amazon product pages.
              Always click through to the merchant to confirm live pricing,
              seasonal discounts, and exact size stock.
            </li>
            <li>
              <strong>Authorized Imagery Policy:</strong> We do not scrape or
              hotlink unauthorized retailer photos, and we never fabricate
              AI-generated photographs pretending to depict specific trademarked
              SKUs. Until authorized affiliate API or press feeds are connected for
              an item, product profiles display our technical garment specification
              plates alongside verified colorway data.
            </li>
          </ul>
        </section>

        {/* Merchant & Network Directory Table */}
        <section className="space-y-4">
          <h2 className="font-serif text-2xl font-medium text-navy-950">
            Merchants &amp; Affiliate Networks Referenced on This Site
          </h2>
          <div className="bg-white border border-stone-200 overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-paper-100 border-b border-stone-200 font-mono text-[10px] uppercase tracking-[0.14em] text-slate-600">
                  <th className="py-3 px-4">Merchant</th>
                  <th className="py-3 px-4">Affiliate Network</th>
                  <th className="py-3 px-4">Role in Catalog</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200/80">
                {partners.map((partner) => (
                  <tr key={partner.merchant}>
                    <td className="py-3 px-4 font-medium text-navy-950">
                      {partner.displayName}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-fairway-700">
                      {partner.network}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600">
                      {partner.merchant === "amazon"
                        ? "Primary multi-brand US retailer & fulfillment"
                        : partner.merchant === "pga-tour-superstore" ||
                            partner.merchant === "tgw"
                          ? "Specialty golf retailer alternative"
                          : "Official direct-to-consumer golf apparel brand"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-slate-600">
            Questions about our commercial policies? See our{" "}
            <Link
              href="/about/"
              className="text-fairway-700 underline underline-offset-2"
            >
              About &amp; Methodology
            </Link>{" "}
            page or{" "}
            <Link
              href="/contact/"
              className="text-fairway-700 underline underline-offset-2"
            >
              contact our editorial desk
            </Link>
            .
          </p>
        </section>
      </div>
    </>
  );
}
