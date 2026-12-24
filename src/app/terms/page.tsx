import type { Metadata } from "next";
import TermsOfUsePage from "../terms-of-use/page";
import { hreflangAlternates } from "@/lib/market/seo";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: "Terms governing use of GolfQuarterZip.com, including affiliate links and editorial disclaimers.",
  alternates: {
    canonical: "/terms/",
    languages: hreflangAlternates("/terms/"),
  },
};

export default TermsOfUsePage;