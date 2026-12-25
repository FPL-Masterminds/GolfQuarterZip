import Link from "next/link";
import { Check, Minus, ArrowUpRight } from "lucide-react";
import type { ProductRecord } from "@/data/products";
import { formatProductPrice, formatProductPriceReference } from "@/lib/price";
import { marketPath } from "@/lib/market/paths";
import type { PublicMarket } from "@/lib/market/types";
import { AFFILIATE_PARTNERS, buildMerchantUrl } from "@/config/affiliates";
import { hasVerifiedAmazonOffer } from "@/lib/market/verified-destinations";
import { ProductGarmentPlate } from "./ProductGarmentPlate";
import { AffiliateButton } from "./AffiliateButton";

interface ProductCardProps {
  product: ProductRecord;
  market?: PublicMarket;
  awardOverride?: string;
  placement?: string;
  showProsCons?: boolean;
}

export function ProductCard({
  product,
  market = "UK",
  awardOverride,
  placement = "product_card",
  showProsCons = true,
}: ProductCardProps) {
  const distinction = awardOverride || product.editorialDistinction;
  const directPartner = AFFILIATE_PARTNERS[product.affiliateLinks.direct.merchant];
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
  const hasPurchaseOption = Boolean(directUrl || amazonUrl);

  return (
    <article className="bg-white border border-stone-200 flex flex-col justify-between transition-colors hover:border-navy-900/35">
      <div>
        {/* Distinction Strip */}
        {distinction ? (
          <div className="px-4 py-2 bg-navy-900 text-white flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-brass-100">
              {distinction}
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-white/65">
              {product.gender === "women" ? "Women's" : "Men's"}
            </span>
          </div>
        ) : (
          <div className="px-4 py-2 bg-paper-100 border-b border-stone-200 flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-600">
              {product.weightClass}
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-slate-600">
              {product.gender === "women" ? "Women's" : "Men's"}
            </span>
          </div>
        )}

        {/* Interactive Garment Spec Plate */}
        <div className="p-4 pb-0">
          <ProductGarmentPlate product={product} showImageCaption />
        </div>

        {/* Core Product Identity & Verified Specs */}
        <div className="p-5 space-y-3.5">
          <div className="flex items-start justify-between gap-3">
            <div>
              {product.brandSlug ? (
                <Link
                  href={marketPath(`/brands/${product.brandSlug}/`, market)}
                  prefetch={false}
                  className="font-mono text-[11px] uppercase tracking-[0.14em] text-fairway-700 hover:text-navy-950 transition-colors"
                >
                  {product.brandName}
                </Link>
              ) : (
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-fairway-700">
                  {product.brandName}
                </span>
              )}
              <h3 className="font-serif text-xl font-medium text-navy-950 leading-snug mt-0.5">
                <Link
                  href={marketPath(`/products/${product.slug}/`, market)}
                  prefetch={false}
                  className="hover:text-fairway-700 transition-colors"
                >
                  {product.name}
                </Link>
              </h3>
            </div>
            <div className="text-right shrink-0">
              <div className="font-serif text-lg font-semibold text-navy-950">
                {formatProductPrice(product)}
              </div>
              <div className="font-mono text-[10px] uppercase tracking-wider text-slate-600">
                {formatProductPriceReference(product, market)}
              </div>
            </div>
          </div>

          <p className="text-sm text-charcoal-800/90 leading-relaxed">
            {product.shortSummary}
          </p>

          {/* Compact Technical Spec Grid */}
          <dl className="grid grid-cols-2 gap-2.5 pt-2 border-t border-stone-200/80 text-xs">
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-600">
                Fabric
              </dt>
              <dd className="text-navy-900 font-medium mt-0.5 line-clamp-2">
                {product.fabricComposition}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-600">
                Protection &amp; Warmth
              </dt>
              <dd className="text-navy-900 font-medium mt-0.5">
                {product.weatherProtection} · {product.warmthRating}/5 Warmth
              </dd>
            </div>
          </dl>

          {/* Concise Pros / Cons */}
          {showProsCons && (
            <div className="pt-2.5 border-t border-stone-200/80 space-y-1.5 text-xs">
              <div className="flex items-start gap-2 text-charcoal-800">
                <Check className="w-3.5 h-3.5 text-fairway-700 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{product.pros[0]}</span>
              </div>
              <div className="flex items-start gap-2 text-slate-600">
                <Minus className="w-3.5 h-3.5 text-brass-600 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{product.cons[0]}</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Commercial Actions */}
      <div className="p-5 pt-0 space-y-2">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {directUrl ? (
          <AffiliateButton
            href={directUrl}
            label={directPartner.ctaLabel}
            merchant={product.affiliateLinks.direct.merchant}
            productId={product.id}
            productName={product.name}
            brand={product.brandName}
            placement={placement}
            variant="primary"
            size="sm"
            fullWidth
          />
          ) : null}
          {amazonUrl ? (
          <AffiliateButton
            href={amazonUrl}
            label="Check on Amazon"
            merchant="amazon"
            productId={product.id}
            productName={product.name}
            brand={product.brandName}
            placement={placement}
            variant="secondary"
            size="sm"
            fullWidth
          />
          ) : null}
        </div>
        {!hasPurchaseOption ? (
          <p className="text-[11px] text-slate-600 leading-relaxed">
            No verified purchase destination is available for this market.
          </p>
        ) : null}
        <div className="flex items-center justify-between pt-1 text-[11px] text-slate-600">
          <span>Research updated {product.lastVerifiedDate}</span>
          <Link
            href={marketPath(`/products/${product.slug}/`, market)}
            prefetch={false}
            className="inline-flex items-center gap-0.5 font-semibold text-navy-900 hover:text-fairway-700 transition-colors"
          >
            Full Spec Profile
            <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
