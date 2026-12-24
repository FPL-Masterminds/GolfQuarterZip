import type { Metadata } from "next";
import Link from "next/link";
import { SITE_CONFIG } from "@/config/site";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { hreflangAlternates } from "@/lib/market/seo";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How GolfQuarterZip.com handles minimal site analytics, outbound affiliate clicks, cookies, and reader privacy.",
  alternates: {
    canonical: "/privacy-policy/",
    languages: hreflangAlternates("/privacy/"),
  },
};

export default function PrivacyPolicyPage() {
  return (
    <>
      <section className="bg-white border-b border-stone-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <Breadcrumbs
            items={[
              { name: "Home", href: "/" },
              { name: "Privacy Policy", href: "/privacy-policy/" },
            ]}
          />
          <div className="space-y-3">
            <div className="font-mono text-xs uppercase tracking-[0.16em] text-fairway-700">
              Effective Date: {SITE_CONFIG.lastCatalogVerification}
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-medium text-navy-950 tracking-tight">
              Privacy Policy
            </h1>
          </div>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="editorial-prose">
          <p>
            GolfQuarterZip.com (&ldquo;we&rdquo;, &ldquo;our&rdquo;, or &ldquo;the
            Site&rdquo;) is a static informational publication. We do not operate
            user accounts, login systems, payment checkouts, or behavioral ad
            networks, and we never sell personal reader information.
          </p>

          <h2>1. Information We Collect</h2>
          <ul>
            <li>
              <strong>No Registration Data:</strong> You can read every guide,
              brand dossier, and comparison matrix on GolfQuarterZip.com without
              creating an account or submitting personal details.
            </li>
            <li>
              <strong>Lightweight Analytics (When Enabled):</strong> We support
              Google Analytics 4 (GA4) configured strictly to measure aggregate
              page views, search landing performance, and anonymized outbound
              affiliate button clicks so we can understand which buying guides are
              most useful. When no measurement ID is active, zero analytics scripts
              are loaded.
            </li>
            <li>
              <strong>Direct Email Correspondence:</strong> If you email{" "}
              <a href={`mailto:${SITE_CONFIG.email}`}>{SITE_CONFIG.email}</a>, we
              use your email address solely to reply to your inquiry or spec
              correction.
            </li>
          </ul>

          <h2>2. Outbound Affiliate Links &amp; Third-Party Cookies</h2>
          <p>
            When you click an outbound link to Amazon or a golf apparel retailer
            (via Amazon Associates, CJ Affiliate, Impact, Awin, Partnerize, or
            Avelon), that third-party merchant or affiliate network may place a
            referral cookie on your browser to attribute qualifying purchases.
            Once you leave GolfQuarterZip.com, your browsing and purchasing
            activity are governed by that merchant&apos;s own privacy policy.
          </p>

          <h2>3. Hosting &amp; Server Logs</h2>
          <p>
            GolfQuarterZip.com is delivered as pre-rendered static files over a
            content delivery network (CDN). Standard edge infrastructure may
            process basic connection metadata (such as IP address, user agent, and
            requested URL) strictly to deliver pages rapidly and mitigate automated
            abuse.
          </p>

          <h2>4. Your Choices &amp; Privacy Controls</h2>
          <p>
            You can block or delete cookies at any time through your browser
            settings or content blockers, and you can use browser privacy features
            without breaking navigation or product specification tables on this
            site.
          </p>

          <h2>5. Contact Regarding Privacy</h2>
          <p>
            For any privacy questions or requests to delete email correspondence,
            write to{" "}
            <a href={`mailto:${SITE_CONFIG.email}`}>{SITE_CONFIG.email}</a> or
            visit our <Link href="/contact/">Contact page</Link>.
          </p>
        </div>
      </div>
    </>
  );
}
