import type { AffiliateMerchant, AffiliateNetwork } from "@/config/affiliates";

export interface BrandProfile {
  slug: string;
  name: string;
  shortName: string;
  origin: string;
  priceTier: "Budget / Value" | "Mid-Tier Performance" | "Premium" | "Technical Luxury";
  typicalMsrpRange: string;
  fitTendency: string;
  signatureFabrics: string[];
  bestKnownFor: string;
  affiliateMerchant: AffiliateMerchant;
  affiliateNetwork: AffiliateNetwork;
  officialQuarterZipUrl: string;
  metaTitle: string;
  metaDescription: string;
  overview: string[];
  buyingAdvice: string[];
  relatedGuideSlugs: string[];
}

export const BRANDS: BrandProfile[] = [
  {
    slug: "peter-millar",
    name: "Peter Millar",
    shortName: "Peter Millar",
    origin: "Raleigh, North Carolina (Est. 2001)",
    priceTier: "Premium",
    typicalMsrpRange: "$140 – $195",
    fitTendency:
      "Classic Fit (Crown Sport / Perth) runs slightly generous through the torso to layer easily over polos; Crown Crafted (Stealth) runs noticeably trimmer through sleeves and waist.",
    signatureFabrics: [
      "Perth French Loop Terry (89% microfiber polyester / 11% spandex)",
      "Stealth Crown Crafted Stretch Knit (92% polyester / 8% spandex)",
      "UPF 50+ two-yarn moisture-wicking finishes",
    ],
    bestKnownFor:
      "Private-club polish, four-season stretch loop terry, and seamless transition from first tee to clubhouse dinner.",
    affiliateMerchant: "peter-millar",
    affiliateNetwork: "Impact",
    officialQuarterZipUrl: "https://www.petermillar.com/c/golf/mens-golf-tops/pullovers",
    metaTitle: "Peter Millar Golf Quarter-Zips: Perth vs. Stealth Buying Guide & Fit Notes",
    metaDescription:
      "Compare Peter Millar golf quarter-zips including the Perth Performance and Crown Crafted Stealth. Verified fabric blends, Classic vs. Tailored fit guidance, and value alternatives.",
    overview: [
      "Peter Millar sets the benchmark in American private-club golf layering. Walk into almost any club pro shop in the United States and the Perth Performance Quarter-Zip is the reference garment against which other midlayers are judged.",
      "What separates Peter Millar's lineup is deliberate split-fit engineering. Rather than forcing every golfer into one block, the brand divides its core performance pullovers between the relaxed Classic Fit of the Crown Sport collection (exemplified by the Perth) and the trimmer Tailored Fit of Crown Crafted (exemplified by the Stealth).",
    ],
    buyingAdvice: [
      "Choose the Perth (89% polyester / 11% spandex French loop terry) if you want one four-season layer with comfortable room over a standard golf polo.",
      "Choose the Crown Crafted Stealth (92% polyester / 8% spandex) if you have a leaner frame or dislike excess fabric billowing at address.",
      "Note on banded waists: both styles use subtle banded hems; verified buyer feedback occasionally notes that tighter elastic hems can ride up slightly on long torsos when reaching overhead.",
    ],
    relatedGuideSlugs: [
      "peter-millar-perth-vs-stealth-quarter-zip",
      "peter-millar-vs-footjoy-golf-quarter-zips",
      "peter-millar-vs-travismathew-quarter-zip",
      "how-should-a-golf-quarter-zip-fit",
    ],
  },
  {
    slug: "footjoy",
    name: "FootJoy",
    shortName: "FootJoy",
    origin: "Fairhaven, Massachusetts (Acushnet Company)",
    priceTier: "Premium",
    typicalMsrpRange: "$95 – $185",
    fitTendency:
      "Traditional golf-first cut that runs slightly roomier in the chest and shoulders than athletic streetwear brands, prioritizing unrestricted shoulder turn over polos and base layers.",
    signatureFabrics: [
      "ThermoSeries brushed-back thermal polyester/elastane",
      "TempoSeries lightweight water-repellent stretch knits",
      "Chill-Out stretch double-layer jersey with anti-microbial finish",
    ],
    bestKnownFor:
      "Purpose-built golf weather layering systems (ThermoSeries & TempoSeries) with golf-specific features like protected scorecard chest pockets.",
    affiliateMerchant: "footjoy",
    affiliateNetwork: "CJ Affiliate",
    officialQuarterZipUrl: "https://www.footjoy.com/category/quarter-zips-apparel",
    metaTitle: "FootJoy Golf Quarter-Zips: ThermoSeries & Men's/Women's Layering Guide",
    metaDescription:
      "Detailed guide to FootJoy golf quarter-zips and half-zip pullovers for men and women. Verified ThermoSeries specs, warmth ratings, fit tendencies, and comparisons.",
    overview: [
      "Unlike multi-sport giants that adapt training silhouettes for the course, FootJoy designs exclusively around the golf swing and four-hour weather shifts. Its ThermoSeries and TempoSeries architectures clearly label warmth, wind resistance, and water resistance so players can build predictable layering kits.",
      "FootJoy is also one of the few legacy golf apparel brands giving genuine technical parity to women's cold-weather midlayers—pairing brushed thermal interiors with wind-resistant, water-resistant outer faces and practical hand-warmer pockets.",
    ],
    buyingAdvice: [
      "Between sizes in men's FootJoy pullovers? Regular buyers frequently size down if they prefer a trimmer off-course look, or keep their usual size for wearing over thick winter base layers.",
      "Check FootJoy's layer rating: ThermoSeries targets Maximum Warmth for cold rounds (roughly 40°F–55°F), while Chill-Out and TempoSeries cover lighter spring and fall mornings.",
      "Look for the chest scorecard pocket on the ThermoSeries Textured Half-Zip if you walk and keep your card out of damp trouser pockets.",
    ],
    relatedGuideSlugs: [
      "peter-millar-vs-footjoy-golf-quarter-zips",
      "three-layer-golf-layering-system-by-temperature",
      "best-fleece-golf-quarter-zips",
    ],
  },
  {
    slug: "nike",
    name: "Nike Golf",
    shortName: "Nike",
    origin: "Beaverton, Oregon",
    priceTier: "Mid-Tier Performance",
    typicalMsrpRange: "$80 – $130",
    fitTendency:
      "Standard-to-relaxed athletic fit. Verified buyer reviews on both Men's and Women's Dri-FIT Victory pullovers frequently note a slightly roomy drape and longer body length.",
    signatureFabrics: [
      "Dri-FIT 4-way stretch knit (91% polyester / 9% elastane men's; 84/16 women's jersey)",
      "Therma-FIT brushed cold-weather fleece",
      "75%+ recycled polyester fibers on Victory series",
    ],
    bestKnownFor:
      "Lightweight moisture-wicking Dri-FIT comfort, clean athletic collars, broad women's sizing, and wide US availability.",
    affiliateMerchant: "nike",
    affiliateNetwork: "CJ Affiliate",
    officialQuarterZipUrl: "https://www.nike.com/w/golf-hoodies-and-pullovers-23q9wz6rive",
    metaTitle: "Nike Golf Quarter-Zips: Men's & Women's Dri-FIT Victory Guide",
    metaDescription:
      "Compare Nike golf quarter-zips and 1/2-zip pullovers for men and women. Verified Dri-FIT Victory fabric percentages, fit advice, and how Nike compares to adidas.",
    overview: [
      "Nike Golf quarter-zips anchor the athletic mid-tier market with breathable, quick-drying knits that prioritize comfort in changing temperatures. The Dri-FIT Victory line—available in both men's 1/2-zip and women's 1/4-zip cuts—remains one of the most widely worn transitional layers in amateur golf.",
      "Because Nike leans into smooth, lightweight stretch jerseys with side vents and notched collars, its pullovers shine on brisk spring mornings, sunny UV-heavy rounds, and range sessions where heavier thermal layers overheat.",
    ],
    buyingAdvice: [
      "Expect a slightly relaxed fit on the Victory line; golfers seeking a close athletic silhouette often size down one notch.",
      "Pair a Nike Dri-FIT Victory top with a wind vest below 52°F—its smooth stretch knit prioritizes sweat evaporation over wind blocking.",
      "Women looking for a breathable sun-coverage pullover for warm desert or summer morning rounds will find the 84/16 jersey Victory 1/4-Zip hard to beat at its $80 MSRP.",
    ],
    relatedGuideSlugs: [
      "nike-vs-adidas-golf-quarter-zips",
      "how-should-a-golf-quarter-zip-fit",
      "how-to-care-for-and-wash-performance-golf-quarter-zips",
    ],
  },
  {
    slug: "adidas",
    name: "adidas Golf",
    shortName: "adidas",
    origin: "Carlsbad, California (US Golf HQ) / Herzogenaurach, Germany",
    priceTier: "Mid-Tier Performance",
    typicalMsrpRange: "$70 – $130",
    fitTendency:
      "True-to-size Regular Fit with structured shoulders and consistent sleeve length; less boxy than traditional country-club cuts without feeling restrictive.",
    signatureFabrics: [
      "Ultimate365 high-elastane interlock (79% recycled polyester / 21% spandex)",
      "100% recycled polyester lightweight double-knit",
      "Durable Water-Repellent (DWR) Ultimate365 finishes",
    ],
    bestKnownFor:
      "High-elastane stretch recovery, recycled polyester sustainability, and exceptional real-world value during seasonal markdowns.",
    affiliateMerchant: "adidas",
    affiliateNetwork: "Impact",
    officialQuarterZipUrl: "https://www.adidas.com/us/golf-quarter_zip",
    metaTitle: "adidas Golf Quarter-Zips: Ultimate365 & Lightweight Layering Review",
    metaDescription:
      "Verified specs and buying advice for adidas golf quarter-zips including Ultimate365 Classic, Lightweight UPF, and Women's Ultimate365 Textured pullovers.",
    overview: [
      "adidas Golf's Ultimate365 collection is built around high-mobility recycled fabrics that hold their shape across hundreds of swings and wash cycles. Standout models like the Ultimate365 Classic Quarter-Zip use an unusually high 21% spandex blend in a smooth interlock knit—delivering noticeably snappier recovery than standard polyester pullovers.",
      "For value-focused shoppers, adidas also spans the $70 Lightweight double-knit tier (frequently discounted into the $42–$55 range at major US golf retailers) as well as structured Women's Ultimate365 textured pullovers.",
    ],
    buyingAdvice: [
      "Check the exact Ultimate365 sub-model: the Classic uses 79/21 stretch interlock for year-round smoothness, while Lightweight UPF models use 100% recycled double-knit for packable cool mornings.",
      "Follow the adidas care label strictly: wash cold with fasteners closed and skip fabric softener to preserve moisture-wicking and any DWR finish.",
      "Watch seasonal color markdowns—adidas regularly discounts previous-season colorways 30%–50%, making Ultimate365 one of the strongest cost-per-wear buys in golf.",
    ],
    relatedGuideSlugs: [
      "nike-vs-adidas-golf-quarter-zips",
      "how-to-care-for-and-wash-performance-golf-quarter-zips",
      "three-layer-golf-layering-system-by-temperature",
    ],
  },
  {
    slug: "under-armour",
    name: "Under Armour Golf",
    shortName: "Under Armour",
    origin: "Baltimore, Maryland",
    priceTier: "Mid-Tier Performance",
    typicalMsrpRange: "$75 – $95",
    fitTendency:
      "True-to-size Regular Classic Fit across UA Drive and SweaterFleece; notably one of the few major brands offering dedicated Tall lengths on SweaterFleece.",
    signatureFabrics: [
      "UA Storm fluorine-free water-repellent treatment",
      "UA Drive double-knit spacer fabric (86% polyester / 14% elastane)",
      "SweaterFleece subtle grid-texture 100% polyester with brushed interior",
    ],
    bestKnownFor:
      "Unbeatable weather-repellent value under $90, built-in tee holders, fluorine-free UA Storm finishes, and Tall sizing availability.",
    affiliateMerchant: "under-armour",
    affiliateNetwork: "Awin",
    officialQuarterZipUrl:
      "https://www.underarmour.com/en-us/c/mens/clothing/hoodies-sweatshirts/golf/",
    metaTitle: "Under Armour Golf Quarter-Zips: UA Drive Midlayer vs. SweaterFleece",
    metaDescription:
      "Compare Under Armour golf quarter-zips including UA Drive Midlayer (Men's & Women's) and UA Storm SweaterFleece. Verified fabrics, Tall sizing, and water resistance.",
    overview: [
      "Under Armour owns the $80–$90 performance-value sweet spot in American golf outerwear. Both the UA Drive Midlayer (men's and women's) and the UA SweaterFleece incorporate fluorine-free UA Storm water-repellent coatings—allowing golfers to play through heavy morning dew and passing drizzle without reaching for a noisy rain shell.",
      "Thoughtful course details elevate the lineup above generic gym pullovers: a built-in tee holder on the right side, odor-control treatment, and dedicated Regular plus Tall length options on the men's SweaterFleece.",
    ],
    buyingAdvice: [
      "Pick the UA Drive Midlayer (86% polyester / 14% elastane) for sleeker stretch, raglan women's shoulder mobility, and transitional 48°F–62°F rounds.",
      "Pick the UA SweaterFleece (100% polyester brushed grid interior) for colder fall/winter starts and a smart knit-like face suitable for casual office wear.",
      "Note that SweaterFleece does not include hand pockets (confirmed by UA customer Q&A), keeping the torso trim during your swing.",
    ],
    relatedGuideSlugs: [
      "under-armour-drive-midlayer-vs-sweaterfleece",
      "best-fleece-golf-quarter-zips",
      "waterproof-vs-water-repellent-golf-quarter-zips",
      "best-golf-quarter-zips-for-tall-and-slim-golfers",
    ],
  },
  {
    slug: "puma",
    name: "PUMA Golf",
    shortName: "PUMA Golf",
    origin: "Carlsbad, California (COBRA PUMA Golf US)",
    priceTier: "Mid-Tier Performance",
    typicalMsrpRange: "$75 – $110",
    fitTendency:
      "Modern athletic Regular Fit; slightly trim across the chest on fleece styles, with generous 4-way stretch across CLOUDSPUN knit layers.",
    signatureFabrics: [
      "CLOUDSPUN ultra-soft brushed stretch (77% recycled polyester / 23% elastane)",
      "DRYCELL moisture-wicking UPF 50+ finishes",
      "WarmCell textured waffle fleece",
    ],
    bestKnownFor:
      "CLOUDSPUN's cotton-like softness with high-elastane performance stretch and bold seasonal color palettes.",
    affiliateMerchant: "puma",
    affiliateNetwork: "CJ Affiliate",
    officialQuarterZipUrl: "https://www.pumagolf.com/collections/mens-1-4-zips",
    metaTitle: "PUMA Golf Quarter-Zips: CLOUDSPUN Tech Specs & Fit Guide",
    metaDescription:
      "Explore PUMA Golf CLOUDSPUN quarter-zips with verified 77/23 recycled polyester-elastane specs, UPF 50+ protection, sizing advice, and value analysis.",
    overview: [
      "PUMA Golf's proprietary CLOUDSPUN fabric has earned a loyal following among golfers who dislike the slick, shiny feel of traditional synthetic pullovers. Blending 77% recycled polyester with an unusually generous 23% elastane, the CLOUDSPUN Tech LS 1/4 Zip feels closer to brushed luxury cotton while delivering full DRYCELL wicking and UPF 50+ sun protection.",
      "Priced at $90 MSRP (and frequently discounted into the $60s on seasonal colors), PUMA Golf bridges the gap between value athletic brands and $145 country-club labels.",
    ],
    buyingAdvice: [
      "Choose CLOUDSPUN if hand-feel softness and maximum shoulder elasticity matter more to you than wind blocking.",
      "Size range spans S through 3XL with 8+ colorways from understated Deep Navy and Puma Black to brighter course hues.",
      "If shopping PUMA's heavier waffle-fleece styles rather than CLOUDSPUN knit, consider sizing up if you have broader shoulders or layer thick shirts underneath.",
    ],
    relatedGuideSlugs: [
      "how-should-a-golf-quarter-zip-fit",
      "three-layer-golf-layering-system-by-temperature",
      "how-to-care-for-and-wash-performance-golf-quarter-zips",
    ],
  },
  {
    slug: "travismathew",
    name: "TravisMathew",
    shortName: "TravisMathew",
    origin: "Huntington Beach, California",
    priceTier: "Premium",
    typicalMsrpRange: "$125 – $170",
    fitTendency:
      "Modern true-to-size Southern California cut—tailored through the waist without tight compression, designed to look sharp untucked off the course.",
    signatureFabrics: [
      "Cloud Fleece midweight blend (49% cotton / 47% polyester / 4% elastane)",
      "Heater Pro performance stretch (84% polyester / 16% elastane)",
      "Wanderlust micro-ripstop stretch woven",
    ],
    bestKnownFor:
      "Unmatched off-course comfort, hidden zipper plackets, and Southern California lifestyle versatility.",
    affiliateMerchant: "travismathew",
    affiliateNetwork: "CJ Affiliate",
    officialQuarterZipUrl: "https://travismathew.com/collections/mens-golf-quarter-zips",
    metaTitle: "TravisMathew Golf Quarter-Zips: Cloud 2.0 Review & Fit Guide",
    metaDescription:
      "In-depth look at TravisMathew golf quarter-zips including the Cloud Quarter Zip 2.0. Verified 49/47/4 cotton-poly specs, sizing, and Peter Millar comparison.",
    overview: [
      "TravisMathew pioneered modern course-to-office golf apparel, and its Cloud Quarter Zip 2.0 ($149.95) is one of the highest-rated lifestyle pullovers in the category (holding a 4.8/5 average across more than 1,190 verified brand-site reviews).",
      "Crucially, buyers should understand what the Cloud 2.0 fabric actually is: a 49% cotton / 47% polyester / 4% elastane fleece blend. That cotton content creates extraordinary softness and clean drape with a hidden zipper placket—while making it best suited for cool, dry rounds, travel days, and clubhouse wear rather than wet or humid high-sweat walks.",
    ],
    buyingAdvice: [
      "Buy the Cloud Quarter Zip 2.0 for cool dry rounds, travel, and daily casual wear where plush softness beats rain resistance.",
      "If you walk 18 holes in damp or humid conditions, look toward TravisMathew's synthetic Heater series or a 100% performance knit like Peter Millar Perth.",
      "TravisMathew reports most shoppers buy their standard size (based on 5,000+ purchases on site), with clean sizing from S through 3XL.",
    ],
    relatedGuideSlugs: [
      "peter-millar-vs-travismathew-quarter-zip",
      "best-fleece-golf-quarter-zips",
      "golf-quarter-zip-dress-code-and-collar-etiquette",
    ],
  },
  {
    slug: "callaway",
    name: "Callaway Apparel",
    shortName: "Callaway Apparel",
    origin: "Carlsbad, California (Licensed apparel via Perry Ellis International)",
    priceTier: "Budget / Value",
    typicalMsrpRange: "$49 – $98",
    fitTendency:
      "Classic comfortable golf fit with one of the industry's strongest Big & Tall ranges (1X through 5XLT) alongside standard Men's and Women's sizing.",
    signatureFabrics: [
      "Single-knit stretch (88% polyester / 12% elastane)",
      "Hydrofuge water-repellent finish & Opti-Dri moisture-wicking",
      "Ottoman textured midweight & thermal merino blends",
    ],
    bestKnownFor:
      "High-value lightweight & Big & Tall pullovers with UV sun protection and Hydrofuge drizzle resistance at frequent sub-$60 street prices.",
    affiliateMerchant: "callaway-apparel",
    affiliateNetwork: "Direct / Pending",
    officialQuarterZipUrl: "https://www.callawayapparel.com/collections/quarter-zips",
    metaTitle: "Callaway Golf Quarter-Zips: Lightweight, Women's & Big & Tall Guide",
    metaDescription:
      "Compare Callaway Apparel golf quarter-zips for men, women, and Big & Tall golfers. Verified 88/12 stretch specs, Opti-Dri, Hydrofuge water resistance, and value picks.",
    overview: [
      "Callaway Apparel delivers practical, workhorse golf midlayers that regularly outperform their street price. While list MSRPs sit around $85–$98, Callaway Apparel's Lightweight 1/4 Zip Pullover and Women's 1/4 Zip Pullover frequently retail between $49 and $65 across direct sales and major golf retailers.",
      "Two standout strengths earn Callaway a permanent spot in our recommendations: inclusive Big & Tall sizing (up to 5XLT on core Weather Series pullovers) and built-in Hydrofuge light water repellency plus UV protection on lightweight layers that many rivals leave untreated.",
    ],
    buyingAdvice: [
      "Callaway's Lightweight 1/4 Zip (88% polyester / 12% elastane) is one of the easiest everyday value recommendations for golfers who want stretch, UPF coverage, and light drizzle protection under $60 on sale.",
      "Big & Tall golfers struggling with short hems or tight shoulders in athletic brands should look closely at Callaway's dedicated XLT–5XLT cuts.",
      "For colder rounds below 50°F, step up from the single-knit Lightweight line to Callaway's Midweight Ottoman Texture or Merino Thermal pullovers.",
    ],
    relatedGuideSlugs: [
      "waterproof-vs-water-repellent-golf-quarter-zips",
      "best-golf-quarter-zips-for-tall-and-slim-golfers",
      "how-should-a-golf-quarter-zip-fit",
    ],
  },
  {
    slug: "galvin-green",
    name: "Galvin Green",
    shortName: "Galvin Green",
    origin: "Växjö, Sweden (US HQ: Alpharetta, Georgia)",
    priceTier: "Technical Luxury",
    typicalMsrpRange: "$149 – $219",
    fitTendency:
      "Structured European Regular Fit—slightly trimmer through chest and arms than traditional US golf brands. Galvin Green officially advises sizing up if you prefer a looser fit.",
    signatureFabrics: [
      "INSULA™ Warming Effect #2 (90% recycled polyester / 10% elastane)",
      "bluesign® approved & OEKO-TEX® Standard 100 certified textiles",
      "GORE-TEX waterproof outer shells",
    ],
    bestKnownFor:
      "Swedish technical layering science—trapping warm air chambers inside lightweight, highly breathable INSULA™ knitwear that never feels bulky during a winter swing.",
    affiliateMerchant: "galvin-green",
    affiliateNetwork: "Avelon",
    officialQuarterZipUrl: "https://www.galvingreen.com/collections/men-mid-layers-half-zip",
    metaTitle: "Galvin Green Golf Quarter-Zips: Drake INSULA Thermal Review & Sizing",
    metaDescription:
      "Specialist review of Galvin Green INSULA golf half-zips including the flagship Drake midlayer. Verified 90/10 recycled fabric specs, warmth rating, and US sizing advice.",
    overview: [
      "Galvin Green approaches golf outerwear like Scandinavian mountaineering gear. Its signature INSULA™ midlayers—led by the bestselling Drake half-zip ($169)—use built-in air chambers knitted from 90% recycled polyester and 10% elastane to trap body heat without heavy fleece loft.",
      "For committed year-round golfers in the Pacific Northwest, Northeast, or Midwest who refuse to play in stiff, bulky sweaters, Galvin Green delivers the highest warmth-to-weight efficiency in our catalog—backed by bluesign® and OEKO-TEX® certifications.",
    ],
    buyingAdvice: [
      "Galvin Green fits trimmer than Peter Millar Classic or FootJoy; check your chest measurement carefully (Size L = 41.7\" chest) and size up if layering over a thick polo.",
      "Follow care instructions closely: machine wash warm without fabric softener and hang to dry (do not tumble dry) to preserve INSULA™ loft and elasticity.",
      "Pair the Drake INSULA™ (Warming Effect #2) under a windproof vest or waterproof shell to stay comfortable down into the low 40s°F.",
    ],
    relatedGuideSlugs: [
      "three-layer-golf-layering-system-by-temperature",
      "waterproof-vs-water-repellent-golf-quarter-zips",
      "merino-wool-vs-synthetic-golf-quarter-zips",
      "best-golf-quarter-zips-for-tall-and-slim-golfers",
    ],
  },
  {
    slug: "zero-restriction",
    name: "Zero Restriction",
    shortName: "Zero Restriction",
    origin: "New York, NY (Summit Golf Brands · Est. 1991)",
    priceTier: "Technical Luxury",
    typicalMsrpRange: "$155 – $298",
    fitTendency:
      "Layering-conscious golf cut: midlayers like the Z425 sit sleek and trim beneath outerwear, while waterproof shells like Power Torque use a relaxed cut with rear stretch panels for unobstructed rotation.",
    signatureFabrics: [
      "15,000mm waterproof / 10,000 g/m² breathable seam-sealed polyester shells",
      "Power Torque articulated back stretch panels & YKK AquaGuard™ zippers",
      "Z425 breathable four-way stretch melange performance knit",
    ],
    bestKnownFor:
      "True seam-sealed tournament waterproof rain pullovers (including iconic half-sleeve quarter-zips) and sleek pro-shop layering knits.",
    affiliateMerchant: "zero-restriction",
    affiliateNetwork: "Direct / Pending",
    officialQuarterZipUrl: "https://zerorestriction.com/collections/mens-pullovers",
    metaTitle: "Zero Restriction Golf Quarter-Zips: Power Torque Waterproof & Z425 Guide",
    metaDescription:
      "Compare Zero Restriction golf quarter-zips including the 15,000mm seam-sealed Power Torque Half-Sleeve and Z425 Lightweight knit. Verified waterproof specs and sizing.",
    overview: [
      "Founded specifically to solve rain-gear swing restriction, Zero Restriction has spent more than three decades outfitting Ryder Cup, Presidents Cup, and tournament golfers for severe weather. Its Power Torque Half-Sleeve Waterproof Quarter-Zip ($298) remains one of the few true 15,000mm seam-sealed quarter-zip rain shells on the US market.",
      "Beyond rainwear, Zero Restriction's Z425 Lightweight Performance Quarter-Zip ($155) competes directly with Peter Millar and FootJoy in private club pro shops—offering sleek melange knits engineered to sit flat underneath vests and waterproof jackets without armhole bunching.",
    ],
    buyingAdvice: [
      "Choose the Power Torque Half-Sleeve if you play in genuine rainstorms and want 15,000mm seam-sealed waterproofing without wet cuffs crowding your golf grip.",
      "Choose the Z425 Lightweight Quarter-Zip if you want an everyday three-season pro-shop midlayer in up to 16 colorways that pairs seamlessly underneath a vest or shell.",
      "Check Zero Restriction's material disclosures before ordering rain shells in states with PFAS shipping restrictions (such as CA, CT, or CO).",
    ],
    relatedGuideSlugs: [
      "waterproof-vs-water-repellent-golf-quarter-zips",
      "three-layer-golf-layering-system-by-temperature",
      "how-should-a-golf-quarter-zip-fit",
    ],
  },
];

export function getBrandBySlug(slug: string): BrandProfile | undefined {
  return BRANDS.find((b) => b.slug === slug);
}
