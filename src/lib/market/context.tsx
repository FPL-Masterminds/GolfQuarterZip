"use client";

import { createContext, useContext, useEffect } from "react";
import { usePathname } from "next/navigation";
import { htmlLang } from "@/lib/market/locale";
import { marketFromPathname, type PublicMarket } from "@/lib/market/types";

const MarketContext = createContext<PublicMarket>("UK");

export function MarketProvider({
  market,
  children,
}: {
  market: PublicMarket;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const pathMarket = pathname ? marketFromPathname(pathname) : market;

  useEffect(() => {
    document.documentElement.lang = htmlLang(pathMarket);
  }, [pathMarket]);

  return <MarketContext.Provider value={pathMarket}>{children}</MarketContext.Provider>;
}

export function useMarket(): PublicMarket {
  return useContext(MarketContext);
}