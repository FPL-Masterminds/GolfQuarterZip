"use client";

import { ExternalLink } from "lucide-react";
import { trackAffiliateClick } from "@/lib/analytics";

interface AffiliateButtonProps {
  href: string;
  label: string;
  merchant: string;
  productId: string;
  productName: string;
  brand: string;
  placement: string;
  variant?: "primary" | "secondary" | "subtle";
  size?: "sm" | "md";
  fullWidth?: boolean;
}

export function AffiliateButton({
  href,
  label,
  merchant,
  productId,
  productName,
  brand,
  placement,
  variant = "primary",
  size = "md",
  fullWidth = false,
}: AffiliateButtonProps) {
  const baseStyles =
    "inline-flex items-center justify-center gap-1.5 font-medium transition-colors whitespace-nowrap";

  const sizeStyles =
    size === "sm" ? "px-3 py-1.5 text-xs" : "px-4 py-2.5 text-xs sm:text-sm";

  const variantStyles = {
    primary:
      "bg-fairway-700 text-white hover:bg-fairway-800 border border-fairway-700",
    secondary:
      "bg-white text-navy-900 hover:bg-paper-100 border border-navy-900/25 hover:border-navy-900",
    subtle:
      "bg-paper-100 text-navy-900 hover:bg-paper-200 border border-stone-200",
  }[variant];

  return (
    <a
      href={href}
      target="_blank"
      rel="sponsored noopener noreferrer"
      onClick={() =>
        trackAffiliateClick({
          productId,
          productName,
          brand,
          merchant,
          placement,
        })
      }
      className={`${baseStyles} ${sizeStyles} ${variantStyles} ${
        fullWidth ? "w-full" : ""
      }`}
    >
      <span>{label}</span>
      <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-80" aria-hidden="true" />
    </a>
  );
}
