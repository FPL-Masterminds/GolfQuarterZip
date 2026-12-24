"use client";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

export interface AffiliateClickPayload {
  productId: string;
  productName: string;
  brand: string;
  merchant: string;
  placement: string;
}

/**
 * Fires a lightweight, privacy-safe outbound affiliate click event to GA4
 * (when NEXT_PUBLIC_GA_MEASUREMENT_ID is configured). Does not set custom tracking
 * cookies or block navigation.
 */
export function trackAffiliateClick(payload: AffiliateClickPayload): void {
  if (typeof window === "undefined") return;
  if (typeof window.gtag === "function") {
    window.gtag("event", "affiliate_outbound_click", {
      event_category: "affiliate",
      event_label: `${payload.brand} - ${payload.productName}`,
      product_id: payload.productId,
      merchant: payload.merchant,
      placement: payload.placement,
      transport_type: "beacon",
    });
  }
}
