import type { Metadata } from "next";
import TermsOfUsePage from "../../terms-of-use/page";
import { hreflangAlternates, marketCanonical } from "@/lib/market/seo";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: "Terms governing use of GolfQuarterZip.com, including affiliate links and editorial disclaimers (US edition).",
  alternates: {
    canonical: marketCanonical("/terms/", "US"),
    languages: hreflangAlternates("/terms/"),
  },
};

export default TermsOfUsePage;