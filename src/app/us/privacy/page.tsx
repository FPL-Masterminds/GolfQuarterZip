import type { Metadata } from "next";
import PrivacyPolicyPage from "../../privacy-policy/page";
import { hreflangAlternates, marketCanonical } from "@/lib/market/seo";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How GolfQuarterZip.com handles minimal site analytics, outbound affiliate clicks, cookies, and reader privacy (US edition).",
  alternates: {
    canonical: marketCanonical("/privacy/", "US"),
    languages: hreflangAlternates("/privacy/"),
  },
};

export default PrivacyPolicyPage;