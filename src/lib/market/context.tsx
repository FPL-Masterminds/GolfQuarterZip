"use client";

import { createContext, useContext } from "react";
import type { PublicMarket } from "@/lib/market/types";

const MarketContext = createContext<PublicMarket>("UK");

export function MarketProvider({
  market,
  children,
}: {
  market: PublicMarket;
  children: React.ReactNode;
}) {
  return <MarketContext.Provider value={market}>{children}</MarketContext.Provider>;
}

export function useMarket(): PublicMarket {
  return useContext(MarketContext);
}