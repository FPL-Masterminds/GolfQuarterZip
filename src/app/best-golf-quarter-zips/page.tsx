import { COMMERCIAL_PAGES } from "@/data/commercial-pages";
import { CommercialPage, buildCommercialMetadata } from "@/lib/market/commercial-page";
import { getRequestMarket } from "@/lib/market/server";

const config = COMMERCIAL_PAGES["best-golf-quarter-zips"];

export async function generateMetadata() {
  const market = await getRequestMarket();
  return buildCommercialMetadata(config, market);
}

export default function BestGolfQuarterZipsPage() {
  return <CommercialPage config={config} />;
}