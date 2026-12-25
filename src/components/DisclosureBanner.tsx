import Link from "next/link";
import { SITE_CONFIG } from "@/config/site";
import { getRequestMarket } from "@/lib/market/server";
import { marketPath } from "@/lib/market/paths";

export async function DisclosureBanner({ compact = false }: { compact?: boolean }) {
  const market = await getRequestMarket();
  return (
    <div
      role="note"
      aria-label="Affiliate disclosure"
      className={`border border-stone-200 bg-paper-100/80 text-slate-600 ${
        compact ? "px-3.5 py-2 text-xs" : "px-4 py-3 text-xs sm:text-sm"
      }`}
    >
      <p className="leading-relaxed">
        <span className="font-semibold text-navy-900">Editorial Disclosure:</span>{" "}
        {SITE_CONFIG.shortCommercialDisclosure} Catalogue research was last updated on{" "}
        {SITE_CONFIG.lastCatalogVerification}. Check retailer links for live availability
        and current pricing.{" "}
        <Link
          href={marketPath("/affiliate-disclosure/", market)}
          className="text-fairway-700 underline underline-offset-2 hover:text-navy-950"
        >
          Read full disclosure &amp; methodology
        </Link>
        .
      </p>
    </div>
  );
}
