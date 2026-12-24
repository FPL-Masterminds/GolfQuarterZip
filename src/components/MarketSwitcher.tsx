"use client";

import { usePathname, useRouter } from "next/navigation";
import { MARKET_COOKIE, MARKET_COOKIE_MAX_AGE, type PublicMarket } from "@/lib/market/types";
import { marketFromPathname } from "@/lib/market/types";
import { alternateMarketPath } from "@/lib/market/paths";
import { useMarket } from "@/lib/market/context";

function setMarketCookie(market: PublicMarket) {
  document.cookie = `${MARKET_COOKIE}=${market};path=/;max-age=${MARKET_COOKIE_MAX_AGE};SameSite=Lax`;
}

export function MarketSwitcher({ className = "" }: { className?: string }) {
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

  return (
    <div
      className={`inline-flex items-center rounded-sm border border-white/20 bg-white/5 text-[11px] font-mono uppercase tracking-[0.12em] ${className}`}
      role="group"
      aria-label="Choose site edition"
    >
      <button
        type="button"
        onClick={() => switchTo("UK")}
        className={`px-2.5 py-1 transition-colors ${
          pathMarket === "UK" ? "bg-white text-navy-950" : "text-paper-100/85 hover:text-white"
        }`}
        aria-pressed={pathMarket === "UK"}
      >
        <span aria-hidden>🇬🇧</span> UK
      </button>
      <button
        type="button"
        onClick={() => switchTo("US")}
        className={`px-2.5 py-1 transition-colors border-l border-white/15 ${
          pathMarket === "US" ? "bg-white text-navy-950" : "text-paper-100/85 hover:text-white"
        }`}
        aria-pressed={pathMarket === "US"}
      >
        <span aria-hidden>🇺🇸</span> US
      </button>
    </div>
  );
}