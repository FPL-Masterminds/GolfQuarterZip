"use client";

import type { Ref } from "react";
import Link from "next/link";
import { ArrowUpRight, X } from "lucide-react";
import { AffiliateButton } from "@/components/AffiliateButton";
import { ProductGarmentPlate } from "@/components/ProductGarmentPlate";
import { AFFILIATE_PARTNERS, buildMerchantUrl } from "@/config/affiliates";
import { hasVerifiedAmazonOffer } from "@/lib/market/verified-destinations";
import type { ResolvedPin } from "@/data/looks";
import { formatProductPrice, formatProductPriceReference } from "@/lib/price";
import { useMarket } from "@/lib/market/context";
import { marketPath } from "@/lib/market/paths";
import styles from "./Runway.module.css";

const PLACEMENT = "home_runway";

interface ProductDetailProps {
  pin: ResolvedPin;
  headingId: string;
  closeRef: Ref<HTMLButtonElement>;
  onClose: () => void;
}

export function ProductDetail({ pin, headingId, closeRef, onClose }: ProductDetailProps) {
  const market = useMarket();
  const { product } = pin;
  const { direct, amazon } = product.affiliateLinks;
  const showAmazon = hasVerifiedAmazonOffer(amazon.asin, amazon.affiliateUrl);
  const hasPurchaseOption = Boolean(direct.url.trim() || showAmazon);
  const tracking = {
    productId: product.id,
    productName: product.name,
    brand: product.brandName,
    placement: PLACEMENT,
  };
  const facts = [
    ["Fit", product.fitProfile],
    ["Fabric", product.fabricComposition],
    ["Weather", product.weatherProtection],
    ["Warmth", `${product.warmthRating} out of 5, ${product.temperatureRange}`],
    ["Sizes", product.sizeRun],
  ];

  return (
    <>
      <div className={styles.detailBar}>
        <span className={styles.eyebrow}>Shop this style</span>
        <button ref={closeRef} type="button" className={styles.close} onClick={onClose}>
          <span>Close</span>
          <X size={18} strokeWidth={1.5} aria-hidden="true" />
        </button>
      </div>

      <div key={`${product.id}-${pin.id}`} className={styles.detailBody}>
        <div className={styles.detailPlate}>
          <ProductGarmentPlate product={product} initialColorway={pin.colorway} showImageCaption />
        </div>

        <div className={styles.detailText}>
          <p className={styles.brand}>
            {product.brandName} · {product.gender === "women" ? "Women's" : "Men's"}
          </p>
          <h2 id={headingId} className={styles.detailName}>
            {product.name}
          </h2>
          <p className={styles.price}>
            {formatProductPrice(product)}
            <span>
              {formatProductPriceReference(product, market)}, checked {product.lastVerifiedDate}
            </span>
          </p>
          <p className={styles.summary}>{product.shortSummary}</p>
          <dl className={styles.facts}>
            {facts.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <Link href={marketPath(`/products/${product.slug}/`, market)} prefetch={false} className={styles.textLink}>
            Read the full profile
            <ArrowUpRight size={15} strokeWidth={1.5} aria-hidden="true" />
          </Link>
        </div>
      </div>

      <div className={styles.detailActions}>
        {direct.url.trim() ? (
        <AffiliateButton
          {...tracking}
          href={buildMerchantUrl(direct.merchant, direct.url)}
          label={AFFILIATE_PARTNERS[direct.merchant].ctaLabel}
          merchant={direct.merchant}
          fullWidth
        />
        ) : null}
        {showAmazon ? (
        <AffiliateButton
          {...tracking}
          href={buildMerchantUrl("amazon", "", amazon)}
          label="Check on Amazon"
          merchant="amazon"
          variant="secondary"
          fullWidth
        />
        ) : null}
        {hasPurchaseOption ? (
        <p className={styles.caption}>We may earn a commission if you buy through these links.</p>
        ) : (
        <p className={styles.caption}>No verified purchase destination is available for this market.</p>
        )}
      </div>
    </>
  );
}
