"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Check, Minus, SlidersHorizontal } from "lucide-react";
import type { ProductRecord } from "@/data/products";
import { formatProductPrice, formatProductPriceReference } from "@/lib/price";
import { marketPath } from "@/lib/market/paths";
import type { PublicMarket } from "@/lib/market/types";
import { AFFILIATE_PARTNERS, buildMerchantUrl } from "@/config/affiliates";
import { hasVerifiedAmazonOffer } from "@/lib/market/verified-destinations";
import { SITE_CONFIG } from "@/config/site";
import { ProductGarmentPlate } from "./ProductGarmentPlate";
import { AffiliateButton } from "./AffiliateButton";

type FilterOption =
  | "all"
  | "men"
  | "women"
  | "lightweight"
  | "winter"
  | "budget"
  | "weather";

type SortOption = "editorial" | "price-asc" | "price-desc" | "warmth-desc";

interface ComparisonMatrixProps {
  products: ProductRecord[];
  market?: PublicMarket;
  title?: string;
  subtitle?: string;
  enableFilters?: boolean;
  placement?: string;
}

export function ComparisonMatrix({
  products,
  market = "UK",
  title = "Side-by-Side Comparison Matrix",
  subtitle = "Compare verified manufacturer fabric ratios, fit blocks, warmth ratings, and market prices in seconds.",
  enableFilters = false,
  placement = "comparison_matrix",
}: ComparisonMatrixProps) {
  const [filter, setFilter] = useState<FilterOption>("all");
  const [sort, setSort] = useState<SortOption>("editorial");

  const filteredProducts = useMemo(() => {
    let list = [...products];
    if (filter === "men") list = list.filter((p) => p.gender === "men");
    if (filter === "women") list = list.filter((p) => p.gender === "women");
    if (filter === "lightweight")
      list = list.filter((p) => p.weightClass === "Lightweight");
    if (filter === "winter")
      list = list.filter(
        (p) => p.weightClass === "Thermal / Cold Weather" || p.warmthRating >= 4
      );
    if (filter === "budget") list = list.filter((p) => p.msrpUsd <= 85);
    if (filter === "weather")
      list = list.filter(
        (p) =>
          p.weatherProtection === "Water-Repellent (DWR)" ||
          p.weatherProtection === "Wind & Water Resistant" ||
          p.weatherProtection === "15,000mm Waterproof"
      );

    if (sort === "price-asc") list.sort((a, b) => a.msrpUsd - b.msrpUsd);
    if (sort === "price-desc") list.sort((a, b) => b.msrpUsd - a.msrpUsd);
    if (sort === "warmth-desc") list.sort((a, b) => b.warmthRating - a.warmthRating);

    return list;
  }, [products, filter, sort]);

  const filterButtons: { id: FilterOption; label: string }[] = [
    { id: "all", label: `All (${products.length})` },
    { id: "men", label: "Men's" },
    { id: "women", label: "Women's" },
    { id: "lightweight", label: "Lightweight" },
    { id: "winter", label: "Cold Weather" },
    { id: "budget", label: market === "UK" ? "Budget" : "Under $85" },
    { id: "weather", label: "Water / Rain" },
  ];

  return (
    <section
      aria-label={title}
      className="bg-white border border-stone-200 overflow-hidden"
    >
      {/* Header & Interactive Controls */}
      <div className="p-5 sm:p-6 bg-paper-100/75 border-b border-stone-200 space-y-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl font-medium text-navy-950 tracking-tight">
              {title}
            </h2>
            <p className="text-sm text-slate-600 mt-1 max-w-2xl">{subtitle}</p>
          </div>
          {enableFilters && (
            <div className="flex items-center gap-2 shrink-0">
              <SlidersHorizontal
                className="w-4 h-4 text-slate-600"
                aria-hidden="true"
              />
              <label htmlFor="comparison-sort" className="sr-only">
                Sort comparison table
              </label>
              <select
                id="comparison-sort"
                value={sort}
                onChange={(e) => setSort(e.target.value as SortOption)}
                className="bg-white border border-stone-300 text-xs font-medium text-navy-900 px-3 py-2"
              >
                <option value="editorial">Sort: Editorial Pick</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="warmth-desc">Warmth: Warmest First</option>
              </select>
            </div>
          )}
        </div>

        {enableFilters && (
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter quarter-zips">
            {filterButtons.map((btn) => {
              const active = filter === btn.id;
              return (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => setFilter(btn.id)}
                  aria-pressed={active}
                  className={`px-3 py-1.5 text-xs font-medium transition-colors border ${
                    active
                      ? "bg-navy-900 text-white border-navy-900"
                      : "bg-white text-charcoal-800 border-stone-200 hover:border-navy-900/40"
                  }`}
                >
                  {btn.label}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Desktop Editorial Ledger Table (lg+) */}
      <div className="hidden lg:block overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-paper-50 border-b border-stone-200 font-mono text-[10px] uppercase tracking-[0.14em] text-slate-600">
              <th className="py-3.5 px-4 w-[26%]">Model &amp; Distinction</th>
              <th className="py-3.5 px-3 w-[10%]">Ref. price</th>
              <th className="py-3.5 px-3 w-[16%]">Best For</th>
              <th className="py-3.5 px-3 w-[18%]">Fabric &amp; Fit</th>
              <th className="py-3.5 px-3 w-[16%]">Pros &amp; Trade-Off</th>
              <th className="py-3.5 px-4 w-[14%] text-right">Shop</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-200/80 text-sm">
            {filteredProducts.map((product) => {
              const directPartner =
                AFFILIATE_PARTNERS[product.affiliateLinks.direct.merchant];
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

              return (
                <tr
                  key={product.id}
                  className="hover:bg-paper-50/70 transition-colors align-top"
                >
                  <td className="py-4 px-4">
                    <div className="flex items-start gap-3">
                      <div className="w-16 shrink-0">
                        <ProductGarmentPlate
                          product={product}
                          compact
                          interactive={false}
                        />
                      </div>
                      <div className="min-w-0">
                        {product.editorialDistinction && (
                          <span className="inline-block mb-1 px-2 py-0.5 bg-brass-100 text-brass-600 font-mono text-[9.5px] uppercase tracking-[0.06em] font-medium whitespace-nowrap">
                            {product.editorialDistinction}
                          </span>
                        )}
                        <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-fairway-700">
                          {product.brandName} ·{" "}
                          {product.gender === "women" ? "Women's" : "Men's"}
                        </div>
                        <Link
                          href={marketPath(`/products/${product.slug}/`, market)}
                          prefetch={false}
                          className="font-serif text-base font-semibold text-navy-950 hover:text-fairway-700 leading-snug block mt-0.5"
                        >
                          {product.name}
                        </Link>
                      </div>
                    </div>
                  </td>

                  <td className="py-4 px-3">
                    <div className="font-serif text-lg font-semibold text-navy-950">
                      {formatProductPrice(product)}
                    </div>
                    <div className="font-mono text-[10px] text-slate-600 uppercase mt-0.5">
                      {formatProductPriceReference(product, market)}
                    </div>
                    <div className="mt-2 flex items-center gap-0.5" title={`Warmth ${product.warmthRating}/5`}>
                      {[1, 2, 3, 4, 5].map((level) => (
                        <span
                          key={level}
                          className={`w-2 h-2 rounded-full ${
                            level <= product.warmthRating
                              ? "bg-navy-900"
                              : "bg-stone-200"
                          }`}
                        />
                      ))}
                    </div>
                    <div className="text-[10px] text-slate-600 mt-0.5">
                      Warmth {product.warmthRating}/5
                    </div>
                  </td>

                  <td className="py-4 px-3 text-xs leading-relaxed text-charcoal-800">
                    <p>{product.bestFor}</p>
                    <p className="font-mono text-[10px] text-slate-600 mt-1.5 uppercase">
                      {product.weatherProtection}
                    </p>
                  </td>

                  <td className="py-4 px-3 text-xs leading-relaxed">
                    <div className="font-medium text-navy-900">
                      {product.fabricComposition}
                    </div>
                    <div className="text-slate-600 mt-1">{product.fitProfile}</div>
                    <div className="font-mono text-[10px] text-slate-600 mt-1">
                      Sizes: {product.sizeRun}
                    </div>
                  </td>

                  <td className="py-4 px-3 text-xs space-y-1.5">
                    <div className="flex items-start gap-1.5 text-charcoal-800">
                      <Check
                        className="w-3.5 h-3.5 text-fairway-700 shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{product.pros[0]}</span>
                    </div>
                    <div className="flex items-start gap-1.5 text-slate-600">
                      <Minus
                        className="w-3.5 h-3.5 text-brass-600 shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{product.cons[0]}</span>
                    </div>
                  </td>

                  <td className="py-4 px-4">
                    <div className="flex flex-col gap-1.5 items-end">
                      {directUrl ? (
                      <AffiliateButton
                        href={directUrl}
                        label={directPartner.displayName}
                        merchant={product.affiliateLinks.direct.merchant}
                        productId={product.id}
                        productName={product.name}
                        brand={product.brandName}
                        placement={`${placement}_desktop`}
                        variant="primary"
                        size="sm"
                        fullWidth
                      />
                      ) : null}
                      {amazonUrl ? (
                      <AffiliateButton
                        href={amazonUrl}
                        label="Amazon"
                        merchant="amazon"
                        productId={product.id}
                        productName={product.name}
                        brand={product.brandName}
                        placement={`${placement}_desktop`}
                        variant="secondary"
                        size="sm"
                        fullWidth
                      />
                      ) : null}
                      {!directUrl && !amazonUrl ? (
                        <p className="text-[11px] text-slate-600 text-right leading-relaxed">
                          No verified purchase destination is available for this market.
                        </p>
                      ) : null}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile & Tablet Scannable Comparison Cards (<lg) */}
      <div className="lg:hidden divide-y divide-stone-200">
        {filteredProducts.map((product) => {
          const directPartner =
            AFFILIATE_PARTNERS[product.affiliateLinks.direct.merchant];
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

          return (
            <div key={product.id} className="p-4 sm:p-5 space-y-3.5">
              <div className="flex items-start gap-3.5">
                <div className="w-16 shrink-0">
                  <ProductGarmentPlate
                    product={product}
                    compact
                    interactive={false}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      {product.editorialDistinction && (
                        <span className="inline-block mb-1 px-2 py-0.5 bg-brass-100 text-brass-600 font-mono text-[10px] uppercase tracking-[0.1em]">
                          {product.editorialDistinction}
                        </span>
                      )}
                      <div className="font-mono text-[10px] uppercase tracking-wider text-fairway-700">
                        {product.brandName} ·{" "}
                        {product.gender === "women" ? "Women's" : "Men's"}
                      </div>
                      <Link
                        href={marketPath(`/products/${product.slug}/`, market)}
                        prefetch={false}
                        className="font-serif text-lg font-semibold text-navy-950 leading-snug block"
                      >
                        {product.name}
                      </Link>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="font-serif text-lg font-semibold text-navy-950">
                        {formatProductPrice(product)}
                      </div>
                      <div className="font-mono text-[10px] text-slate-600 uppercase">
                        {formatProductPriceReference(product, market)}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 bg-paper-50 p-3 border border-stone-200/70 text-xs">
                <div>
                  <span className="font-mono text-[10px] uppercase text-slate-600 block">
                    Fabric
                  </span>
                  <span className="font-medium text-navy-900">
                    {product.fabricComposition}
                  </span>
                </div>
                <div>
                  <span className="font-mono text-[10px] uppercase text-slate-600 block">
                    Weather / Warmth
                  </span>
                  <span className="font-medium text-navy-900">
                    {product.weatherProtection} · {product.warmthRating}/5
                  </span>
                </div>
                <div className="col-span-2">
                  <span className="font-mono text-[10px] uppercase text-slate-600 block">
                    Best For
                  </span>
                  <span className="text-charcoal-800">{product.bestFor}</span>
                </div>
              </div>

              <div className="space-y-1 text-xs">
                <div className="flex items-start gap-1.5 text-charcoal-800">
                  <Check className="w-3.5 h-3.5 text-fairway-700 shrink-0 mt-0.5" />
                  <span>{product.pros[0]}</span>
                </div>
                <div className="flex items-start gap-1.5 text-slate-600">
                  <Minus className="w-3.5 h-3.5 text-brass-600 shrink-0 mt-0.5" />
                  <span>{product.cons[0]}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {directUrl ? (
                <AffiliateButton
                  href={directUrl}
                  label={`Shop ${directPartner.displayName}`}
                  merchant={product.affiliateLinks.direct.merchant}
                  productId={product.id}
                  productName={product.name}
                  brand={product.brandName}
                  placement={`${placement}_mobile`}
                  variant="primary"
                  size="sm"
                  fullWidth
                />
                ) : null}
                {amazonUrl ? (
                <AffiliateButton
                  href={amazonUrl}
                  label="Check Amazon"
                  merchant="amazon"
                  productId={product.id}
                  productName={product.name}
                  brand={product.brandName}
                  placement={`${placement}_mobile`}
                  variant="secondary"
                  size="sm"
                  fullWidth
                />
                ) : null}
                {!directUrl && !amazonUrl ? (
                  <p className="col-span-2 text-[11px] text-slate-600 leading-relaxed">
                    No verified purchase destination is available for this market.
                  </p>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>

      {filteredProducts.length === 0 && (
        <div className="p-8 text-center text-sm text-slate-600">
          No quarter-zips match this filter combination.{" "}
          <button
            type="button"
            onClick={() => setFilter("all")}
            className="text-fairway-700 underline font-medium"
          >
            Reset filters
          </button>
        </div>
      )}

      <div className="px-5 py-3 bg-paper-50 border-t border-stone-200 text-[11px] text-slate-600 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
        <span>
          Catalogue research last updated {SITE_CONFIG.lastCatalogVerification}. Check merchant links for live pricing.
        </span>
        <span>Click any merchant link to verify live pricing and size inventory.</span>
      </div>
    </section>
  );
}
