import { headers } from "next/headers";
import type { PublicMarket } from "@/lib/market/types";
export async function getRequestMarket(): Promise<PublicMarket> {
  const headerList = await headers();
  const fromMiddleware = headerList.get("x-gqz-market");
  if (fromMiddleware === "US" || fromMiddleware === "UK") return fromMiddleware;
  return "UK";
}