import type { AffiliateMerchant } from "@/config/affiliates";

export type MarketPriceKind = "amazon" | "msrp" | "rrp" | "unverified";

export interface MarketPricePresentation {
  formatted: string | null;
  qualifier: "RRP" | "MSRP" | "Amazon" | null;
  /** True when a researched figure is available for this market. */
  verified: boolean;
  /** Manufacturer reference MSRP/RRP — shown but not treated as live commerce. */
  referenceOnly?: boolean;
  /** Distinguishes Amazon selling prices from manufacturer reference prices. */
  kind?: MarketPriceKind;
  currency: "GBP" | "USD" | null;
  amount: number | null;
}

export interface ProductEditorialSlice {
  shortSummary: string;
  bestFor: string;
  editorialAssessment: string;
  pros: string[];
  cons: string[];
}

export type GarmentSilhouette =
  | "classic"
  | "tailored"
  | "fleece"
  | "half-sleeve"
  | "womens-athletic"
  | "womens-thermal";

export type GarmentWeave =
  | "loop-terry"
  | "interlock"
  | "grid-fleece"
  | "smooth-knit"
  | "brushed-thermal"
  | "seam-sealed";

export interface ProductColorway {
  name: string;
  hex: string;
  trimHex?: string;
}

export interface ProductRecord {
  id: string;
  slug: string;
  brandSlug: string;
  brandName: string;
  name: string;
  styleCode?: string;
  gender: "men" | "women" | "junior";
  weightClass:
    | "Lightweight"
    | "Midweight"
    | "Thermal / Cold Weather"
    | "Waterproof Shell";
  warmthRating: 1 | 2 | 3 | 4 | 5;
  temperatureRange: string;
  weatherProtection:
    | "Breathable Knit"
    | "UPF 50+ Sun"
    | "Water-Repellent (DWR)"
    | "Wind & Water Resistant"
    | "15,000mm Waterproof";
  msrpUsd: number;
  /** Canonical US manufacturer MSRP from seed/editorial; not overwritten by UK GBP imports. */
  referenceMsrpUsd?: number;
  msrpLabel: string;
  editorialByMarket?: {
    uk?: Partial<ProductEditorialSlice>;
    us?: Partial<ProductEditorialSlice>;
  };
  /** Set only when a published price is in pounds. Existing records stay in dollars. */
  priceCurrency?: "USD" | "GBP";
  /** Resolved at read time for the active market (never converted across currencies). */
  marketPrice?: MarketPricePresentation;
  priceTier: "Budget" | "Mid-Tier" | "Premium" | "Technical Luxury";
  fabricComposition: string;
  fitProfile: string;
  sizeRun: string;
  careInstructions: string;
  colorways: ProductColorway[];
  garmentVisual: {
    silhouette: GarmentSilhouette;
    weave: GarmentWeave;
    zipStyle: "exposed-metal" | "hidden-placket" | "aquaguard" | "contrast-zip";
    hasChestPocket?: boolean;
    hasSidePockets?: boolean;
  };
  /**
   * Populate with an authorized image URL returned by CJ Affiliate, Impact, Awin,
   * Amazon Creators API, or brand press kit. When omitted, the UI renders our
   * interactive Technical Garment Spec Plate to maintain strict licensing compliance.
   */
  authorizedImageUrl?: string;
  /** Set at read time from the database imageSource column (not stored in seed JSON). */
  catalogImageSource?: string;
  editorialDistinction?: string;
  bestFor: string;
  shortSummary: string;
  manufacturerSpecs: string[];
  buyerObservations: string[];
  editorialAssessment: string;
  pros: string[];
  cons: string[];
  categories: string[];
  featured: boolean;
  lastVerifiedDate: string;
  affiliateLinks: {
    direct: {
      merchant: AffiliateMerchant;
      url: string;
    };
    amazon: {
      asin?: string;
      searchQuery: string;
      market?: "US" | "UK" | "CA";
      /** Stored Associates link. Used only when present, so existing links stay unchanged. */
      affiliateUrl?: string;
    };
    retailer?: {
      merchant: AffiliateMerchant;
      url: string;
    };
  };
  alternativeSlugs: string[];
}

