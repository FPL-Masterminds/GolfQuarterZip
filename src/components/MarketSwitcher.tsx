"use client";

import { usePathname, useRouter } from "next/navigation";
import { MARKET_COOKIE, MARKET_COOKIE_MAX_AGE, type PublicMarket } from "@/lib/market/types";
import { marketFromPathname } from "@/lib/market/types";
import { alternateMarketPath } from "@/lib/market/paths";
import { useMarket } from "@/lib/market/context";

function setMarketCookie(market: PublicMarket) {
  document.cookie = `${MARKET_COOKIE}=${market};path=/;max-age=${MARKET_COOKIE_MAX_AGE};SameSite=Lax`;
}

type SwitcherVariant = "dark" | "light";

function segmentClasses(selected: boolean, variant: SwitcherVariant): string {
  const focus =
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fairway-500 focus-visible:ring-offset-2";
  const size = "min-h-[30px] min-w-[3.5rem] px-3 py-1.5 text-center select-none";

  if (variant === "light") {
    if (selected) {
      return `${size} ${focus} cursor-default bg-navy-950 text-white font-semibold shadow-sm ring-2 ring-navy-950/20 ring-inset`;
    }
    return `${size} ${focus} cursor-pointer bg-transparent text-navy-900/70 font-medium hover:bg-stone-200/80 hover:text-navy-950 active:bg-stone-300/80`;
  }

  if (selected) {
    return `${size} ${focus} ring-offset-navy-950 cursor-default bg-white text-navy-950 font-semibold shadow-md ring-2 ring-fairway-500/90`;
  }
  return `${size} ${focus} ring-offset-navy-950 cursor-pointer text-paper-100/80 font-medium hover:bg-white/15 hover:text-white active:bg-white/25`;
}

function shellClasses(variant: SwitcherVariant): string {
  if (variant === "light") {
    return "inline-flex items-center rounded-md border border-stone-300 bg-paper-50 p-0.5 text-[11px] font-mono uppercase tracking-[0.12em] shadow-sm";
  }
  return "inline-flex items-center rounded-md border border-white/25 bg-white/10 p-0.5 text-[11px] font-mono uppercase tracking-[0.12em] shadow-sm";
}

export function MarketSwitcher({
  className = "",
  variant = "dark",
}: {
  className?: string;
  variant?: SwitcherVariant;
}) {
  const pathname = usePathname() ?? "/";
  const router = useRouter();
  const active = useMarket();

  function switchTo(target: PublicMarket) {
    if (target === active) return;
    setMarketCookie(target);
    const next = alternateMarketPath(pathname, target);
    router.push(next);
  }

  const pathMarket = marketFromPathname(pathname);
  const isUk = pathMarket === "UK";
  const isUs = pathMarket === "US";

  return (
    <div className={`${shellClasses(variant)} ${className}`} role="group" aria-label="Choose site edition">
      <button
        type="button"
        onClick={() => switchTo("UK")}
        className={`rounded-[4px] transition-all ${segmentClasses(isUk, variant)}`}
        aria-pressed={isUk}
        aria-current={isUk ? "true" : undefined}
        title={isUk ? "UK edition (current)" : "Switch to UK edition"}
      >
        <span aria-hidden className="mr-1">
          🇬🇧
        </span>
        UK
      </button>
      <button
        type="button"
        onClick={() => switchTo("US")}
        className={`rounded-[4px] transition-all ${segmentClasses(isUs, variant)}`}
        aria-pressed={isUs}
        aria-current={isUs ? "true" : undefined}
        title={isUs ? "US edition (current)" : "Switch to US edition"}
      >
        <span aria-hidden className="mr-1">
          🇺🇸
        </span>
        US
      </button>
    </div>
  );
}