export const PRODUCTS: ProductRecord[] = [
  {
    id: "pm-perth-me0ek40",
    slug: "peter-millar-perth-performance-quarter-zip",
    brandSlug: "peter-millar",
    brandName: "Peter Millar",
    name: "Perth Performance Quarter-Zip",
    styleCode: "ME0EK40",
    gender: "men",
    weightClass: "Midweight",
    warmthRating: 3,
    temperatureRange: "50°F – 66°F",
    weatherProtection: "UPF 50+ Sun",
    msrpUsd: 145,
    msrpLabel: "$145 MSRP",
    priceTier: "Premium",
    fabricComposition: "89% microfiber polyester / 11% spandex French loop terry",
    fitProfile: "Classic Fit (roomy enough to layer comfortably over a golf polo)",
    sizeRun: "S – 2XL (select core colors to 4XL)",
    careInstructions: "Machine wash cold with like colors; tumble dry low. Do not iron or dry clean.",
    colorways: [
      { name: "Navy", hex: "#1B2A41", trimHex: "#2F4566" },
      { name: "British Grey", hex: "#767A80", trimHex: "#55595E" },
      { name: "Iron", hex: "#383C42", trimHex: "#535861" },
      { name: "Black", hex: "#1B1D21", trimHex: "#32363D" },
      { name: "Cottage Blue", hex: "#5A7EA3", trimHex: "#3C5C7D" },
    ],
    garmentVisual: {
      silhouette: "classic",
      weave: "loop-terry",
      zipStyle: "exposed-metal",
    },
    editorialDistinction: "Best Overall",
    bestFor: "Four-season club golfers wanting one versatile layer for course, travel, and dinner",
    shortSummary:
      "The reference American private-club quarter-zip: smooth outside, loop-terry soft inside, four-way stretch, and UPF 50+ coverage.",
    manufacturerSpecs: [
      "89% microfiber polyester / 11% spandex stretch French loop terry fabric",
      "Two-yarn moisture-wicking construction with UPF 50+ sun protection",
      "Four-way stretch with banded cuffs and banded bottom hem",
      "Mock stand collar with tonal Peter Millar crown seal logo on back yoke",
      "Classic Fit cut engineered to layer cleanly over standard golf polos",
    ],
    buyerObservations: [
      "Widely praised across 400+ retailer reviews for wrinkle resistance in carry-on luggage and consistent day-long comfort.",
      "Recurring fit note on r/golf and brand reviews: Classic Fit runs slightly generous compared to athletic brands—trimmer golfers often prefer sizing down or moving to the Crown Crafted Stealth.",
      "A small number of reviews mention slight sizing variance between solid and patterned/mélange Perth runs.",
    ],
    editorialAssessment:
      "At $145 MSRP, the Perth is not a budget layer, nor is it built for freezing wind or rain. Where it earns our Best Overall distinction is sheer wear-frequency: its 89/11 loop terry hits the exact middle ground between flimsy jersey tops and bulky fleece, working nine months of the year on the course and effortlessly in business-casual settings.",
    pros: [
      "Balanced four-season loop terry weight layers smoothly over polos without bulk",
      "UPF 50+ sun protection and quick-drying two-yarn wicking",
      "Polished clubhouse aesthetic with minimal external branding",
      "Easy-care machine washable fabric resists travel creasing",
    ],
    cons: [
      "$145 MSRP puts it firmly in the premium tier",
      "Classic Fit can feel slightly boxy on slim frames",
      "No water-repellent coating for damp or rainy rounds",
    ],
    categories: ["best-overall", "mens", "premium"],
    featured: true,
    lastVerifiedDate: "2026-12-22",
    affiliateLinks: {
      direct: {
        merchant: "peter-millar",
        url: "https://www.petermillar.com/p/perth-performance-quarter-zip/me0ek40.html",
      },
      amazon: {
        searchQuery: "Peter Millar Perth Performance Quarter Zip Mens Golf",
      },
      retailer: {
        merchant: "pga-tour-superstore",
        url: "https://www.pgatoursuperstore.com/search?q=Peter+Millar+Perth+Quarter+Zip",
      },
    },
    alternativeSlugs: [
      "peter-millar-stealth-performance-quarter-zip",
      "travismathew-cloud-quarter-zip-2-0",
      "footjoy-thermoseries-textured-half-zip",
    ],
  },
  {
    id: "pm-stealth-me0xk60",
    slug: "peter-millar-stealth-performance-quarter-zip",
    brandSlug: "peter-millar",
    brandName: "Peter Millar",
    name: "Stealth Performance Quarter-Zip (Crown Crafted)",
    styleCode: "ME0XK60",
    gender: "men",
    weightClass: "Lightweight",
    warmthRating: 2,
    temperatureRange: "58°F – 72°F",
    weatherProtection: "UPF 50+ Sun",
    msrpUsd: 148,
    msrpLabel: "$148 MSRP",
    priceTier: "Premium",
    fabricComposition: "92% polyester / 8% spandex lightweight performance knit",
    fitProfile: "Tailored Fit (trimmer sleeves, chest, and waist; slightly shorter length)",
    sizeRun: "S – XXL",
    careInstructions: "Machine wash cold with like colors; tumble dry low. Do not iron or dry clean.",
    colorways: [
      { name: "Blue Frost", hex: "#8FA8BD", trimHex: "#627C94" },
      { name: "Grey Mist", hex: "#9BA0A6", trimHex: "#6E737A" },
      { name: "Navy", hex: "#162438", trimHex: "#2A3E59" },
      { name: "Black", hex: "#1C1E22", trimHex: "#363A42" },
    ],
    garmentVisual: {
      silhouette: "tailored",
      weave: "smooth-knit",
      zipStyle: "hidden-placket",
    },
    editorialDistinction: "Best Lightweight Premium",
    bestFor: "Athletic or slim golfers seeking an ultra-light, tailored spring/summer layer",
    shortSummary:
      "Peter Millar's sleekest, lightest performance quarter-zip—built in the trimmer Crown Crafted block with a covered zip closure.",
    manufacturerSpecs: [
      "92% polyester / 8% spandex especially lightweight performance weave",
      "Crown Crafted Tailored Fit: trimmer sleeve, shoulder, chest, and waist profile",
      "Four-way stretch, moisture-wicking, UPF 50+ sun protection, and antimicrobial properties",
      "Covered zipper closure with subtly banded sleeves and bottom hem",
    ],
    buyerObservations: [
      "Holds 4.3/5 across 279 reviews on petermillar.com with 84% reviewer recommendation.",
      "Buyers consistently praise its featherweight packability and sharp untucked drape compared to roomier golf pullovers.",
      "Critical buyer feedback occasionally points out that the subtly elastic bottom hem can catch above the belt when raising the arms on taller builds.",
    ],
    editorialAssessment:
      "If you admire Peter Millar's build quality and clean styling but find the Perth's Classic Fit too full in the torso, the Stealth solves that problem immediately. Its covered zip placket and lightweight 92/8 fabric make it ideal for warm climates, coastal morning tee times, and golfers who want zero excess fabric around the lead arm.",
    pros: [
      "Trimmer Crown Crafted Tailored Fit avoids excess fabric billowing during the swing",
      "Exceptionally lightweight and easy to stash in a carry bag side pocket",
      "Covered zipper closure creates a refined, minimalist front profile",
      "UPF 50+ plus antimicrobial treatment for warm walking rounds",
    ],
    cons: [
      "$148 MSRP is steep for a thin lightweight layer",
      "Too light to wear alone below ~55°F without a base layer or vest",
      "Slightly shorter body length and banded hem may ride up on very tall frames",
    ],
    categories: ["best-overall", "mens", "premium", "lightweight"],
    featured: true,
    lastVerifiedDate: "2026-12-22",
    affiliateLinks: {
      direct: {
        merchant: "peter-millar",
        url: "https://www.petermillar.com/p/stealth-performance-quarter-zip/me0xk60.html",
      },
      amazon: {
        searchQuery: "Peter Millar Stealth Performance Quarter Zip",
      },
      retailer: {
        merchant: "pga-tour-superstore",
        url: "https://www.pgatoursuperstore.com/search?q=Peter+Millar+Stealth+Quarter+Zip",
      },
    },
    alternativeSlugs: [
      "peter-millar-perth-performance-quarter-zip",
      "puma-cloudspun-tech-quarter-zip",
      "adidas-ultimate365-classic-quarter-zip",
    ],
  },
  {
    id: "fj-thermoseries-031dor",
    slug: "footjoy-thermoseries-textured-half-zip",
    brandSlug: "footjoy",
    brandName: "FootJoy",
    name: "ThermoSeries Textured Half-Zip Pullover",
    styleCode: "031DOR",
    gender: "men",
    weightClass: "Thermal / Cold Weather",
    warmthRating: 5,
    temperatureRange: "38°F – 54°F",
    weatherProtection: "Water-Repellent (DWR)",
    msrpUsd: 125,
    msrpLabel: "$125 MSRP",
    priceTier: "Premium",
    fabricComposition: "95% polyester / 5% elastane brushed-back thermal fabric",
    fitProfile: "Traditional FootJoy Golf Fit (engineered to layer over base layers and polos)",
    sizeRun: "S – 3XL",
    careInstructions: "Machine wash cold gentle cycle; tumble dry low; avoid fabric softeners.",
    colorways: [
      { name: "Navy", hex: "#1B293F", trimHex: "#314666" },
      { name: "Black", hex: "#1D1F23", trimHex: "#353942" },
      { name: "Grey", hex: "#6B7078", trimHex: "#494D54" },
      { name: "Mist", hex: "#B9C0C7", trimHex: "#879099" },
    ],
    garmentVisual: {
      silhouette: "fleece",
      weave: "brushed-thermal",
      zipStyle: "exposed-metal",
      hasChestPocket: true,
    },
    editorialDistinction: "Best for Cold Weather",
    bestFor: "Dedicated autumn and winter golfers needing maximum thermal warmth plus a scorecard pocket",
    shortSummary:
      "FootJoy's warmest half-zip midlayer—combining a brushed thermal interior, water-resistant outer finish, and a protected chest scorecard pocket.",
    manufacturerSpecs: [
      "95% polyester / 5% elastane brushed-back thermal knit rated Maximum Warmth by FootJoy",
      "Water-resistant mid-weight outer layer design (note: rated Not Wind Resistant by FJ)",
      "Protected zippered chest pocket sized specifically for a golf scorecard",
      "Structured stand collar, anti-microbial odor-inhibiting finish, and moisture-wicking fabric",
    ],
    buyerObservations: [
      "FootJoy staff Q&A confirms sizing runs comparable to other FootJoy men's pullovers (slightly generous compared to slim European cuts).",
      "Golfers who play late-fall and early-spring rounds value FootJoy's clear layer ratings and unrestricted shoulder turn.",
    ],
    editorialAssessment:
      "FootJoy deserves credit for publishing transparent performance ratings instead of vague marketing claims: the ThermoSeries Textured Half-Zip delivers Maximum Warmth and water resistance at $125, while honestly noting it is not windproof. Pair it under a lightweight wind vest on gusty 42°F mornings for a remarkably quiet, mobile winter setup.",
    pros: [
      "Brushed-back interior delivers serious cold-weather warmth without heavy sweater stiffness",
      "Protected chest pocket keeps scorecards or yardage notes dry and accessible",
      "Water-resistant treatment handles morning dew and passing mist",
      "Extended size availability up to 3XL",
    ],
    cons: [
      "Rated Not Wind Resistant by FootJoy—needs a wind vest or shell in high gusts",
      "Too warm for mild rounds above ~60°F",
      "Visibly sporty FJ collar/back branding is less subtle off the course than Peter Millar",
    ],
    categories: ["best-overall", "mens", "premium", "winter"],
    featured: true,
    lastVerifiedDate: "2026-12-22",
    affiliateLinks: {
      direct: {
        merchant: "footjoy",
        url: "https://www.footjoy.com/product/men/apparel-men/apparel-men-basemidlayers/thermoseries-textured-half-zip-pullover/031DOR.html",
      },
      amazon: {
        searchQuery: "FootJoy ThermoSeries Half Zip Golf Pullover Mens",
      },
      retailer: {
        merchant: "tgw",
        url: "https://www.tgw.com/search?q=FootJoy+ThermoSeries",
      },
    },
    alternativeSlugs: [
      "galvin-green-drake-insula-half-zip",
      "under-armour-sweaterfleece-quarter-zip",
      "under-armour-drive-midlayer-mens",
    ],
  },
  {
    id: "fj-womens-thermoseries-30689",
    slug: "footjoy-womens-thermoseries-quarter-zip-midlayer",
    brandSlug: "footjoy",
    brandName: "FootJoy",
    name: "Women's 1/4 Zip ThermoSeries Midlayer",
    styleCode: "30689",
    gender: "women",
    weightClass: "Thermal / Cold Weather",
    warmthRating: 5,
    temperatureRange: "40°F – 55°F",
    weatherProtection: "Wind & Water Resistant",
    msrpUsd: 125,
    msrpLabel: "$125 MSRP",
    priceTier: "Premium",
    fabricComposition: "92% polyester / 8% elastane thermal midlayer fabric",
    fitProfile: "Regular Women's Layering Fit (accommodates a thermal base layer underneath)",
    sizeRun: "XS – 2XL",
    careInstructions: "Machine wash cold gentle cycle; tumble dry low.",
    colorways: [
      { name: "Charcoal Heathered", hex: "#4D525A", trimHex: "#31353B" },
      { name: "Blue", hex: "#2E4D73", trimHex: "#1E3450" },
    ],
    garmentVisual: {
      silhouette: "womens-thermal",
      weave: "brushed-thermal",
      zipStyle: "exposed-metal",
      hasSidePockets: true,
    },
    editorialDistinction: "Best Cold-Weather Women's",
    bestFor: "Women golfers playing crisp 40°F–55°F rounds who want wind resistance and hand pockets",
    shortSummary:
      "A genuine cold-weather women's midlayer rated Maximum Warmth, Wind Resistant, and Water Resistant—with side hand-warmer pockets.",
    manufacturerSpecs: [
      "92% polyester / 8% elastane mid-weight thermal knit",
      "Official FootJoy ratings: Maximum Warmth, Water Resistant, and Wind Resistant",
      "Integrated side pockets for hand warmth between shots",
      "Moisture-wicking finish and pullover 1/4-zip venting design",
    ],
    buyerObservations: [
      "Verified FootJoy buyer feedback highlights playing comfortably at 40°F layered between a base top and outer jacket with zero bulk.",
      "Limited color selection (Charcoal Heathered and Blue) compared to warmer-weather fashion tops.",
    ],
    editorialAssessment:
      "Most women's golf pullovers stop at thin sun shirts or decorative sweaters. FootJoy builds the Women's ThermoSeries 1/4 Zip with real technical weather specs—combining wind resistance, water resistance, 8% elastane swing stretch, and hand-warmer pockets so women don't have to sacrifice warmth for mobility.",
    pros: [
      "Rare women's golf midlayer rated both Wind Resistant and Water Resistant",
      "Side hand pockets keep fingers warm while walking between shots",
      "8% elastane prevents tightness across shoulders during full swings",
      "Broad XS–2XL women's size range",
    ],
    cons: [
      "Only two core colorways available in current stock",
      "$125 MSRP is an investment piece",
      "Popular sizes frequently sell out late in fall/winter",
    ],
    categories: ["best-overall", "womens", "premium", "winter"],
    featured: true,
    lastVerifiedDate: "2026-12-22",
    affiliateLinks: {
      direct: {
        merchant: "footjoy",
        url: "https://www.footjoy.com/product/apparel/1-4-zip-thermoseries-midlayer/066PIN.html",
      },
      amazon: {
        searchQuery: "FootJoy Womens ThermoSeries 1/4 Zip Golf Midlayer",
      },
      retailer: {
        merchant: "pga-tour-superstore",
        url: "https://www.pgatoursuperstore.com/search?q=FootJoy+Womens+ThermoSeries",
      },
    },
    alternativeSlugs: [
      "under-armour-drive-midlayer-womens",
      "nike-victory-womens-dri-fit-quarter-zip",
      "adidas-womens-ultimate365-textured-quarter-zip",
    ],
  },
  {
    id: "nike-victory-mens-fd5837",
    slug: "nike-victory-dri-fit-mens-half-zip",
    brandSlug: "nike",
    brandName: "Nike Golf",
    name: "Victory Dri-FIT Men's 1/2-Zip Golf Top",
    styleCode: "FD5837",
    gender: "men",
    weightClass: "Lightweight",
    warmthRating: 2,
    temperatureRange: "55°F – 70°F",
    weatherProtection: "Breathable Knit",
    msrpUsd: 100,
    msrpLabel: "$100 MSRP",
    priceTier: "Mid-Tier",
    fabricComposition: "91% polyester / 9% elastane (at least 75% recycled polyester fibers)",
    fitProfile: "Standard / Relaxed Fit (runs slightly generous and longer in body)",
    sizeRun: "XS – 2XL",
    careInstructions: "Machine wash cold; tumble dry low.",
    colorways: [
      { name: "Black / White", hex: "#1B1D21", trimHex: "#E8E8E8" },
      { name: "Game Royal", hex: "#1E4C9A", trimHex: "#FFFFFF" },
      { name: "Obsidian Navy", hex: "#182438", trimHex: "#415475" },
      { name: "White / Black", hex: "#F2F1ED", trimHex: "#1B1D21" },
    ],
    garmentVisual: {
      silhouette: "classic",
      weave: "smooth-knit",
      zipStyle: "exposed-metal",
    },
    editorialDistinction: "Best Athletic Everyday",
    bestFor: "Golfers who want a breathable, sweat-wicking athletic pullover for range sessions and mild rounds",
    shortSummary:
      "Nike's flagship lightweight 4-way stretch golf pullover made with 75%+ recycled Dri-FIT fibers and an easy-venting collar.",
    manufacturerSpecs: [
      "91% polyester / 9% elastane 4-way stretch double-knit fabric",
      "Constructed with at least 75% recycled polyester fibers",
      "Nike Dri-FIT sweat-wicking technology for rapid evaporation",
      "Modern notched collar design with easy on/off 1/2-zip placket",
    ],
    buyerObservations: [
      "Frequently praised for next-to-skin softness and breathability during brisk walking rounds.",
      "Multiple independent and retail reviews note that the Victory fits slightly large/long—golfers preferring an athletic taper often size down.",
    ],
    editorialAssessment:
      "The Nike Victory Dri-FIT is a reliable, fuss-free workhorse for spring and early-fall tee times. Its 91/9 stretch knit moves silently through impact and vents heat better than thicker double-knits, though golfers seeking wind protection or a trim European cut should cross-shop adidas Ultimate365 or UA Drive.",
    pros: [
      "Breathable Dri-FIT knit manages sweat well on humid walking rounds",
      "75%+ recycled polyester construction with smooth 4-way stretch",
      "Notched collar sits comfortably over a polo collar without bunching",
      "Frequently discounted below its $100 MSRP at Nike and golf retailers",
    ],
    cons: [
      "Runs slightly loose and long—sizing can be tricky for shorter or slimmer builds",
      "Offers minimal wind blocking or drizzle resistance",
    ],
    categories: ["mens", "lightweight"],
    featured: false,
    lastVerifiedDate: "2026-12-22",
    affiliateLinks: {
      direct: {
        merchant: "nike",
        url: "https://www.nike.com/w/golf-hoodies-and-pullovers-23q9wz6rive",
      },
      amazon: {
        searchQuery: "Nike Dri-FIT Victory Mens Golf 1/2 Zip Top",
      },
      retailer: {
        merchant: "pga-tour-superstore",
        url: "https://www.pgatoursuperstore.com/nike-victory-dri-fit-quarter-zip/2000000045927.html",
      },
    },
    alternativeSlugs: [
      "adidas-ultimate365-classic-quarter-zip",
      "under-armour-drive-midlayer-mens",
      "puma-cloudspun-tech-quarter-zip",
    ],
  },
  {
    id: "nike-victory-womens-hf6586",
    slug: "nike-victory-womens-dri-fit-quarter-zip",
    brandSlug: "nike",
    brandName: "Nike Golf",
    name: "Victory Women's Dri-FIT 1/4-Zip Golf Top",
    styleCode: "HF6586",
    gender: "women",
    weightClass: "Lightweight",
    warmthRating: 1,
    temperatureRange: "60°F – 85°F (Sun & Cool-Start Layer)",
    weatherProtection: "UPF 50+ Sun",
    msrpUsd: 80,
    msrpLabel: "$80 MSRP",
    priceTier: "Mid-Tier",
    fabricComposition: "84% polyester / 16% spandex soft stretch jersey",
    fitProfile: "Standard Fit (easy and traditional; slight room over sleeveless polos)",
    sizeRun: "XS (0–2) – XXL (20–22)",
    careInstructions: "Machine wash cold; tumble dry low.",
    colorways: [
      { name: "Black / White", hex: "#1B1D21", trimHex: "#F4F4F4" },
      { name: "Energy / White", hex: "#386655", trimHex: "#F4F4F4" },
      { name: "Thunder Blue", hex: "#2A4159", trimHex: "#E8EDF2" },
    ],
    garmentVisual: {
      silhouette: "womens-athletic",
      weave: "smooth-knit",
      zipStyle: "contrast-zip",
    },
    editorialDistinction: "Best Lightweight Women's",
    bestFor: "Women seeking an ultra-breathable, high-stretch UV quarter-zip for sunny or mild morning rounds",
    shortSummary:
      "High-spandex (16%) soft jersey Dri-FIT quarter-zip with side hem vents, breathable UV coverage, and wide XS–XXL sizing.",
    manufacturerSpecs: [
      "84% polyester / 16% spandex soft stretch jersey fabric",
      "Nike Dri-FIT sweat-wicking technology plus UV coverage",
      "1/4-zip placket for instant airflow adjustment",
      "Side hem vents engineered for unrestricted hip rotation",
    ],
    buyerObservations: [
      "4.8/5 rating on Nike.com; buyers highlight staying cool even in warm desert golf conditions.",
      "Verified buyer note from Nov 2026 mentions it runs slightly large—consider sizing down if between sizes.",
    ],
    editorialAssessment:
      "With 16% spandex and notched side vents, the Nike Victory Women's 1/4-Zip solves the two biggest complaints women have about golf pullovers: tight upper-back pull and hip bunching at address. At $80 MSRP it shines from spring through summer sun rounds, though chilly autumn mornings require the heavier UA Drive or FootJoy ThermoSeries.",
    pros: [
      "Generous 16% spandex jersey delivers effortless shoulder and waist stretch",
      "Breathable enough for sunny warm-weather UV protection",
      "Side hem vents prevent riding up over skorts or golf pants",
      "Accessible $80 MSRP with inclusive XS–XXL US sizing",
    ],
    cons: [
      "Too thin for cold rounds below ~58°F without additional layers",
      "Runs slightly roomy—smaller sizes sell out quickly",
    ],
    categories: ["best-overall", "womens", "lightweight", "affordable"],
    featured: true,
    lastVerifiedDate: "2026-12-22",
    affiliateLinks: {
      direct: {
        merchant: "nike",
        url: "https://www.nike.com/t/victory-womens-dri-fit-1-4-zip-golf-top-X6vqfQ/HF6586-300",
      },
      amazon: {
        searchQuery: "Nike Victory Womens Dri-FIT 1/4 Zip Golf Top",
      },
      retailer: {
        merchant: "pga-tour-superstore",
        url: "https://www.pgatoursuperstore.com/search?q=Nike+Womens+Victory+1%2F4+Zip",
      },
    },
    alternativeSlugs: [
      "under-armour-drive-midlayer-womens",
      "adidas-womens-ultimate365-textured-quarter-zip",
      "callaway-womens-quarter-zip-pullover",
    ],
  },
  {
    id: "adidas-u365-classic-jl5321",
    slug: "adidas-ultimate365-classic-quarter-zip",
    brandSlug: "adidas",
    brandName: "adidas Golf",
    name: "Ultimate365 Classic Quarter-Zip",
    styleCode: "JL5321",
    gender: "men",
    weightClass: "Midweight",
    warmthRating: 3,
    temperatureRange: "48°F – 65°F",
    weatherProtection: "Breathable Knit",
    msrpUsd: 100,
    msrpLabel: "$100 MSRP (often discounted)",
    priceTier: "Mid-Tier",
    fabricComposition: "79% recycled polyester / 21% spandex interlock",
    fitProfile: "Regular Fit (structured shoulders, balanced athletic torso)",
    sizeRun: "XS – 3XL",
    careInstructions:
      "Machine wash cold with fasteners closed; tumble dry low; do not use fabric softener.",
    colorways: [
      { name: "Black", hex: "#1B1D21", trimHex: "#31353D" },
      { name: "Collegiate Navy", hex: "#1B2E4B", trimHex: "#2F4A73" },
      { name: "Collegiate Green", hex: "#1E4635", trimHex: "#2F664E" },
      { name: "Collegiate Burgundy", hex: "#5A2431", trimHex: "#7D3748" },
      { name: "Crystal Sky", hex: "#94B3C9", trimHex: "#6D8FA8" },
      { name: "White", hex: "#F2F1EC", trimHex: "#D1CEC5" },
    ],
    garmentVisual: {
      silhouette: "classic",
      weave: "interlock",
      zipStyle: "exposed-metal",
    },
    editorialDistinction: "Best High-Stretch Mid-Tier",
    bestFor: "Regular golfers wanting maximum elastane recovery and crisp athletic styling under $100",
    shortSummary:
      "Structured recycled interlock knit with an unusually high 21% spandex content for snappy stretch recovery and clean all-season versatility.",
    manufacturerSpecs: [
      "79% recycled polyester / 21% spandex smooth interlock fabric",
      "Regular fit designed for year-round layering over golf polos",
      "Structured stand-up collar helps trap warmth when zipped",
      "Six classic course-ready colorways from XS through 3XL",
    ],
    buyerObservations: [
      "Frequently highlighted for holding its shape wash after wash thanks to the 21% spandex interlock.",
      "Regularly discounted to $50–$65 during adidas seasonal sales, dramatically improving value versus $145 luxury pullovers.",
    ],
    editorialAssessment:
      "Most mid-tier quarter-zips stop at 8%–12% elastane. By pushing spandex to 21% inside a smooth recycled interlock, adidas built a pullover that feels substantial, drapes cleanly without clinging, and snaps right back after 18 holes of full swings. Watch seasonal color sales and it becomes one of the sharpest values in golf.",
    pros: [
      "21% spandex interlock offers top-tier mobility and shape retention",
      "Clean, minimal branding works well on strict private courses",
      "Recycled polyester fiber construction across XS–3XL",
      "Frequent retailer markdowns bring real-world pricing well under MSRP",
    ],
    cons: [
      "Standard Classic version lacks a DWR water-repellent finish (look for the DWR variant for rain)",
      "Popular core colors like Black sell out fast during 40%–50% sales",
    ],
    categories: ["best-overall", "mens"],
    featured: true,
    lastVerifiedDate: "2026-12-22",
    affiliateLinks: {
      direct: {
        merchant: "adidas",
        url: "https://www.adidas.com/us/ultimate365-classic-quarter-zip/JL5321.html",
      },
      amazon: {
        searchQuery: "adidas Ultimate365 Classic Quarter Zip Golf Mens",
      },
      retailer: {
        merchant: "pga-tour-superstore",
        url: "https://www.pgatoursuperstore.com/search?q=adidas+Ultimate365+Classic+Quarter+Zip",
      },
    },
    alternativeSlugs: [
      "nike-victory-dri-fit-mens-half-zip",
      "under-armour-drive-midlayer-mens",
      "puma-cloudspun-tech-quarter-zip",
    ],
  },
  {
    id: "adidas-lightweight-upf",
    slug: "adidas-lightweight-upf-golf-quarter-zip",
    brandSlug: "adidas",
    brandName: "adidas Golf",
    name: "Lightweight UPF Men's Golf Quarter-Zip",
    styleCode: "AD-LW-QZ",
    gender: "men",
    weightClass: "Lightweight",
    warmthRating: 2,
    temperatureRange: "58°F – 74°F",
    weatherProtection: "UPF 50+ Sun",
    msrpUsd: 70,
    msrpLabel: "$70 MSRP",
    priceTier: "Budget",
    fabricComposition: "100% recycled polyester lightweight double-knit",
    fitProfile: "Regular Fit (comfortable layering cut with self-fabric cuffs)",
    sizeRun: "S – XXL",
    careInstructions: "Machine wash cold; tumble dry low; do not bleach or dry clean.",
    colorways: [
      { name: "Collegiate Navy", hex: "#1B2E4B", trimHex: "#3E5D8A" },
      { name: "Black", hex: "#1E2024", trimHex: "#444850" },
      { name: "Blue", hex: "#3B6694", trimHex: "#26486B" },
      { name: "Heather Grey", hex: "#8B9096", trimHex: "#62676E" },
    ],
    garmentVisual: {
      silhouette: "classic",
      weave: "smooth-knit",
      zipStyle: "exposed-metal",
    },
    editorialDistinction: "Best Value Lightweight",
    bestFor: "Budget-minded golfers needing a packable major-brand lightweight quarter-zip under $70",
    shortSummary:
      "Soft 100% recycled double-knit pullover with contrast inner collar and easy bag packability—often found for $42–$55 at US retailers.",
    manufacturerSpecs: [
      "100% recycled polyester lightweight double-knit fabric",
      "Half-zip / quarter-zip stand-up collar with contrast inner collar detail",
      "Self-fabric cuffs and hem for clean drape",
      "Regular fit designed for cool morning starts and mild shoulder seasons",
    ],
    buyerObservations: [
      "Widely stocked at PGA TOUR Superstore and Golf Discount with frequent seasonal reductions down to $35–$45.",
      "Because it contains 0% elastane, stretch comes from the double-knit weave itself rather than spandex bounce.",
    ],
    editorialAssessment:
      "At $70 MSRP—and routinely $42–$55 on promotion—the adidas Lightweight UPF Quarter-Zip is the cleanest entry point into major-brand golf layering. You trade away the spandex snap of the Ultimate365 Classic, but for a lightweight pullover that lives in the side pocket of your golf bag for breezy twilight holes, it is tough to beat.",
    pros: [
      "Low $70 MSRP with frequent sub-$50 retailer pricing",
      "100% recycled double-knit packs small in a stand bag",
      "Clean, subtle styling suitable for any public or private dress code",
    ],
    cons: [
      "No elastane/spandex—less four-way recovery than Ultimate365 or PUMA CLOUDSPUN",
      "Minimal insulation below 55°F",
    ],
    categories: ["affordable", "mens", "lightweight"],
    featured: false,
    lastVerifiedDate: "2026-12-22",
    affiliateLinks: {
      direct: {
        merchant: "adidas",
        url: "https://www.adidas.com/us/men-golf-quarter_zip",
      },
      amazon: {
        searchQuery: "adidas Lightweight Mens Golf Quarter Zip Pullover",
      },
      retailer: {
        merchant: "pga-tour-superstore",
        url: "https://www.pgatoursuperstore.com/lightweight-mens-golf-quarter-zip/2000000058451.html",
      },
    },
    alternativeSlugs: [
      "callaway-lightweight-quarter-zip-pullover",
      "maelreg-lightweight-golf-quarter-zip",
      "adidas-ultimate365-classic-quarter-zip",
    ],
  },
  {
    id: "adidas-womens-u365-a1002",
    slug: "adidas-womens-ultimate365-textured-quarter-zip",
    brandSlug: "adidas",
    brandName: "adidas Golf",
    name: "Women's Ultimate365 Textured 1/4-Zip Pullover",
    styleCode: "A1002",
    gender: "women",
    weightClass: "Lightweight",
    warmthRating: 2,
    temperatureRange: "54°F – 68°F",
    weatherProtection: "Breathable Knit",
    msrpUsd: 75,
    msrpLabel: "$75 MSRP",
    priceTier: "Budget",
    fabricComposition: "Recycled double-knit polyester / elastane stretch blend",
    fitProfile: "Regular Women's Fit (tailored athletic drape, XS–2XL)",
    sizeRun: "XS – 2XL",
    careInstructions: "Machine wash cold; tumble dry low; avoid fabric softeners.",
    colorways: [
      { name: "Collegiate Navy", hex: "#1B2E4B", trimHex: "#314D75" },
      { name: "Black", hex: "#1C1E22", trimHex: "#3B3F47" },
      { name: "Wonder Alumina", hex: "#D9D2C5", trimHex: "#B5AC9D" },
      { name: "Dusky Petrol", hex: "#38565E", trimHex: "#243B42" },
      { name: "White", hex: "#F4F3EE", trimHex: "#D4D1C7" },
    ],
    garmentVisual: {
      silhouette: "womens-athletic",
      weave: "interlock",
      zipStyle: "exposed-metal",
    },
    editorialDistinction: "Best Everyday Women's Value",
    bestFor: "Women golfers wanting a structured, non-sheer everyday quarter-zip under $80",
    shortSummary:
      "Textured recycled double-knit women's quarter-zip balancing crisp structure, swing stretch, and understated neutral colorways at $75.",
    manufacturerSpecs: [
      "Recycled double-knit polyester/elastane stretch fabrication",
      "Subtle surface texture resists clinging over collared polos",
      "Moisture-wicking comfort with mock-neck 1/4-zip closure",
      "Offered in timeless neutrals including Collegiate Navy, Wonder Alumina, and Dusky Petrol",
    ],
    buyerObservations: [
      "Widely selected for women's club leagues and tournament teams thanks to durable double-knit construction and consistent XS–2XL sizing.",
    ],
    editorialAssessment:
      "Where ultra-thin jersey tops can cling in damp humidity, the textured double-knit face of the adidas Women's Ultimate365 keeps a polished, structured silhouette from the first tee to post-round lunch—all at a $75 MSRP that undercuts most competing women's golf brands.",
    pros: [
      "Structured double-knit texture drapes cleanly without clinging",
      "Strong value at $75 MSRP in versatile, quiet colorways",
      "Available in XS through 2XL",
    ],
    cons: [
      "No water-repellent finish for wet morning rounds",
      "Not insulated enough for sub-50°F winter play on its own",
    ],
    categories: ["womens", "affordable", "lightweight"],
    featured: false,
    lastVerifiedDate: "2026-12-22",
    affiliateLinks: {
      direct: {
        merchant: "adidas",
        url: "https://www.adidas.com/us/golf-quarter_zip",
      },
      amazon: {
        searchQuery: "adidas Womens Ultimate365 Quarter Zip Golf Pullover",
      },
      retailer: {
        merchant: "pga-tour-superstore",
        url: "https://www.pgatoursuperstore.com/search?q=adidas+Womens+Ultimate365+Quarter+Zip",
      },
    },
    alternativeSlugs: [
      "nike-victory-womens-dri-fit-quarter-zip",
      "under-armour-drive-midlayer-womens",
      "callaway-womens-quarter-zip-pullover",
    ],
  },
  {
    id: "ua-drive-midlayer-6013943",
    slug: "under-armour-drive-midlayer-mens",
    brandSlug: "under-armour",
    brandName: "Under Armour Golf",
    name: "UA Drive Midlayer Men's 1/4 Zip",
    styleCode: "6013943",
    gender: "men",
    weightClass: "Midweight",
    warmthRating: 3,
    temperatureRange: "46°F – 62°F",
    weatherProtection: "Water-Repellent (DWR)",
    msrpUsd: 85,
    msrpLabel: "$85 MSRP",
    priceTier: "Mid-Tier",
    fabricComposition: "86% polyester / 14% elastane double-knit spacer fabric",
    fitProfile: "Regular Classic Fit (not too tight, not too loose)",
    sizeRun: "XS – 3XL",
    careInstructions:
      "Machine wash cold with like colors; tumble dry low; do not use fabric softeners.",
    colorways: [
      { name: "Ultimate Black / Castlerock", hex: "#1D1F24", trimHex: "#494E57" },
      { name: "Midnight Navy / Downpour Gray", hex: "#1A2840", trimHex: "#626C7A" },
      { name: "Silica Green / Olive Tint", hex: "#4D5F52", trimHex: "#6F8073" },
      { name: "Academy / Castlerock", hex: "#21385C", trimHex: "#555C66" },
      { name: "Graystone / Anthracite", hex: "#8E9194", trimHex: "#3C4045" },
    ],
    garmentVisual: {
      silhouette: "classic",
      weave: "interlock",
      zipStyle: "exposed-metal",
    },
    editorialDistinction: "Best Water-Repellent Midlayer",
    bestFor: "All-weather regular golfers wanting fluorine-free drizzle protection and 4-way stretch under $90",
    shortSummary:
      "Double-knit 86/14 spacer midlayer featuring fluorine-free UA Storm water repellency, odor control, and a built-in right-side tee holder.",
    manufacturerSpecs: [
      "86% polyester / 14% elastane double-knit spacer fabric with textured panels",
      "Fluorine-free UA Storm water-repellent treatment sheds dew and light drizzle",
      "4-way stretch construction with built-in tee holder on wearer's right side",
      "Odor-control technology and raised silicone logo across XS–3XL sizing",
    ],
    buyerObservations: [
      "Holds a 5.0/5 average across initial verified Under Armour reviews, with buyers calling it warmer than standard thin pullovers and ideal for fall/spring rounds.",
      "Fits true to size for most regular-fit buyers; players layering heavily underneath sometimes size up.",
    ],
    editorialAssessment:
      "Pound for pound, the $85 UA Drive Midlayer is one of the smartest technical buys in golf apparel. Getting 14% elastane double-knit warmth AND a fluorine-free water-repellent finish for $60 less than Peter Millar—plus a genuinely useful right-side tee holder—makes it a standout daily midlayer for spring and fall.",
    pros: [
      "Fluorine-free UA Storm finish handles wet mornings and passing mist",
      "14% elastane double-knit spacer balances warmth with zero swing restriction",
      "Practical built-in tee holder and odor-control finish",
      "Excellent $85 MSRP price-to-performance ratio",
    ],
    cons: [
      "Athletic silicone branding and textured paneling skew sportier than clubhouse knitwear",
      "Core colors and L/XL sizes sell through quickly in autumn",
    ],
    categories: ["best-overall", "mens", "winter"],
    featured: true,
    lastVerifiedDate: "2026-12-22",
    affiliateLinks: {
      direct: {
        merchant: "under-armour",
        url: "https://www.underarmour.com/en-us/p/ua_drive_midlayer_mens_1-4_zip/6013943.html",
      },
      amazon: {
        searchQuery: "Under Armour UA Drive Midlayer Mens 1/4 Zip Golf",
      },
      retailer: {
        merchant: "pga-tour-superstore",
        url: "https://www.pgatoursuperstore.com/search?q=Under+Armour+Drive+Midlayer",
      },
    },
    alternativeSlugs: [
      "under-armour-sweaterfleece-quarter-zip",
      "adidas-ultimate365-classic-quarter-zip",
      "footjoy-thermoseries-textured-half-zip",
    ],
  },
  {
    id: "ua-drive-midlayer-womens-6013990",
    slug: "under-armour-drive-midlayer-womens",
    brandSlug: "under-armour",
    brandName: "Under Armour Golf",
    name: "UA Drive Midlayer Women's 1/4 Zip",
    styleCode: "6013990",
    gender: "women",
    weightClass: "Midweight",
    warmthRating: 3,
    temperatureRange: "46°F – 62°F",
    weatherProtection: "Water-Repellent (DWR)",
    msrpUsd: 90,
    msrpLabel: "$90 MSRP",
    priceTier: "Mid-Tier",
    fabricComposition: "86% polyester / 14% elastane double-knit spacer fabric",
    fitProfile: "Regular Women's Fit with ergonomic raglan sleeves (XXS–XXL)",
    sizeRun: "XXS (00) – XXL (18)",
    careInstructions:
      "Machine wash cold with like colors; tumble dry low; do not use fabric softeners.",
    colorways: [
      { name: "Midnight Navy", hex: "#1A2840", trimHex: "#31496E" },
      { name: "Virtual Pink", hex: "#B55D76", trimHex: "#8C4157" },
    ],
    garmentVisual: {
      silhouette: "womens-athletic",
      weave: "interlock",
      zipStyle: "exposed-metal",
    },
    editorialDistinction: "Best All-Weather Women's",
    bestFor: "Women golfers wanting true raglan-sleeve swing freedom and drizzle protection at $90",
    shortSummary:
      "Women's double-knit 86/14 spacer midlayer combining raglan shoulder articulation, fluorine-free UA Storm water repellency, and an integrated tee holder.",
    manufacturerSpecs: [
      "86% polyester / 14% elastane double-knit spacer with textured warmth panels",
      "Raglan sleeve construction eliminates top-shoulder seam friction during backswing",
      "Fluorine-free UA Storm water-repellent treatment without losing breathability",
      "Built-in right-side tee holder, odor control, and XXS–XXL size run",
    ],
    buyerObservations: [
      "Shares the exact technical fabric platform as the top-rated men's UA Drive Midlayer while tailoring bust, waist, and raglan shoulder lines specifically for women.",
    ],
    editorialAssessment:
      "The Women's UA Drive Midlayer bridges the gap between ultra-thin sun tops (like the Nike Victory) and heavy winter pullovers (like FootJoy ThermoSeries). Raglan sleeves, 14% elastane, and UA Storm water resistance make it our most versatile three-season recommendation for women golfers.",
    pros: [
      "Raglan sleeves prevent shoulder seam binding through the top of the swing",
      "Fluorine-free UA Storm repels dew and light rain",
      "Warm without feeling bulky under a golf vest",
      "Starts at XXS (US 00) for petite golfers",
    ],
    cons: [
      "Limited to two colorways at launch (Midnight Navy and Virtual Pink)",
      "No hand pockets",
    ],
    categories: ["best-overall", "womens", "winter"],
    featured: true,
    lastVerifiedDate: "2026-12-22",
    affiliateLinks: {
      direct: {
        merchant: "under-armour",
        url: "https://www.underarmour.com/en-us/p/ua_drive_midlayer_womens_1-4_zip/6013990.html",
      },
      amazon: {
        searchQuery: "Under Armour UA Drive Midlayer Womens 1/4 Zip Golf",
      },
      retailer: {
        merchant: "pga-tour-superstore",
        url: "https://www.pgatoursuperstore.com/search?q=Under+Armour+Womens+Drive+Midlayer",
      },
    },
    alternativeSlugs: [
      "footjoy-womens-thermoseries-quarter-zip-midlayer",
      "nike-victory-womens-dri-fit-quarter-zip",
      "adidas-womens-ultimate365-textured-quarter-zip",
    ],
  },
  {
    id: "ua-sweaterfleece-6003722",
    slug: "under-armour-sweaterfleece-quarter-zip",
    brandSlug: "under-armour",
    brandName: "Under Armour Golf",
    name: "UA SweaterFleece Men's 1/4 Zip",
    styleCode: "6003722",
    gender: "men",
    weightClass: "Thermal / Cold Weather",
    warmthRating: 4,
    temperatureRange: "42°F – 56°F",
    weatherProtection: "Water-Repellent (DWR)",
    msrpUsd: 80,
    msrpLabel: "$80 MSRP",
    priceTier: "Budget",
    fabricComposition: "100% polyester subtle grid-texture SweaterFleece with brushed interior",
    fitProfile: "Regular Classic Fit — available in both Regular AND dedicated Tall lengths",
    sizeRun: "S – 3XL (Regular & Tall)",
    careInstructions: "Machine wash cold with like colors; line dry or tumble dry low.",
    colorways: [
      { name: "Castlerock", hex: "#5C6169", trimHex: "#3E4248" },
      { name: "Black", hex: "#1B1D21", trimHex: "#363A42" },
      { name: "Academy", hex: "#1E304F", trimHex: "#324C75" },
      { name: "Timberwolf Taupe", hex: "#8B8175", trimHex: "#696056" },
      { name: "Campus Ivy", hex: "#2A4738", trimHex: "#3D6350" },
      { name: "Aegean Blue", hex: "#386485", trimHex: "#264863" },
    ],
    garmentVisual: {
      silhouette: "fleece",
      weave: "grid-fleece",
      zipStyle: "exposed-metal",
    },
    editorialDistinction: "Best Fleece Under $85",
    bestFor: "Cool-weather golfers (including Tall builds) wanting sweater styling, brushed warmth, and UA Storm at $80",
    shortSummary:
      "4.9-star crowd favorite pairing a subtle grid-knit sweater face, brushed fleece interior, fluorine-free UA Storm, and Regular + Tall lengths.",
    manufacturerSpecs: [
      "100% polyester SweaterFleece with subtle grid texture and soft brushed interior",
      "Fluorine-free UA Storm technology repels light rain while remaining breathable",
      "Ribbed bottom hem and cuffs with built-in right-side tee holder",
      "Offered in both Regular and Tall lengths (Tall adds 2 inches to body length)",
    ],
    buyerObservations: [
      "Rated 4.9/5 across 83 verified reviews on underarmour.com with 99% reviewer recommendation.",
      "Multiple buyers own several colors for both golf and business-casual office wear; a few note the fabric is slightly weightier than expected (helpful in cold air).",
      "Confirmed via UA Expert Q&A: no hand pockets.",
    ],
    editorialAssessment:
      "The UA SweaterFleece is the single easiest cold-weather value recommendation in our catalog. At $80 MSRP—with a 99% verified buyer recommendation rate, water-repellent coating, smart sweater-knit texture, and rare Tall sizing—it punches well above its price bracket.",
    pros: [
      "Exceptional warmth-to-price ratio at $80 MSRP with UA Storm water repellency",
      "Dedicated Tall sizing solves sleeve and torso-length headaches for 6'2\"+ golfers",
      "Grid-textured sweater face transitions seamlessly to office and clubhouse wear",
      "99% recommendation rate across verified Under Armour buyers",
    ],
    cons: [
      "No hand pockets (confirmed by Under Armour)",
      "100% polyester has less high-elasticity bounce than the 86/14 UA Drive Midlayer",
    ],
    categories: ["best-overall", "mens", "affordable", "winter"],
    featured: true,
    lastVerifiedDate: "2026-12-22",
    affiliateLinks: {
      direct: {
        merchant: "under-armour",
        url: "https://www.underarmour.com/en-us/p/ua_sweaterfleece_mens_1-4_zip/6003722.html",
      },
      amazon: {
        searchQuery: "Under Armour Mens Storm SweaterFleece 1/4 Zip Golf",
      },
      retailer: {
        merchant: "pga-tour-superstore",
        url: "https://www.pgatoursuperstore.com/search?q=Under+Armour+SweaterFleece+1%2F4+Zip",
      },
    },
    alternativeSlugs: [
      "under-armour-drive-midlayer-mens",
      "footjoy-thermoseries-textured-half-zip",
      "travismathew-cloud-quarter-zip-2-0",
    ],
  },
  {
    id: "puma-cloudspun-634826",
    slug: "puma-cloudspun-tech-quarter-zip",
    brandSlug: "puma",
    brandName: "PUMA Golf",
    name: "CLOUDSPUN Tech LS 1/4 Zip",
    styleCode: "634826",
    gender: "men",
    weightClass: "Lightweight",
    warmthRating: 2,
    temperatureRange: "54°F – 70°F",
    weatherProtection: "UPF 50+ Sun",
    msrpUsd: 90,
    msrpLabel: "$90 MSRP (seasonal sales ~$63)",
    priceTier: "Mid-Tier",
    fabricComposition: "77% recycled polyester / 23% elastane CLOUDSPUN knit",
    fitProfile: "Regular Athletic Fit (ultra-stretchy, S–3XL)",
    sizeRun: "S – 3XL",
    careInstructions: "Machine wash cold gentle cycle; tumble dry low.",
    colorways: [
      { name: "Deep Navy", hex: "#192942", trimHex: "#2F486E" },
      { name: "Puma Black", hex: "#1B1C1F", trimHex: "#36383E" },
      { name: "Festival Blue", hex: "#2A5B94", trimHex: "#477DBD" },
      { name: "Rich Cocoa", hex: "#4D3930", trimHex: "#6E5448" },
      { name: "Platino Gray", hex: "#A3A7AD", trimHex: "#7A7E85" },
      { name: "White Glow", hex: "#F2F1EC", trimHex: "#D4D1C8" },
    ],
    garmentVisual: {
      silhouette: "classic",
      weave: "smooth-knit",
      zipStyle: "exposed-metal",
    },
    editorialDistinction: "Softest Performance Knit",
    bestFor: "Golfers who hate slick plastic-feeling synthetics and want maximum 4-way stretch softness",
    shortSummary:
      "Ultra-soft brushed CLOUDSPUN fabric packing 23% elastane, DRYCELL sweat wicking, and UPF 50+ coverage at a mid-tier price.",
    manufacturerSpecs: [
      "77% recycled polyester / 23% elastane CLOUDSPUN fabric",
      "DRYCELL moisture-wicking performance with UPF 50+ sun protection",
      "Contrast flat-knit rib on collar and stretch rib trim for mobility",
      "3D Cat logo subtly placed on left sleeve; S–3XL sizing",
    ],
    buyerObservations: [
      "Verified PUMA Golf reviewers highlight cotton-like softness, effortless swing stretch, and daily wearability with both shorts and slacks.",
      "Frequently discounted from $90 to ~$62.99 on select seasonal colors at pumagolf.com.",
    ],
    editorialAssessment:
      "At 23% elastane, the PUMA CLOUDSPUN Tech LS has the highest elastane ratio in our entire 23-product database. If you want a lightweight-to-midweight pullover that feels broken-in from day one and stretches effortlessly without feeling shiny or synthetic, CLOUDSPUN is the standout choice under $100.",
    pros: [
      "Remarkably soft cotton-like hand feel with full synthetic sweat-wicking",
      "23% elastane yields effortless, unrestricted shoulder turn",
      "UPF 50+ sun protection and 77% recycled polyester content",
      "Wide color selection and S–3XL sizing",
    ],
    cons: [
      "No water-repellent or wind-blocking treatment",
      "Light fabric weight is best for spring/fall mornings rather than cold winter winds",
    ],
    categories: ["best-overall", "mens", "lightweight"],
    featured: false,
    lastVerifiedDate: "2026-12-22",
    affiliateLinks: {
      direct: {
        merchant: "puma",
        url: "https://www.pumagolf.com/products/cloudspun-tech-ls-quarter-zip-golf-jacket",
      },
      amazon: {
        searchQuery: "PUMA Golf CLOUDSPUN Tech 1/4 Zip Mens",
      },
      retailer: {
        merchant: "pga-tour-superstore",
        url: "https://www.pgatoursuperstore.com/search?q=Puma+Cloudspun+1%2F4+Zip",
      },
    },
    alternativeSlugs: [
      "adidas-ultimate365-classic-quarter-zip",
      "peter-millar-perth-performance-quarter-zip",
      "travismathew-cloud-quarter-zip-2-0",
    ],
  },
  {
    id: "tm-cloud-2-1ms309",
    slug: "travismathew-cloud-quarter-zip-2-0",
    brandSlug: "travismathew",
    brandName: "TravisMathew",
    name: "Cloud Quarter Zip 2.0",
    styleCode: "1MS309",
    gender: "men",
    weightClass: "Midweight",
    warmthRating: 4,
    temperatureRange: "46°F – 62°F",
    weatherProtection: "Breathable Knit",
    msrpUsd: 149.95,
    msrpLabel: "$149.95 MSRP",
    priceTier: "Premium",
    fabricComposition: "49% cotton / 47% polyester / 4% elastane midweight Cloud Fleece",
    fitProfile: "True-to-Size Modern Fit (most buyers take their usual size)",
    sizeRun: "S – 3XL",
    careInstructions: "Machine wash gentle cold with similar colors; tumble dry low heat.",
    colorways: [
      { name: "Black", hex: "#1B1D21", trimHex: "#31353D" },
      { name: "Heather Vintage Indigo", hex: "#2E4059", trimHex: "#445B7A" },
      { name: "Heather Quiet Shade", hex: "#6B7078", trimHex: "#4E5359" },
      { name: "Heather Dark Forest", hex: "#2A4236", trimHex: "#3F5E4E" },
    ],
    garmentVisual: {
      silhouette: "fleece",
      weave: "brushed-thermal",
      zipStyle: "hidden-placket",
    },
    editorialDistinction: "Best Course-to-Clubhouse",
    bestFor: "Golfers prioritizing lounge-level softness and elevated casual style for dry cool rounds and travel",
    shortSummary:
      "Midweight cotton-poly Cloud Fleece pullover with a hidden zipper placket and 4.8-star consensus across nearly 1,200 buyer reviews.",
    manufacturerSpecs: [
      "49% cotton / 47% polyester / 4% elastane midweight Cloud Fleece blend",
      "Hidden zipper placket creates a clean, sweater-like front presentation",
      "Enhanced stretch built for casual mobility and relaxed layering",
      "Available in S through 3XL with extensive seasonal heathered colors",
    ],
    buyerObservations: [
      "Holds an extraordinary 4.8/5 rating across 1,194 reviews on travismathew.com; sizing guidance from 5,000+ purchases confirms true-to-size fit.",
      "Frequently praised as the softest pullover buyers own for flights, office days, and crisp dry golf rounds.",
    ],
    editorialAssessment:
      "The Cloud Quarter Zip 2.0 wins on pure tactile luxury and lifestyle versatility. Just buy it with eyes wide open about the 49% cotton content: in dry 52°F California or autumn air it feels unmatched, but if you sweat heavily walking hills or get caught in rain, pure synthetic layers like Peter Millar Perth or UA Drive will dry significantly faster.",
    pros: [
      "Plush Cloud Fleece hand feel rated 4.8/5 across ~1,200 verified buyers",
      "Hidden zipper placket looks sharp enough for dinner or business travel",
      "True-to-size modern silhouette without boxy excess",
    ],
    cons: [
      "49% cotton retains moisture longer than 100% synthetic performance pullovers",
      "No water-repellent or UPF rating",
      "$149.95 MSRP sits at the top of the non-technical fleece bracket",
    ],
    categories: ["best-overall", "mens", "premium", "winter"],
    featured: true,
    lastVerifiedDate: "2026-12-22",
    affiliateLinks: {
      direct: {
        merchant: "travismathew",
        url: "https://travismathew.com/products/cloud-quarter-zip-2-0",
      },
      amazon: {
        searchQuery: "TravisMathew Cloud Quarter Zip 2.0 Mens",
      },
      retailer: {
        merchant: "pga-tour-superstore",
        url: "https://www.pgatoursuperstore.com/search?q=TravisMathew+Cloud+2.0+Quarter+Zip",
      },
    },
    alternativeSlugs: [
      "peter-millar-perth-performance-quarter-zip",
      "under-armour-sweaterfleece-quarter-zip",
      "footjoy-thermoseries-textured-half-zip",
    ],
  },
  {
    id: "gg-drake-insula",
    slug: "galvin-green-drake-insula-half-zip",
    brandSlug: "galvin-green",
    brandName: "Galvin Green",
    name: "Drake INSULA™ Half-Zip Mid-Layer",
    styleCode: "C01000219403",
    gender: "men",
    weightClass: "Thermal / Cold Weather",
    warmthRating: 4,
    temperatureRange: "40°F – 56°F",
    weatherProtection: "Breathable Knit",
    msrpUsd: 169,
    msrpLabel: "$169 MSRP",
    priceTier: "Technical Luxury",
    fabricComposition: "90% recycled polyester / 10% elastane INSULA™ (bluesign® & OEKO-TEX®)",
    fitProfile: "European Regular Fit (trimmer athletic cut; brand recommends sizing up for looser fit)",
    sizeRun: "S – 4XL",
    careInstructions: "Machine wash warm; no fabric softener; hang to dry (do not tumble dry).",
    colorways: [
      { name: "Black", hex: "#181A1E", trimHex: "#31353D" },
      { name: "Navy", hex: "#16253D", trimHex: "#2A4266" },
      { name: "Grey Melange", hex: "#767B82", trimHex: "#555A61" },
    ],
    garmentVisual: {
      silhouette: "tailored",
      weave: "brushed-thermal",
      zipStyle: "exposed-metal",
    },
    editorialDistinction: "Best Thermal Engineering",
    bestFor: "Serious cold-weather walking golfers who want lightweight, breathable Scandinavian insulation",
    shortSummary:
      "Galvin Green's bestselling INSULA™ Warming Effect #2 half-zip—knitted from recycled plastic bottles for high-efficiency warmth without bulk.",
    manufacturerSpecs: [
      "90% recycled polyester / 10% elastane INSULA™ Warming Effect #2",
      "Main fabric is bluesign® approved and OEKO-TEX® Standard 100 certified",
      "Engineered air-chamber knit retains body heat while breathing rapidly during walks",
      "Quick-dry, soft stretchy construction with fitted cuffs; S–4XL sizing",
    ],
    buyerObservations: [
      "4.8/5 across 129 reviews on galvingreen.com with 93% recommendation rate.",
      "PNW and winter golfers highlight playing in the mid-40s°F over a thermal base layer with zero swing restriction and fitted golf cuffs that never slide toward the grip.",
    ],
    editorialAssessment:
      "The Galvin Green Drake is built for golfers who actually walk 18 holes in 45°F coastal air. Unlike heavy fleece that gets clammy by the seventh hole, INSULA™ breathes continuously while holding core warmth—and its fitted cuffs stay cleanly off your hands at address. Just note the European fit and hang-dry care instruction.",
    pros: [
      "Outstanding warmth-to-weight efficiency without bulky fleece sleeves",
      "Highly breathable and quick-drying for brisk walking rounds",
      "bluesign® approved & OEKO-TEX® Standard 100 recycled fabric",
      "Fitted cuffs stay cleanly clear of your hands at grip height",
    ],
    cons: [
      "$169 MSRP is a premium technical investment",
      "Must be hung to dry (not tumble dried)",
      "European regular cut runs trimmer than FootJoy or Peter Millar Classic",
    ],
    categories: ["premium", "mens", "winter"],
    featured: false,
    lastVerifiedDate: "2026-12-22",
    affiliateLinks: {
      direct: {
        merchant: "galvin-green",
        url: "https://www.galvingreen.com/products/drake-insulating-mid-layer-black",
      },
      amazon: {
        searchQuery: "Galvin Green Drake INSULA Half Zip Golf Mid Layer",
      },
      retailer: {
        merchant: "pga-tour-superstore",
        url: "https://www.pgatoursuperstore.com/search?q=Galvin+Green+Insula",
      },
    },
    alternativeSlugs: [
      "footjoy-thermoseries-textured-half-zip",
      "under-armour-drive-midlayer-mens",
      "zero-restriction-power-torque-waterproof-quarter-zip",
    ],
  },
  {
    id: "zr-power-torque-r338",
    slug: "zero-restriction-power-torque-waterproof-quarter-zip",
    brandSlug: "zero-restriction",
    brandName: "Zero Restriction",
    name: "Power Torque Half-Sleeve Waterproof Quarter-Zip",
    styleCode: "R338",
    gender: "men",
    weightClass: "Waterproof Shell",
    warmthRating: 2,
    temperatureRange: "45°F – 68°F (Rain & Wind Rounds)",
    weatherProtection: "15,000mm Waterproof",
    msrpUsd: 298,
    msrpLabel: "$298 MSRP",
    priceTier: "Technical Luxury",
    fabricComposition: "100% polyester seam-sealed shell (15,000mm waterproof / 10,000 g/m²)",
    fitProfile: "Relaxed Fit (designed to pull cleanly over polos and midlayers)",
    sizeRun: "S – 3XL",
    careInstructions: "Machine washable cold gentle cycle; tumble dry low to reactivate finish.",
    colorways: [
      { name: "Night Forest", hex: "#20382E", trimHex: "#14241D" },
      { name: "Navy / White", hex: "#182942", trimHex: "#ECEAE4" },
      { name: "Charcoal Melange / Black", hex: "#474B52", trimHex: "#1A1C20" },
      { name: "Black / Metallic Silver", hex: "#1B1D21", trimHex: "#8C9199" },
    ],
    garmentVisual: {
      silhouette: "half-sleeve",
      weave: "seam-sealed",
      zipStyle: "aquaguard",
      hasSidePockets: true,
    },
    editorialDistinction: "Best True Waterproof",
    bestFor: "All-weather tournament and travel golfers who refuse to let steady rain cancel a tee time",
    shortSummary:
      "True 15,000mm fully seam-sealed waterproof half-sleeve quarter-zip with Power Torque back stretch panel and YKK AquaGuard zippers.",
    manufacturerSpecs: [
      "100% polyester shell rated 15,000mm waterproof and 10,000 g/m² breathable",
      "All seams fully sealed with YKK AquaGuard™ molded waterproof zippers",
      "Power Torque back stretch panel allows full rotational turn without jacket drag",
      "Half-sleeve cut keeps forearms free; packable into its own zippered pocket",
      "Interior wind flap, anti-chafe chin guard, and one-hand hem drawcord",
    ],
    buyerObservations: [
      "4.6/5 across 46 verified Zero Restriction buyers; multiple golfers confirm playing full 18-hole rainstorms completely dry without swing restriction.",
      "Note disclosed on official product page: made with PFAS (check regional shipping rules for CA/CT/CO).",
    ],
    editorialAssessment:
      "Most 'waterproof' quarter-zips marketed online are merely DWR-sprayed knits that soak through after twenty minutes of steady rain. Zero Restriction's Power Torque Half-Sleeve is the real article: 15,000mm seam-sealed waterproofing with AquaGuard zippers and half-sleeves that keep wet cuffs completely away from your grip.",
    pros: [
      "Verified 15,000mm waterproof / 10,000 g/m² breathable seam-sealed construction",
      "Half-sleeve cut eliminates bulky forearm fabric during rain swings",
      "Power Torque back stretch panel moves quietly with torso rotation",
      "Packs into its own pocket to live permanently in your golf bag",
    ],
    cons: [
      "$298 MSRP puts it in serious technical rainwear territory",
      "Half-sleeve format leaves forearms exposed in heavy sideways downpours",
      "Manufacturer discloses PFAS treatment (shipping restrictions apply in certain US states)",
    ],
    categories: ["best-overall", "mens", "premium", "winter"],
    featured: false,
    lastVerifiedDate: "2026-12-22",
    affiliateLinks: {
      direct: {
        merchant: "zero-restriction",
        url: "https://zerorestriction.com/products/power-torque-half-sleeve-waterproof-quarter-zip",
      },
      amazon: {
        searchQuery: "Zero Restriction Power Torque Half Sleeve Waterproof Quarter Zip",
      },
      retailer: {
        merchant: "pga-tour-superstore",
        url: "https://www.pgatoursuperstore.com/search?q=Zero+Restriction+Power+Torque",
      },
    },
    alternativeSlugs: [
      "galvin-green-drake-insula-half-zip",
      "under-armour-drive-midlayer-mens",
      "footjoy-thermoseries-textured-half-zip",
    ],
  },
  {
    id: "callaway-lightweight-cgkfd0r2",
    slug: "callaway-lightweight-quarter-zip-pullover",
    brandSlug: "callaway",
    brandName: "Callaway Apparel",
    name: "Lightweight 1/4 Zip Golf Pullover (Weather Series)",
    styleCode: "CGKFD0R2",
    gender: "men",
    weightClass: "Lightweight",
    warmthRating: 2,
    temperatureRange: "54°F – 70°F",
    weatherProtection: "Water-Repellent (DWR)",
    msrpUsd: 88,
    msrpLabel: "$88–$98 MSRP (often $49–$59)",
    priceTier: "Budget",
    fabricComposition: "88% polyester / 12% elastane single knit",
    fitProfile: "Classic Golf Fit — available in Standard AND Big & Tall (1X–5XLT)",
    sizeRun: "S – 2XL & Big & Tall 1X – 5XLT",
    careInstructions: "Machine wash cold; tumble dry low.",
    colorways: [
      { name: "Peacoat Heather", hex: "#28384D", trimHex: "#1C293B" },
      { name: "Caviar", hex: "#1E2024", trimHex: "#363A42" },
      { name: "Quiet Shade Heather", hex: "#71767D", trimHex: "#4D5157" },
      { name: "Dark Forest", hex: "#233D31", trimHex: "#375C4B" },
      { name: "Chambray Heather", hex: "#6B86A3", trimHex: "#4B6480" },
    ],
    garmentVisual: {
      silhouette: "classic",
      weave: "smooth-knit",
      zipStyle: "exposed-metal",
    },
    editorialDistinction: "Best Budget & Big & Tall",
    bestFor: "Value shoppers and Big & Tall golfers wanting UV protection, stretch, and light drizzle defense around $50–$60",
    shortSummary:
      "88/12 stretch single-knit pullover packing UV sun protection, Opti-Dri wicking, and Hydrofuge water repellency—plus rare 1X–5XLT Big & Tall sizing.",
    manufacturerSpecs: [
      "88% polyester / 12% elastane single-knit lightweight stretch fabric",
      "Hydrofuge water-repellent finish sheds light morning drizzle",
      "Opti-Dri moisture-wicking plus UV sun protection fabric",
      "Banded collar available in both Standard and dedicated Big & Tall (XLT–5XLT) fits",
    ],
    buyerObservations: [
      "Callaway Apparel holds a 4.7/5 merchant rating across 10,000+ reviews; this Weather Series pullover is frequently discounted 40%–50% ($49–$59).",
      "Big & Tall golfers specifically seek this model for generous sleeve and torso proportions.",
    ],
    editorialAssessment:
      "Getting 12% elastane, UV protection, AND Hydrofuge light water repellency for an everyday sale price around $49–$59 makes Callaway Apparel's Lightweight 1/4 Zip one of the smartest budget buys in golf—and an essential inclusion for Big & Tall golfers ignored by boutique labels.",
    pros: [
      "Rare combination of 12% elastane stretch, UV protection, and water repellency under $60 on sale",
      "Best-in-class Big & Tall sizing availability (up to 5XLT)",
      "Lightweight single knit packs effortlessly into any golf bag",
    ],
    cons: [
      "Single-knit thinness provides minimal warmth below ~52°F",
      "Visual finishing feels more utilitarian than Peter Millar or TravisMathew",
    ],
    categories: ["best-overall", "mens", "affordable", "lightweight"],
    featured: true,
    lastVerifiedDate: "2026-12-22",
    affiliateLinks: {
      direct: {
        merchant: "callaway-apparel",
        url: "https://www.callawayapparel.com/products/lightweight-14-zip-golf-pullover-cgkfd0r2",
      },
      amazon: {
        searchQuery: "Callaway Mens Lightweight 1/4 Zip Golf Pullover",
      },
      retailer: {
        merchant: "tgw",
        url: "https://www.tgw.com/search?q=Callaway+Lightweight+1%2F4+Zip+Pullover",
      },
    },
    alternativeSlugs: [
      "adidas-lightweight-upf-golf-quarter-zip",
      "maelreg-lightweight-golf-quarter-zip",
      "under-armour-drive-midlayer-mens",
    ],
  },
  {
    id: "callaway-womens-cgkfa0v1rt",
    slug: "callaway-womens-quarter-zip-pullover",
    brandSlug: "callaway",
    brandName: "Callaway Apparel",
    name: "Women's 1/4 Zip Golf Pullover",
    styleCode: "CGKFA0V1RT",
    gender: "women",
    weightClass: "Lightweight",
    warmthRating: 2,
    temperatureRange: "54°F – 70°F",
    weatherProtection: "UPF 50+ Sun",
    msrpUsd: 85,
    msrpLabel: "$85 MSRP (frequently on sale)",
    priceTier: "Budget",
    fabricComposition: "Soft performance stretch knit (polyester / elastane blend)",
    fitProfile: "Classic Women's Golf Fit (XS–XXL + Women's Plus options across collection)",
    sizeRun: "XS – XXL",
    careInstructions: "Machine wash cold; tumble dry low.",
    colorways: [
      { name: "Peacoat Navy", hex: "#1F2F47", trimHex: "#344C70" },
      { name: "Medium Grey Heather", hex: "#8A8F96", trimHex: "#62676E" },
      { name: "Caviar Black", hex: "#1D1F23", trimHex: "#383C44" },
    ],
    garmentVisual: {
      silhouette: "womens-athletic",
      weave: "smooth-knit",
      zipStyle: "exposed-metal",
    },
    editorialDistinction: "Best Value Classic Women's",
    bestFor: "Women seeking classic neutral colors and frequent clearance value from a trusted golf brand",
    shortSummary:
      "Clean, understated women's long-sleeve 1/4-zip layer with soft stretch knit comfort and frequent deep markdowns on core colors.",
    manufacturerSpecs: [
      "Soft performance stretch knit tailored for full golf swing rotation",
      "Long-sleeve 1/4-zip mock neck for adjustable morning warmth",
      "Opti-Dri moisture-wicking comfort with clean core neutral palette",
      "Part of Callaway Apparel's broader Women's and Women's Plus layering range",
    ],
    buyerObservations: [
      "Frequently discounted well below its $85 regular MSRP during Callaway Apparel seasonal events, making it a strong multi-color wardrobe builder.",
    ],
    editorialAssessment:
      "Not every golfer wants bright prints or $135 boutique price tags. Callaway's Women's 1/4 Zip Pullover sticks to clean Navy, Black, and Heather Grey basics that pair effortlessly with any skort or pant—and frequently drops under $45–$55 during seasonal promotions.",
    pros: [
      "Timeless solid neutrals match virtually any golf skort or pant",
      "Frequent seasonal sales deliver exceptional cost-per-wear",
      "Comfortable non-restrictive women's golf cut",
    ],
    cons: [
      "Light warmth profile—better for spring/summer mornings than brisk winter rounds",
      "Minimal technical weatherproofing compared to UA Drive or FootJoy ThermoSeries",
    ],
    categories: ["womens", "affordable", "lightweight"],
    featured: false,
    lastVerifiedDate: "2026-12-22",
    affiliateLinks: {
      direct: {
        merchant: "callaway-apparel",
        url: "https://www.callawayapparel.com/products/womens-14-zip-pullover-gray-cgkfa0v1rt-096",
      },
      amazon: {
        searchQuery: "Callaway Womens 1/4 Zip Golf Pullover",
      },
      retailer: {
        merchant: "tgw",
        url: "https://www.tgw.com/search?q=Callaway+Womens+1%2F4+Zip+Pullover",
      },
    },
    alternativeSlugs: [
      "adidas-womens-ultimate365-textured-quarter-zip",
      "nike-victory-womens-dri-fit-quarter-zip",
      "under-armour-drive-midlayer-womens",
    ],
  },
  {
    id: "maelreg-lightweight-qz",
    slug: "maelreg-lightweight-golf-quarter-zip",
    brandSlug: "",
    brandName: "MAELREG",
    name: "Lightweight Golf Quarter-Zip Pullover",
    styleCode: "ML-LW-QZ",
    gender: "men",
    weightClass: "Lightweight",
    warmthRating: 2,
    temperatureRange: "56°F – 72°F",
    weatherProtection: "Breathable Knit",
    msrpUsd: 59.99,
    msrpLabel: "$59.99 MSRP",
    priceTier: "Budget",
    fabricComposition: "Moisture-wicking 4-way stretch technical polyester blend",
    fitProfile: "Athletic Regular Fit (model 6'1\" 176 lbs wears Medium)",
    sizeRun: "S – 2XL",
    careInstructions: "Machine wash cold; tumble dry low.",
    colorways: [
      { name: "Misty Grey", hex: "#9A9FA6", trimHex: "#6D727A" },
      { name: "Black", hex: "#1B1D21", trimHex: "#363A42" },
      { name: "Khaki Light", hex: "#C2B8A6", trimHex: "#968C7B" },
      { name: "Deep Navy", hex: "#1C2C45", trimHex: "#32496E" },
    ],
    garmentVisual: {
      silhouette: "tailored",
      weave: "smooth-knit",
      zipStyle: "exposed-metal",
    },
    editorialDistinction: "Best Budget Amazon Pick",
    bestFor: "Value-focused golfers shopping Amazon who want a clean, logo-light athletic pullover under $60",
    shortSummary:
      "Straightforward $59.99 four-way stretch lightweight pullover with a crisp mock neck and zero oversized chest branding.",
    manufacturerSpecs: [
      "Moisture-wicking, breathable 4-way stretch performance fabric",
      "Mock neck quarter-zip placket for quick temperature venting",
      "Clean athletic silhouette (6'1\", 176 lb fit reference wears size Medium)",
      "Minimal branding across solid neutral course colorways",
    ],
    buyerObservations: [
      "Popular Amazon-first golf apparel label covered by independent YouTube budget golf gear reviewers for delivering a clean modern silhouette without pro-shop pricing.",
    ],
    editorialAssessment:
      "Golfers who refuse to spend $145 on a quarter-zip—or who want two extra backup pullovers to keep in the car trunk—will appreciate MAELREG's clean, unflashy $59.99 entry. While it lacks the certified recycled fabrics and DWR treatments of adidas or Under Armour, its modern athletic fit beats boxy department-store basics.",
    pros: [
      "Everyday sub-$60 MSRP without waiting for end-of-season clearance",
      "Modern athletic drape with minimal external logos",
      "Breathable 4-way stretch suits warm-to-cool morning transitions",
    ],
    cons: [
      "Less established long-term durability track record than FootJoy or Peter Millar",
      "No water-repellent treatment or verified UPF rating published",
    ],
    categories: ["affordable", "mens", "lightweight"],
    featured: false,
    lastVerifiedDate: "2026-12-22",
    affiliateLinks: {
      direct: {
        merchant: "maelreg",
        url: "https://www.maelreg.com/products/lightweight-golf-quarter-zip-pullover",
      },
      amazon: {
        searchQuery: "MAELREG Lightweight Golf Quarter Zip Pullover Mens",
      },
    },
    alternativeSlugs: [
      "callaway-lightweight-quarter-zip-pullover",
      "adidas-lightweight-upf-golf-quarter-zip",
      "under-armour-sweaterfleece-quarter-zip",
    ],
  },
  {
    id: "fj-temposeries-tech-032nan",
    slug: "footjoy-temposeries-tech-mid-layer",
    brandSlug: "footjoy",
    brandName: "FootJoy",
    name: "TempoSeries Tech Mid-Layer 1/4 Zip",
    styleCode: "032NAN",
    gender: "men",
    weightClass: "Lightweight",
    warmthRating: 2,
    temperatureRange: "52°F – 66°F",
    weatherProtection: "Water-Repellent (DWR)",
    msrpUsd: 165,
    msrpLabel: "$165 MSRP",
    priceTier: "Premium",
    fabricComposition: "88% polyester / 12% elastane technical DWR stretch knit",
    fitProfile: "Tailored-yet-Relaxed Golf Fit with elasticated cuffs and hem",
    sizeRun: "S – 3XL",
    careInstructions: "Machine wash cold; tumble dry low; avoid fabric softeners.",
    colorways: [
      { name: "Field Green", hex: "#2A4738", trimHex: "#1D3328" },
      { name: "Navy", hex: "#1B2A41", trimHex: "#31476B" },
      { name: "Reef Blue", hex: "#3A6B8C", trimHex: "#264B63" },
    ],
    garmentVisual: {
      silhouette: "classic",
      weave: "interlock",
      zipStyle: "exposed-metal",
      hasSidePockets: true,
    },
    bestFor: "Shoulder-season golfers who want FootJoy's lightest packable DWR layer with zippered side pockets",
    shortSummary:
      "FootJoy's sleekest shoulder-season midlayer—combining 88/12 stretch mobility, DWR drizzle defense, zippered side pockets, and compact packability.",
    manufacturerSpecs: [
      "88% polyester / 12% elastane lightweight technical stretch fabric",
      "Durable Water-Repellent (DWR) finish protects against light rain and mist",
      "Elasticated cuffs and hem with unobtrusive zippered side pockets",
      "Textured side and sleeve panels engineered for compact bag stowage",
    ],
    buyerObservations: [
      "Independent golf media reviewers praise its compact stowability and shoulder-season layering versatility, though noting the $165 MSRP sits toward the top of lightweight midlayers.",
    ],
    editorialAssessment:
      "Think of TempoSeries as the three-season sibling to FootJoy's winter-focused ThermoSeries. At $165 it is a premium purchase, justified if you specifically want a lightweight, packable FootJoy midlayer that includes both DWR drizzle protection and zippered pockets.",
    pros: [
      "Lightweight 88/12 stretch packs compactly in a golf bag",
      "DWR finish shrugs off early morning mist and light showers",
      "Zippered side pockets and elasticated cuffs keep fit tidy",
    ],
    cons: [
      "High $165 MSRP compared to UA Drive Midlayer ($85)",
      "Too light to serve as a standalone winter insulation layer",
    ],
    categories: ["premium", "mens", "lightweight"],
    featured: false,
    lastVerifiedDate: "2026-12-22",
    affiliateLinks: {
      direct: {
        merchant: "footjoy",
        url: "https://www.footjoy.com/product/men/apparel-men/apparel-men-basemidlayers/temposeries-tech-mid-layer/032NAN.html",
      },
      amazon: {
        searchQuery: "FootJoy TempoSeries Tech Mid-Layer 1/4 Zip",
      },
      retailer: {
        merchant: "tgw",
        url: "https://www.tgw.com/search?q=FootJoy+TempoSeries+Tech",
      },
    },
    alternativeSlugs: [
      "peter-millar-stealth-performance-quarter-zip",
      "under-armour-drive-midlayer-mens",
      "footjoy-thermoseries-textured-half-zip",
    ],
  },
  {
    id: "zr-z425-lightweight",
    slug: "zero-restriction-z425-lightweight-quarter-zip",
    brandSlug: "zero-restriction",
    brandName: "Zero Restriction",
    name: "Z425 Lightweight Performance Quarter-Zip",
    styleCode: "L1016",
    gender: "men",
    weightClass: "Lightweight",
    warmthRating: 2,
    temperatureRange: "54°F – 68°F",
    weatherProtection: "Breathable Knit",
    msrpUsd: 155,
    msrpLabel: "$155 MSRP",
    priceTier: "Premium",
    fabricComposition: "Lightweight breathable stretch melange knit",
    fitProfile: "Classic-to-Trim Athletic Fit (layers smoothly under vests and rain shells)",
    sizeRun: "S – 2XL",
    careInstructions: "Machine wash cold; tumble dry low.",
    colorways: [
      { name: "Charcoal Heather / Black", hex: "#4D5159", trimHex: "#1C1E22" },
      { name: "Navy", hex: "#1B2A41", trimHex: "#2F4566" },
      { name: "Blue Indigo", hex: "#2A4D7A", trimHex: "#1B3454" },
      { name: "Cypress Green", hex: "#2D4A3B", trimHex: "#1F362A" },
    ],
    garmentVisual: {
      silhouette: "tailored",
      weave: "smooth-knit",
      zipStyle: "contrast-zip",
    },
    bestFor: "Club golfers who want extensive color choices (16 options) and sleek layering beneath rain jackets",
    shortSummary:
      "Refined melange-knit lightweight layering pullover backed by a 4.6-star rating across 90+ Zero Restriction buyer reviews.",
    manufacturerSpecs: [
      "Lightweight breathable four-way stretch melange knit construction",
      "Engineered to layer smoothly under Zero Restriction vests and waterproof jackets",
      "Offered across an unusually broad palette of up to 16 colorways",
      "Clean collar line built for unrestricted address posture",
    ],
    buyerObservations: [
      "4.6/5 rating across 92 reviews on zerorestriction.com.",
      "Reviewers note its sleek melange profile layers without sleeve bunching, though trimmer than oversized box-fit pullovers.",
    ],
    editorialAssessment:
      "Zero Restriction is famous for rain gear, yet its Z425 lightweight pullover quietly competes head-to-head with Peter Millar's Perth and Stealth. Its biggest draw is layering geometry: it sits flat underneath a vest or rain jacket without fighting for armhole space.",
    pros: [
      "Sleek melange finish layers cleanly under vests and waterproof shells",
      "Up to 16 colorway options across classic and seasonal tones",
      "Strong 4.6/5 verified buyer satisfaction across 90+ reviews",
    ],
    cons: [
      "$155 MSRP sits above Peter Millar Perth ($145)",
      "Not waterproof—pair with Power Torque shell for rain",
    ],
    categories: ["premium", "mens", "lightweight"],
    featured: false,
    lastVerifiedDate: "2026-12-22",
    affiliateLinks: {
      direct: {
        merchant: "zero-restriction",
        url: "https://zerorestriction.com/products/z425-lightweight-quarter-zip",
      },
      amazon: {
        searchQuery: "Zero Restriction Z425 Lightweight Quarter Zip Golf",
      },
    },
    alternativeSlugs: [
      "peter-millar-stealth-performance-quarter-zip",
      "peter-millar-perth-performance-quarter-zip",
      "footjoy-temposeries-tech-mid-layer",
    ],
  },
  {
    id: "puma-womens-uv-club-qz",
    slug: "puma-womens-uv-golf-quarter-zip",
    brandSlug: "puma",
    brandName: "PUMA Golf",
    name: "Women's UV Golf 1/4 Zip",
    styleCode: "PM-W-UVQZ",
    gender: "women",
    weightClass: "Lightweight",
    warmthRating: 1,
    temperatureRange: "60°F – 84°F (Sun & Warm-Weather Layer)",
    weatherProtection: "UPF 50+ Sun",
    msrpUsd: 75,
    msrpLabel: "$75 MSRP",
    priceTier: "Budget",
    fabricComposition: "Lightweight UV-protective DRYCELL stretch polyester / elastane",
    fitProfile: "Modern Women's Athletic Fit (XS–XXL)",
    sizeRun: "XS – XXL",
    careInstructions: "Machine wash cold; tumble dry low.",
    colorways: [
      { name: "Deep Navy", hex: "#1B2A41", trimHex: "#314B73" },
      { name: "Rich Cocoa", hex: "#4D3930", trimHex: "#73584B" },
      { name: "White Glow", hex: "#F3F2ED", trimHex: "#CFCBC0" },
    ],
    garmentVisual: {
      silhouette: "womens-athletic",
      weave: "smooth-knit",
      zipStyle: "exposed-metal",
    },
    bestFor: "Women playing sunny morning-to-midday rounds who want UPF sun coverage at $75",
    shortSummary:
      "Breathable, modern-cut women's UV 1/4-zip offering reliable sun protection and sleek styling across XS–XXL at $75.",
    manufacturerSpecs: [
      "Lightweight stretch performance knit with UV sun protection",
      "DRYCELL sweat-wicking fabric built for sunny walking rounds",
      "Quarter-zip mock collar for quick neckline airflow",
      "Rich modern palette including Deep Navy and Rich Cocoa across XS–XXL",
    ],
    buyerObservations: [
      "PUMA Golf holds a 4.6/5 merchant rating across 2,100+ reviews; women's UV 1/4 zips are a core staple for sun-conscious players who prefer sleeves over reapplying sunscreen.",
    ],
    editorialAssessment:
      "At $75 MSRP, PUMA's Women's UV Golf 1/4 Zip gives female golfers a sleek, modern alternative to Nike's Victory—especially in rich autumn-friendly tones like Deep Navy and Rich Cocoa that elevate everyday skort pairings.",
    pros: [
      "Accessible $75 MSRP with integrated UV sun coverage",
      "Modern colorways stand out cleanly without loud novelty graphics",
      "Full XS–XXL women's sizing",
    ],
    cons: [
      "Designed for sun and mild breezes—not insulated for cold rounds",
      "Slimmer athletic fit leaves less room over thick collared polos",
    ],
    categories: ["womens", "affordable", "lightweight"],
    featured: false,
    lastVerifiedDate: "2026-12-22",
    affiliateLinks: {
      direct: {
        merchant: "puma",
        url: "https://www.pumagolf.com/collections/womens-1-4-zips",
      },
      amazon: {
        searchQuery: "PUMA Golf Womens 1/4 Zip Pullover",
      },
      retailer: {
        merchant: "pga-tour-superstore",
        url: "https://www.pgatoursuperstore.com/search?q=PUMA+Womens+Golf+1%2F4+Zip",
      },
    },
    alternativeSlugs: [
      "nike-victory-womens-dri-fit-quarter-zip",
      "adidas-womens-ultimate365-textured-quarter-zip",
      "under-armour-drive-midlayer-womens",
    ],
  },
  {
    id: "adidas-u365-dwr-kg4870",
    slug: "adidas-ultimate365-dwr-quarter-zip",
    brandSlug: "adidas",
    brandName: "adidas Golf",
    name: "Ultimate365 Durable Water-Repellent Quarter-Zip",
    styleCode: "KG4870",
    gender: "men",
    weightClass: "Midweight",
    warmthRating: 3,
    temperatureRange: "46°F – 62°F",
    weatherProtection: "Water-Repellent (DWR)",
    msrpUsd: 100,
    msrpLabel: "$100 MSRP",
    priceTier: "Mid-Tier",
    fabricComposition: "Recycled polyester / elastane soft-hand knit with DWR finish",
    fitProfile: "Regular Fit (layers effortlessly over polos or under outer rain shells)",
    sizeRun: "XS – 3XL",
    careInstructions:
      "Machine wash cold with fasteners closed; tumble dry low; never use fabric softener.",
    colorways: [
      { name: "Collegiate Navy", hex: "#1B2E4B", trimHex: "#314F7A" },
      { name: "Black", hex: "#1B1D21", trimHex: "#363A42" },
      { name: "Shadow Plum", hex: "#47344A", trimHex: "#694F6E" },
    ],
    garmentVisual: {
      silhouette: "classic",
      weave: "interlock",
      zipStyle: "exposed-metal",
    },
    bestFor: "Golfers who love adidas Ultimate365 fit but want built-in mist and dew protection",
    shortSummary:
      "A weather-ready evolution of the Ultimate365 sweatshirt adding a Durable Water-Repellent coating for dewy morning starts and passing showers.",
    manufacturerSpecs: [
      "Soft recycled-polyester stretch knit engineered for golf swing mobility",
      "Durable Water-Repellent (DWR) finish helps shed light mist and morning dew",
      "Regular fit transitions easily between top layer and mid-layer under a jacket",
      "Stand-up collar with quarter-zip venting across XS–3XL",
    ],
    buyerObservations: [
      "Independent reviewers highlight its dual utility as both a standalone damp-morning top layer and an easy insulating mid-layer under a full rain jacket.",
    ],
    editorialAssessment:
      "If you play early tee times where heavy dew and surprise drizzle are routine—and prefer adidas's structured fit over Under Armour—the Ultimate365 DWR version closes the single gap in the standard Classic model.",
    pros: [
      "Adds DWR water-repellent protection to the proven Ultimate365 silhouette",
      "Recycled polyester stretch fabric layers smoothly under rain jackets",
      "Extended XS–3XL size run",
    ],
    cons: [
      "Slightly less breathable on warm afternoons than non-DWR lightweight knits",
      "Water-repellent DWR sheds mist, not prolonged downpours",
    ],
    categories: ["mens", "winter"],
    featured: false,
    lastVerifiedDate: "2026-12-22",
    affiliateLinks: {
      direct: {
        merchant: "adidas",
        url: "https://www.adidas.com/us/ultimate365-durable-water-repellant-quarter-zip-sweatshirt/KG4870.html",
      },
      amazon: {
        searchQuery: "adidas Ultimate365 Water Repellent Golf Quarter Zip",
      },
      retailer: {
        merchant: "pga-tour-superstore",
        url: "https://www.pgatoursuperstore.com/search?q=adidas+Ultimate365+Water+Repellent+Quarter+Zip",
      },
    },
    alternativeSlugs: [
      "under-armour-drive-midlayer-mens",
      "adidas-ultimate365-classic-quarter-zip",
      "footjoy-temposeries-tech-mid-layer",
    ],
  },
];

export function getProductBySlug(slug: string): ProductRecord | undefined {
  return PRODUCTS.find((p) => p.slug === slug);
}

export function getProductsByBrand(brandSlug: string): ProductRecord[] {
  return PRODUCTS.filter(
    (p) =>
      p.brandSlug === brandSlug ||
      (brandSlug === "zero-restriction" && p.brandName === "Zero Restriction")
  );
}

export function getProductsBySlugs(slugs: string[]): ProductRecord[] {
  return slugs
    .map((slug) => PRODUCTS.find((p) => p.slug === slug))
    .filter((p): p is ProductRecord => Boolean(p));
}
