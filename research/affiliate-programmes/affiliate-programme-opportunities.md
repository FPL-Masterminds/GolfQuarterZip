# GolfQuarterZip affiliate programme opportunities

**Research date:** 24 December 2026  
**Scope:** Research only. No applications, accounts, retailer contact, catalogue changes, or code changes were made.  
**Catalogue source:** `src/data/products.ts` and `research/catalogue-research-2026-12-24/golfquarterzip-full-catalogue-import.csv`.  
**Status labels used throughout:** CONFIRMED (read on an official brand, retailer, or network page), DIRECTORY (third-party listing only), UNKNOWN (not confirmed).

---

## 1. Executive finding

The practical route to genuine product photography is an approved affiliate relationship with a merchant that already sells the exact style code, then use of that merchant’s product feed or catalogue image URLs under the programme terms.

Joining a programme does **not** automatically licence every photograph on a retailer’s website. Official network documentation does confirm that approved publishers can receive product image URLs through feeds or catalogues. Those images are supplied for promotion of the merchant. Local hosting, cropping, or reuse after the relationship ends is not confirmed and should be treated as not permitted unless the merchant’s programme terms say otherwise.

Amazon Associates remains the only live commerce integration. Creators API access is still unavailable. Amazon ASINs in the catalogue do **not** map automatically to another retailer’s SKU.

**Immediate commercial position**

- 0 of 23 products currently have authorised product photography on GolfQuarterZip.
- 20 of 23 products have a real manufacturer style code that can be matched to a retailer listing.
- 3 products use placeholder style codes (`AD-LW-QZ`, `ML-LW-QZ`, `PM-W-UVQZ`). Those cannot be matched to a feed until the real manufacturer code is recorded.
- After approval, the strongest image-plus-commission routes are brand DTC programmes that officially mention a product feed or catalogue: Nike UK/US, PUMA UK, Callaway Apparel, Zero Restriction, Galvin Green, Under Armour UK/US, adidas US, and DICK’S Sporting Goods for US visitors.
- No programme has been joined, so no feed image can be displayed yet.

---

## 2. Catalogue extracted from the live product data

Brands actually present: Peter Millar, FootJoy, Nike Golf, adidas Golf, Under Armour Golf, PUMA Golf, TravisMathew, Galvin Green, Zero Restriction, Callaway Apparel, MAELREG.

TravisMathew and MAELREG are in the catalogue. The original brief omitted TravisMathew. `src/data/brands.ts` covers 10 brands and omits MAELREG.

| # | Product | Brand | Style | Gender | Categories | UK Amazon ASIN | US Amazon ASIN |
|---|---|---|---|---|---|---|---|
| 1 | Perth Performance Quarter-Zip | Peter Millar | ME0EK40 | men | best-overall, mens, premium | none | none |
| 2 | Stealth Performance Quarter-Zip (Crown Crafted) | Peter Millar | ME0XK60 | men | best-overall, mens, premium, lightweight | none | none |
| 3 | ThermoSeries Textured Half-Zip Pullover | FootJoy | 031DOR | men | best-overall, mens, premium, winter | none | none |
| 4 | Women's 1/4 Zip ThermoSeries Midlayer | FootJoy | 30689 | women | best-overall, womens, premium, winter | none | none |
| 5 | Victory Dri-FIT Men's 1/2-Zip Golf Top | Nike Golf | FD5837 | men | mens, lightweight | none | none |
| 6 | Victory Women's Dri-FIT 1/4-Zip Golf Top | Nike Golf | HF6586 | women | best-overall, womens, lightweight, affordable | none | B0GCY5KPLZ |
| 7 | Ultimate365 Classic Quarter-Zip | adidas Golf | JL5321 | men | best-overall, mens | none | none |
| 8 | Lightweight UPF Men's Golf Quarter-Zip | adidas Golf | AD-LW-QZ | men | affordable, mens, lightweight | none | none |
| 9 | Women's Ultimate365 Textured 1/4-Zip Pullover | adidas Golf | A1002 | women | womens, affordable, lightweight | none | none |
| 10 | UA Drive Midlayer Men's 1/4 Zip | Under Armour Golf | 6013943 | men | best-overall, mens, winter | B0G1RY6FNB | none |
| 11 | UA Drive Midlayer Women's 1/4 Zip | Under Armour Golf | 6013990 | women | best-overall, womens, winter | none | none |
| 12 | UA SweaterFleece Men's 1/4 Zip | Under Armour Golf | 6003722 | men | best-overall, mens, affordable, winter | B0GLDFSWHH | B0GLDQVPZR |
| 13 | CLOUDSPUN Tech LS 1/4 Zip | PUMA Golf | 634826 | men | best-overall, mens, lightweight | none | none |
| 14 | Cloud Quarter Zip 2.0 | TravisMathew | 1MS309 | men | best-overall, mens, premium, winter | none | none |
| 15 | Drake INSULA Half-Zip Mid-Layer | Galvin Green | C01000219403 | men | premium, mens, winter | none | none |
| 16 | Power Torque Half-Sleeve Waterproof Quarter-Zip | Zero Restriction | R338 | men | best-overall, mens, premium, winter | none | none |
| 17 | Lightweight 1/4 Zip Golf Pullover (Weather Series) | Callaway Apparel | CGKFD0R2 | men | best-overall, mens, affordable, lightweight | none | B0GPNJBL8X |
| 18 | Women's 1/4 Zip Golf Pullover | Callaway Apparel | CGKFA0V1RT | women | womens, affordable, lightweight | none | none |
| 19 | Lightweight Golf Quarter-Zip Pullover | MAELREG | ML-LW-QZ | men | affordable, mens, lightweight | none | none |
| 20 | TempoSeries Tech Mid-Layer 1/4 Zip | FootJoy | 032NAN | men | premium, mens, lightweight | none | none |
| 21 | Z425 Lightweight Performance Quarter-Zip | Zero Restriction | L1016 | men | premium, mens, lightweight | none | none |
| 22 | Women's UV Golf 1/4 Zip | PUMA Golf | PM-W-UVQZ | women | womens, affordable, lightweight | none | none |
| 23 | Ultimate365 Durable Water-Repellent Quarter-Zip | adidas Golf | KG4870 | men | mens, winter | none | none |

Verified Amazon coverage is limited to four products: Nike women’s HF6586 (US only), UA Drive men’s 6013943 (UK only), UA SweaterFleece 6003722 (UK and US), and Callaway men’s CGKFD0R2 (US only). Catalogue identifiers were not changed.

Placeholder style codes are not manufacturer codes. adidas sells a UPF Lightweight Quarter Zip under style `TM4544S24`, and MAELREG sells a Lightweight Golf Quarter Zip Pullover under SKU `MGSW017`. Those are **candidate matches only**. They must not be written into the catalogue as if they were confirmed identifiers.

---

## 3. Image-permission rules

Five categories, as requested:

1. **Explicitly supplied for affiliate publisher use.** Network or merchant documentation says approved publishers receive banners, creative, catalogue images, or feed image URLs.
2. **Display through an approved API.** CJ and Impact document publisher APIs that can return product records including image URLs.
3. **Downloadable and locally hosted.** Not confirmed for any programme researched. Do not assume this.
4. **Must remain remotely hosted.** Default safe assumption for feed `image_url` / `Image URL` fields unless the merchant terms allow caching.
5. **Cannot be reused.** Retailer website photographs that are not supplied through the affiliate programme, Amazon listing photographs outside Amazon’s own tools, and any image scraped from a manufacturer site.

### What official network documentation actually says

**Awin — CONFIRMED**

- Product feeds include name, description, price, images, and a deep link. Source: [Awin Product Feed Publisher Guide](https://help.awin.com/developers/docs/product-feed-publisher-guide-intro).
- Feed column documentation requires `image_url`. Publisher columns include Awin-hosted `aw_image_url` / `awin_image_url` at 200×200 and `aw_thumb_url` / `awin_thumb_url` at 70×70. Source: [Awin feed column descriptions](https://cdn.document360.io/ec9ead62-8ecc-46ef-aac7-9b0a9081b40b/Images/Documentation/PM-FeedColumnDescriptions%281%29.pdf) and [Awin Resize and Caching Service](https://help.awin.com/developers/docs/awin-resize-and-caching-service).
- Awin caches those resized copies for 30 days. Width and height can be changed with URL parameters. A 200×200 default is too small for a product plate; a larger requested size still depends on the merchant original.
- Publisher terms: [Awin publisher terms](https://www.awin.com/gb/publisher-terms). The standard terms treat images as Advertiser Materials. Publishers may publish them, without modification, to market the advertiser while approved, and must remove them on request. This is a promotion licence, not a general photography licence.
- Awin feed availability is per advertiser. Approval to Awin does not mean every joined merchant has a usable feed.

**Impact — CONFIRMED**

- Partner catalogues include `Image URL` and `Alternative Image URL 1–5`, plus price, availability, description, MPN, UPC, and a tracking product URL. Download options: platform, FTP, API. Source: [Download Product Catalogs as a Partner](https://help.impact.com/partner/what-would-you-like-to-learn-about/platform-features/marketing-content/product-marketplace-and-catalogs/download-product-catalogs-as-a-partner).
- Impact Format catalogues are the standardised version. Advertiser Format varies by brand.
- The Impact Master Campaign Agreement grants a revocable licence to use Creative solely to perform the campaign. Source: [Master Campaign Agreement](https://app.impact.com/public/legal/content/MCA.ihtml).
- A catalogue exists only if the brand uploaded one. Zero Restriction’s official page says a current product catalog is available in Impact. Other Impact brands still need a post-approval check.

**CJ Affiliate — CONFIRMED at network level**

- CJ shopping feeds can include `image_link` and up to ten `additional_image_link` values. Publishers can export feeds or query the Product Search API. Source: [CJ product feed documentation](https://lab-developers.d.cjpowered.com/docs/data-imports/product-feeds) and [CJ Product Feed API](https://lab-developers.d.cjpowered.com/graphql/reference/Product%20Feed).
- Whether Nike, PUMA, Callaway Apparel, FootJoy, or DICK’S currently publish a feed containing the exact catalogue style is UNKNOWN until after approval.
- CJ publisher signup: [https://signup.cj.com/member/signup/publisher/](https://signup.cj.com/member/signup/publisher/). Direct fetch of that page was blocked; the URL is the official signup destination cited by Nike, PUMA, Callaway Apparel, and DICK’S.

**Avelon — CONFIRMED at network level**

- Avelon requires live feeds to include product name, MPN, make, RRP, sale price, currency, image URL, UPC, EAN, ASIN, stock, and URL. Source: [Live Affiliate Product Feeds](https://avelonetwork.com/support/brand/live-affiliate-product-feeds).
- Approved publishers can download a feed or use an API after being set as a publisher. Source: [Affiliate Onboarding Guide](https://avelonetwork.com/support/affiliate/affiliate-onboarding-guide).
- Galvin Green’s Avelon overview says the programme provides product feeds. Source: [Avelon golf programmes](https://avelonetwork.com/affiliate/program-overviews/top-golf-affiliate-programs).
- Image reuse after download is UNKNOWN until Galvin Green’s programme terms are read inside Avelon.

**What is not confirmed**

- No researched programme published a public statement that GolfQuarterZip may download product photographs and host them permanently on its own servers.
- No researched programme confirmed that scraping product pages is allowed.
- Amazon listing images remain outside this research as a photography source. Amazon Associates image use is governed by Amazon’s own tools and terms, and Creators API access is not available.

---

## 4. Brand affiliate programmes

### Nike Golf

| Market | Programme | Network | Commission | Cookie | Feed | Images | Application |
|---|---|---|---|---|---|---|---|
| US | CONFIRMED | CJ Affiliate, CONFIRMED on Nike’s US page | up to 15% on valid US sales, CONFIRMED | 7 days, CONFIRMED | Automated product feed, CONFIRMED | Feed image licence UNKNOWN until terms are read | [Nike US affiliate help](https://www.nike.com/help/a/nike-affiliate-program) |
| UK | CONFIRMED | UNKNOWN on Nike’s UK page. Directories say Awin. Do not treat Awin as confirmed. | up to 11%, CONFIRMED | 30 days, CONFIRMED | Automated product feed, CONFIRMED | Same as US | [Nike UK affiliate help](https://www.nike.com/gb/help/a/nike-affiliate-programme) |

Nike reviews applications for traffic, aesthetics, content, audience fit, and brand alignment. GolfQuarterZip is a specialist golf apparel site, which matches Nike’s listed partner types. Approval is not guaranteed. Exact styles confirmed on Nike: FD5837 on nike.com; HF6586 on nike.com and nike.com/gb.

### adidas Golf

| Market | Programme | Network | Commission | Cookie | Feed | Images | Application |
|---|---|---|---|---|---|---|---|
| US | CONFIRMED official page exists | Impact Radius, CONFIRMED in the official page text retrieved via search after direct fetch returned 403 | UNKNOWN. Official page says see Service Agreement | UNKNOWN | Creative assets mentioned; product catalogue UNKNOWN until joined | UNKNOWN | [adidas US affiliate page](https://www.adidas.com/us/help/us-company-information/what-is-our-affiliate-program) |
| UK | No dedicated official adidas.co.uk affiliate page found | DIRECTORY: Awin CID 77022 | UNKNOWN from adidas. Directories list about 5% default | DIRECTORY: 30 days | DIRECTORY only | UNKNOWN | Apply inside Awin after confirming the programme is listed |

adidas US says it looks for partners with an audience targeted to men and women aged 18–24, an engaged audience, and measurable performance. GolfQuarterZip’s audience is golf apparel buyers, which may not match that stated age target. Treat adidas US as apply-and-see, not as a likely immediate approval.

Exact styles confirmed: JL5321 on adidas.com/us; A1002 is a wholesale/retailer style, while adidas.com/us lists Ultimate365 Textured Quarter-Zip Top under `IU4698`; KG4870 on adidas.com/us. UK retailer listings for JL5321 were found at Major Golf Direct and Clarke’s Golf. Those retailers’ affiliate programmes were not confirmed.

### Under Armour Golf

| Market | Programme | Network | Commission | Cookie | Feed | Images | Application |
|---|---|---|---|---|---|---|---|
| US | CONFIRMED | Awin, CONFIRMED (“Sign Up Through Awin”) | UNKNOWN on official page. Directories say about 5% | UNKNOWN on official page. Directories say 30 days | UNKNOWN on official page | UNKNOWN | [UA US affiliate page](https://www.underarmour.com/en-us/t/ua-affiliate-program/) |
| UK | CONFIRMED | Impact, CONFIRMED (“Read the Impact Agreement”) | “a %”, official page does not state the number | UNKNOWN | UNKNOWN on official page | UNKNOWN | [UA UK affiliate page](https://www.underarmour.co.uk/en-gb/t/ua-affiliate-program/) |

UA UK says applicants need a high-quality relevant website and lists sports, fashion, review, and blog publishers. Exact styles confirmed: 6013943 on underarmour.co.uk; 6013990 on underarmour.com; 6003722 on DICK’S Sporting Goods.

### PUMA Golf

| Market | Programme | Network | Commission | Cookie | Feed | Images | Application |
|---|---|---|---|---|---|---|---|
| UK | CONFIRMED | CJ Affiliate, CONFIRMED | Incentive-based; number not published | 30 days, CONFIRMED | Product feeds, CONFIRMED | Feed image licence UNKNOWN until CJ/PUMA terms are read | [PUMA UK affiliate programme](https://uk.puma.com/uk/en/affiliate-program) |
| US | CONFIRMED | CJ Affiliate, CONFIRMED | Incentive-based; number not published | up to 30 days, CONFIRMED | Not stated on the US help page | UNKNOWN | [PUMA US affiliate help](https://help.us.puma.com/hc/en-us/articles/38827399780507-How-it-Works) |

Exact style 634826 confirmed on pumagolf.com, Carl’s Golfland, and Worldwide Golf Shops. The women’s catalogue style `PM-W-UVQZ` is a placeholder. PUMA Golf sells several women’s UV quarter-zips; none was confirmed as the catalogue garment.

### Callaway Apparel

CONFIRMED official page: [Callaway Apparel affiliate programme](https://www.callawayapparel.com/pages/affiliate-program).

- Network: CJ, programme ID 3150741.
- Commission: 5%.
- Cookie: UNKNOWN on the official page.
- Feed: official page says affiliates receive a product catalog and data feeds.
- Images: catalog/feed image URLs are the expected source; local hosting UNKNOWN.
- Market: the site is US-oriented. UK Callaway Apparel availability for CGKFD0R2 and CGKFA0V1RT was not confirmed.
- Exact products: CGKFD0R2 is live on callawayapparel.com. CGKFA0V1RT is listed on callawayapparel.com and was out of stock on the research date.

### Zero Restriction

CONFIRMED official page: [Zero Restriction creators and affiliates](https://zerorestriction.com/pages/affiliate-program).

- Network: Impact.
- Cookie: 30 days.
- Commission: UNKNOWN. Official page says terms are in the Impact service agreement. Directory rates of 6% and 15% conflict and are not used.
- Feed: official page says a current product catalog is available in Impact.
- Images: catalog images are the expected source after approval; local hosting UNKNOWN.
- Market: US DTC. UK availability of R338 and L1016 was not confirmed.
- Exact products: R338 and L1016 confirmed at Carl’s Golfland. Zero Restriction’s own catalog is the intended source after Impact approval.

### Peter Millar

CONFIRMED Impact signup page: [Peter Millar Impact application](https://app.impact.com/campaign-promo-signup/Peter-Millar.brand?execution=e1s1).

- Commission, cookie, feed, and image terms: UNKNOWN on the public signup page.
- Directories list 1% and a 7-day cookie for a US programme. Those figures are not official confirmation.
- UK programme: DIRECTORY only. A separate Peter Millar UK Impact/Partnerize listing was not confirmed on petermillar.co.uk.
- Exact products: ME0EK40 confirmed on petermillar.co.uk, Function18, Golfbase, and Carl’s Golfland. ME0XK60 confirmed at US specialist retailers including Threadfellows and Harbour Thread. Function18 has no confirmed official affiliate programme.

### FootJoy

No official FootJoy affiliate page was found on footjoy.com. The closest FootJoy page is FJ Insider, which is a customer loyalty programme.

- DIRECTORY: CJ CID 5033111, about 5%, 30-day cookie, multi-market listings including UK.
- UK TradeTracker programme: previously reported inactive; not reconfirmed as live.
- Commission, feed, and images: UNKNOWN until a live CJ or other network listing is opened after publisher signup.
- Exact products: 031DOR, 30689, and 032NAN confirmed on footjoy.com. PGA TOUR Superstore lists a ThermoSeries Textured men’s golf quarter zip; the fetched listing did not show style 031DOR, so that match is not confirmed. Carl’s Golfland lists a ThermoSeries Textured Half-Zip with style 41089, which is not the catalogue style 031DOR.

### TravisMathew

CONFIRMED official page: [TravisMathew affiliate/creator page](https://travismathew.com/pages/affiliate).

- This is a creator/influencer programme: seeded product, discount code, and a share of sales.
- Commission, cookie, network, feed, and image rights: UNKNOWN.
- FAQ text still says the creator programme is “coming soon”, which conflicts with the live affiliate page.
- Directory claims of 8% or Impact 1% are not official confirmation.
- Exact product 1MS309 confirmed on travismathew.com and Carl’s Golfland.
- Suitability: a publication can apply, but this is not a standard deep-link publisher programme.

### Galvin Green

CONFIRMED on Avelon’s official golf programmes page.

- Network: Avelon.
- Commission: 10.50%.
- Attribution: 30 days.
- Status: open for applications.
- Feed: Avelon says Galvin Green provides product feeds.
- Images: feed image URLs are required by Avelon; reuse terms UNKNOWN until programme T&Cs are read.
- Application: [Avelon affiliate signup](https://app.avelonetwork.com/signup/affiliate).
- Exact product: C01000219403 confirmed on galvingreen.com (SKU prefix C01000219403) and at UK retailers including The Golf Shop Online, Teepeg, and Snainton Golf. Those UK retailers’ affiliate programmes were not confirmed.

### MAELREG

CONFIRMED signup page exists: [MAELREG GoAffPro](https://maelreg.goaffpro.com/create-account). The fetched page showed only the join heading.

- Commission, cookie, feed, and image terms: UNKNOWN.
- Official product page: [MAELREG Lightweight Golf Quarter Zip Pullover](https://www.maelreg.com/products/lightweight-golf-quarter-zip-pullover), SKU MGSW017. Catalogue style remains `ML-LW-QZ`.
- UK availability: not confirmed.

---

## 5. Retailer affiliate programmes

These retailers were researched as candidates. A retailer selling a product is not the same as a confirmed affiliate partnership.

### UK retailers

| Retailer | Affiliate programme | Network | Commission | Feed | Approved images | Exact catalogue products found | Application |
|---|---|---|---|---|---|---|---|
| American Golf | Official affiliates URL did not return programme terms | DIRECTORY: Partnerize | DIRECTORY: 1–5% | UNKNOWN | UNKNOWN | No exact style-code match confirmed in this pass. A “Drive Half Zip” listing was not confirmed as 6013943 | Official page unusable on research date. Partnerize signup: [signup.partnerize.com](https://signup.partnerize.com/signup/en) |
| Scottsdale Golf | CONFIRMED on Avelon | Avelon; directories also list Awin | Avelon: 5.25%. Directory Awin: 3–3.5% | UNKNOWN for this retailer | UNKNOWN | No exact style-code match found in this pass. Site stocks Peter Millar, adidas, Nike, PUMA, Under Armour, TravisMathew | [Avelon Scottsdale profile](https://app.avelonetwork.com/provider/profile/scottsdalegolf) |
| GolfOnline | No official affiliate page found | DIRECTORY: FlexOffers | DIRECTORY: 1.6% existing / 4.8% new | UNKNOWN | UNKNOWN | Exact catalogue styles not confirmed | FlexOffers listing only |
| Clubhouse Golf | No official affiliate page found | DIRECTORY: Awin CID 39290 | DIRECTORY: 7.5–8% | UNKNOWN | UNKNOWN | Exact style-code matches not confirmed in this pass | Apply inside Awin if the programme is listed |
| Function18 | No official affiliate page. FlexOffers listing reported closed | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | ME0EK40 confirmed. FD5837 reported by search, style page not re-fetched | No confirmed application URL |
| Trendy Golf | US privacy policy names Shopify Collabs | Shopify Collabs | UNKNOWN. Older 6% claims are not current confirmation | UNKNOWN | UNKNOWN | Exact styles not confirmed | No public application URL confirmed |
| The Golf Shop Online | Not researched as a named candidate; found while checking Galvin Green | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | Drake INSULA confirmed | No programme confirmed |
| Clarke’s Golf | Found while checking JL5321 and 6013990 | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | JL5321 and 6013990 confirmed | No programme confirmed |

### US retailers

| Retailer | Affiliate programme | Network | Commission | Feed | Approved images | Exact catalogue products found | Application |
|---|---|---|---|---|---|---|---|
| DICK’S Sporting Goods | CONFIRMED | CJ, CONFIRMED | “Competitive”; number not on official page | Product datafeed, CONFIRMED | Datafeed is intended for featuring products; image licence details UNKNOWN until terms | 6003722 confirmed, style number shown on the product page | [DICK’S affiliate programme](https://www.dickssportinggoods.com/s/marketing/affiliate-program) |
| Golf Galaxy | No official affiliate page found | DIRECTORY: AvantLink and CJ | DIRECTORY only | UNKNOWN | UNKNOWN | SweaterFleece 1/4 zip listed; style 6003722 confirmed on DICK’S, not reconfirmed on the Golf Galaxy page itself | Network signup only |
| PGA TOUR Superstore | No official affiliate page on pgatoursuperstore.com | DIRECTORY: Impact | DIRECTORY: about 4–6%; FlexOffers 0.8% | DIRECTORY | UNKNOWN | ThermoSeries Textured listing found; style 031DOR not shown. Older SweaterFleece listing is style 1359971, not 6003722 | Impact marketplace after signup |
| Worldwide Golf Shops | Official `/affiliates` URL returned almost no programme text | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | PUMA CLOUDSPUN Tech 1/4 zip listed; style 634826 not shown on the fetched snippet | Official page incomplete |
| GlobalGolf | CONFIRMED official affiliate page | UNKNOWN on the official page. Directories say Impact | UNKNOWN | UNKNOWN | Creative toolkit mentioned; product images UNKNOWN | Exact catalogue styles not confirmed | [GlobalGolf affiliates](https://www.globalgolf.com/affiliates/) |
| TGW | Official affiliate URL currently shows Sportsman’s Guide copy | DIRECTORY: CJ | Official page text is not reliable for TGW | UNKNOWN | UNKNOWN | Exact styles not confirmed | Do not apply from the current official page until TGW-specific terms reappear |
| Carl’s Golfland | No official affiliate page found | DIRECTORY: Pepperjam/Partnerize and FlexOffers | DIRECTORY: about 3.2–6% | UNKNOWN | UNKNOWN | ME0EK40, 1MS309, 634826, R338, L1016 confirmed | Network signup only |
| Fairway Jockey | CONFIRMED official collab page | Direct | 10%, CONFIRMED | UNKNOWN | UNKNOWN | Custom-club retailer. Catalogue apparel not confirmed | [Fairway Jockey collab](https://fairwayjockey.com/pages/collab) |

DICK’S official page accepts affiliates who drive traffic to US websites, including publishers outside the US. Affiliates who route traffic to non-US websites are not permitted. That makes DICK’S usable for the US edition, not the UK edition.

Carl’s Golfland is commercially important because it sells several exact styles, but its programme terms, feed, and image rights were not confirmed on Carl’s own site.

---

## 6. Opportunity matrix

Ranking weights exact catalogue coverage, image/feed access, application accessibility, commission, and UK/US coverage. Image access is weighted most heavily. Unconfirmed directory rates are not used as ranking facts.

| Rank | Brand / Retailer | Market | Affiliate programme | Network | Commission | Product feed | Approved images | Exact products available | Application URL |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Galvin Green | UK + US DTC | CONFIRMED | Avelon | 10.50% CONFIRMED | CONFIRMED by Avelon | Feed image URL required by Avelon; reuse terms UNKNOWN | C01000219403 CONFIRMED | https://app.avelonetwork.com/signup/affiliate |
| 2 | Nike | UK | CONFIRMED | UNKNOWN officially; directories say Awin | up to 11% CONFIRMED | Automated feed CONFIRMED | Feed exists; image licence UNKNOWN until terms | FD5837 and HF6586 CONFIRMED on nike.com/gb | https://www.nike.com/gb/help/a/nike-affiliate-programme |
| 3 | Nike | US | CONFIRMED | CJ CONFIRMED | up to 15% CONFIRMED | Automated feed CONFIRMED | Same | FD5837 and HF6586 CONFIRMED on nike.com | https://www.nike.com/help/a/nike-affiliate-program |
| 4 | Callaway Apparel | US | CONFIRMED | CJ CONFIRMED | 5% CONFIRMED | Catalog and data feeds CONFIRMED | Catalog/feed expected; local hosting UNKNOWN | CGKFD0R2 CONFIRMED; CGKFA0V1RT listed, out of stock | https://www.callawayapparel.com/pages/affiliate-program |
| 5 | Zero Restriction | US | CONFIRMED | Impact CONFIRMED | UNKNOWN | Current catalog CONFIRMED | Catalog expected; local hosting UNKNOWN | R338 and L1016 CONFIRMED at authorised retailers; brand catalog after approval | https://zerorestriction.com/pages/affiliate-program |
| 6 | PUMA | UK | CONFIRMED | CJ CONFIRMED | Incentive-based, number UNKNOWN | Product feeds CONFIRMED | Feed expected; licence UNKNOWN | 634826 CONFIRMED on pumagolf.com | https://uk.puma.com/uk/en/affiliate-program |
| 7 | PUMA | US | CONFIRMED | CJ CONFIRMED | Incentive-based, number UNKNOWN | UNKNOWN on US page | UNKNOWN | 634826 CONFIRMED | https://help.us.puma.com/hc/en-us/articles/38827399780507-How-it-Works |
| 8 | DICK’S Sporting Goods | US | CONFIRMED | CJ CONFIRMED | UNKNOWN | Product datafeed CONFIRMED | Datafeed intended for featuring products; licence UNKNOWN | 6003722 CONFIRMED | https://www.dickssportinggoods.com/s/marketing/affiliate-program |
| 9 | Under Armour | UK | CONFIRMED | Impact CONFIRMED | UNKNOWN | UNKNOWN | UNKNOWN | 6013943 CONFIRMED; 6013990 CONFIRMED at Clarke’s Golf UK | https://www.underarmour.co.uk/en-gb/t/ua-affiliate-program/ |
| 10 | Under Armour | US | CONFIRMED | Awin CONFIRMED | UNKNOWN | UNKNOWN | UNKNOWN | 6013990 CONFIRMED; 6003722 CONFIRMED at DICK’S | https://www.underarmour.com/en-us/t/ua-affiliate-program/ |
| 11 | adidas | US | CONFIRMED page | Impact CONFIRMED from official page text | UNKNOWN | UNKNOWN | Creative assets mentioned | JL5321, KG4870 CONFIRMED; A1002 is a related style code | https://www.adidas.com/us/help/us-company-information/what-is-our-affiliate-program |
| 12 | adidas | UK | DIRECTORY | DIRECTORY Awin 77022 | UNKNOWN | DIRECTORY | UNKNOWN | JL5321 CONFIRMED at UK specialists | Confirm inside Awin |
| 13 | Peter Millar | US | CONFIRMED Impact signup | Impact CONFIRMED | UNKNOWN | UNKNOWN | UNKNOWN | ME0EK40 and ME0XK60 CONFIRMED at brand/retail | https://app.impact.com/campaign-promo-signup/Peter-Millar.brand?execution=e1s1 |
| 14 | FootJoy | US/UK | DIRECTORY | DIRECTORY CJ 5033111 | UNKNOWN | UNKNOWN | UNKNOWN | 031DOR, 30689, 032NAN CONFIRMED on footjoy.com | Search FootJoy inside CJ after signup |
| 15 | Scottsdale Golf | UK | CONFIRMED on Avelon | Avelon | 5.25% CONFIRMED on Avelon | UNKNOWN | UNKNOWN | Exact catalogue styles not confirmed | https://app.avelonetwork.com/provider/profile/scottsdalegolf |
| 16 | MAELREG | US DTC | Signup page exists | GoAffPro | UNKNOWN | UNKNOWN | UNKNOWN | Placeholder style; MGSW017 is a candidate only | https://maelreg.goaffpro.com/create-account |
| 17 | TravisMathew | US | Creator programme CONFIRMED | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | 1MS309 CONFIRMED | https://travismathew.com/pages/affiliate |
| 18 | GlobalGolf | US | CONFIRMED page | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | Exact styles not confirmed | https://www.globalgolf.com/affiliates/ |
| 19 | Carl’s Golfland | US | DIRECTORY | DIRECTORY Partnerize/FlexOffers | UNKNOWN | UNKNOWN | UNKNOWN | Several exact styles CONFIRMED | Confirm inside Partnerize/FlexOffers |
| 20 | American Golf | UK | DIRECTORY | DIRECTORY Partnerize | UNKNOWN | UNKNOWN | UNKNOWN | Exact styles not confirmed | Confirm inside Partnerize |
| 21 | Clubhouse Golf | UK | DIRECTORY | DIRECTORY Awin | UNKNOWN | UNKNOWN | UNKNOWN | Exact styles not confirmed | Confirm inside Awin |
| 22 | PGA TOUR Superstore | US | DIRECTORY | DIRECTORY Impact | UNKNOWN | DIRECTORY | UNKNOWN | Exact current styles not confirmed | Confirm inside Impact |
| 23 | Golf Galaxy | US | DIRECTORY | DIRECTORY AvantLink/CJ | UNKNOWN | UNKNOWN | UNKNOWN | 6003722 likely; style confirmed on DICK’S | Confirm inside AvantLink/CJ |
| 24 | Worldwide Golf | US | Official page incomplete | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | 634826 listing found; style not shown | https://www.worldwidegolfshops.com/affiliates |
| 25 | GolfOnline | UK | DIRECTORY | DIRECTORY FlexOffers | UNKNOWN | UNKNOWN | UNKNOWN | Exact styles not confirmed | FlexOffers listing only |
| 26 | Function18 | UK | Not confirmed | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | ME0EK40 CONFIRMED | No confirmed programme |
| 27 | Trendy Golf | UK/US | Privacy policy names Shopify Collabs | Shopify Collabs | UNKNOWN | UNKNOWN | UNKNOWN | Exact styles not confirmed | No public URL confirmed |
| 28 | TGW | US | Official page currently unreliable | DIRECTORY CJ | UNKNOWN | UNKNOWN | UNKNOWN | Exact styles not confirmed | Do not use current official page |
| 29 | Fairway Jockey | US | CONFIRMED | Direct | 10% CONFIRMED | UNKNOWN | UNKNOWN | Catalogue apparel not confirmed | https://fairwayjockey.com/pages/collab |

---

## 7. Product-by-product coverage

“Approved photography available” means a merchant that sells the exact style also has an officially documented feed or catalogue. It does **not** mean GolfQuarterZip can display the image today.

| Product | Style | Amazon UK | Amazon US | Best UK alternative | Best US alternative | Affiliate route | Approved photography | Feed can supply image | Best commercial route |
|---|---|---|---|---|---|---|---|---|---|
| Perth Performance Quarter-Zip | ME0EK40 | none | none | petermillar.co.uk CONFIRMED; Function18 CONFIRMED | Carl’s Golfland CONFIRMED | Peter Millar Impact CONFIRMED; Function18 and Carl’s programmes UNKNOWN | After Peter Millar approval, if catalog exists | UNKNOWN until catalog is opened | Apply to Peter Millar Impact; keep Amazon unused |
| Stealth Performance Quarter-Zip | ME0XK60 | none | none | UK specialist availability UNKNOWN | Threadfellows / Harbour Thread CONFIRMED; brand programme is the commercial route | Peter Millar Impact | After approval, if catalog exists | UNKNOWN | Apply to Peter Millar Impact |
| ThermoSeries Textured Half-Zip | 031DOR | none | none | UK specialist match not confirmed | footjoy.com CONFIRMED | FootJoy programme DIRECTORY CJ | Only after a confirmed FootJoy feed | UNKNOWN | Confirm FootJoy inside CJ; do not use Carl’s 41089 listing |
| Women's ThermoSeries Midlayer | 30689 | none | none | UK match not confirmed | footjoy.com CONFIRMED | FootJoy DIRECTORY CJ | Only after a confirmed FootJoy feed | UNKNOWN | Confirm FootJoy inside CJ |
| Nike Victory men’s half-zip | FD5837 | none | none | nike.com/gb CONFIRMED | nike.com CONFIRMED | Nike UK feed CONFIRMED; Nike US CJ feed CONFIRMED | Yes after approval, via official feed | Yes, Nike officially offers an automated feed | Apply Nike UK and Nike US |
| Nike Victory women’s quarter-zip | HF6586 | none | B0GCY5KPLZ | nike.com/gb CONFIRMED | nike.com CONFIRMED | Nike UK/US | Yes after approval | Yes | Apply Nike UK and Nike US; keep Amazon US as fallback |
| Ultimate365 Classic | JL5321 | none | none | Clarke’s Golf / Major Golf Direct CONFIRMED; adidas.co.uk not reconfirmed | adidas.com/us CONFIRMED | adidas US Impact; adidas UK DIRECTORY Awin | After adidas approval, if catalog exists | UNKNOWN | Apply adidas US; confirm adidas UK on Awin |
| adidas Lightweight UPF | AD-LW-QZ | none | none | Cannot match a placeholder | Carl’s lists TM4544S24 as a candidate only | adidas programmes, after real style is recorded | No | No | Record the real manufacturer style before any feed match |
| Women's Ultimate365 Textured | A1002 | none | none | UK match not confirmed | Threadfellows lists A1002; adidas.com/us lists IU4698 | adidas US Impact | After approval, only if feed contains A1002 or the confirmed equivalent | UNKNOWN | Confirm the live adidas style code before linking |
| UA Drive men’s | 6013943 | B0G1RY6FNB | none | underarmour.co.uk CONFIRMED | underarmour.com listing referenced in catalogue notes | UA UK Impact; UA US Awin | After approval, if feed/catalog exists | UNKNOWN | Apply UA UK and UA US; keep Amazon UK |
| UA Drive women’s | 6013990 | none | none | Clarke’s Golf CONFIRMED | underarmour.com CONFIRMED | UA UK/US | After approval, if feed/catalog exists | UNKNOWN | Apply UA UK and UA US |
| UA SweaterFleece | 6003722 | B0GLDFSWHH | B0GLDQVPZR | UK UA/Amazon | DICK’S CONFIRMED; Amazon US | DICK’S CJ datafeed CONFIRMED; UA programmes | Yes after DICK’S approval if the feed contains 6003722 | DICK’S officially provides a datafeed | Apply DICK’S for US; UA programmes for both markets |
| PUMA CLOUDSPUN Tech | 634826 | none | none | UK PUMA match not reconfirmed | pumagolf.com CONFIRMED; Carl’s and Worldwide Golf listings | PUMA UK/US CJ; PUMA UK feed CONFIRMED | Yes after PUMA UK approval if feed contains 634826 | PUMA UK officially offers a feed | Apply PUMA UK and PUMA US |
| TravisMathew Cloud 2.0 | 1MS309 | none | none | UK match not confirmed | travismathew.com and Carl’s CONFIRMED | Creator programme, not a standard publisher feed | No confirmed publisher image feed | No | Apply only if a publication creator route is acceptable |
| Galvin Green Drake | C01000219403 | none | none | The Golf Shop Online / Teepeg CONFIRMED | galvingreen.com CONFIRMED | Galvin Green Avelon feed CONFIRMED | Yes after approval, via Avelon feed | Yes | Apply Galvin Green on Avelon first |
| Zero Restriction Power Torque | R338 | none | none | UK match not confirmed | Carl’s CONFIRMED | Zero Restriction Impact catalog CONFIRMED | Yes after approval, via Impact catalog | Yes, catalog confirmed | Apply Zero Restriction on Impact |
| Callaway Lightweight | CGKFD0R2 | none | B0GPNJBL8X | UK match not confirmed | callawayapparel.com CONFIRMED | Callaway Apparel CJ catalog/feeds CONFIRMED | Yes after approval | Yes | Apply Callaway Apparel; keep Amazon US as fallback |
| Callaway women’s | CGKFA0V1RT | none | none | UK match not confirmed | callawayapparel.com listed, out of stock | Callaway Apparel CJ | After approval, if catalog still contains the style | Yes if still in catalog | Apply Callaway Apparel; do not treat Amazon B07BSYYWSW as this style |
| MAELREG Lightweight | ML-LW-QZ | none | none | UK match not confirmed | maelreg.com candidate MGSW017 | GoAffPro signup exists | UNKNOWN | UNKNOWN | Confirm real SKU, then read GoAffPro terms |
| FootJoy TempoSeries | 032NAN | none | none | UK match not confirmed | footjoy.com CONFIRMED | FootJoy DIRECTORY CJ | Only after a confirmed FootJoy feed | UNKNOWN | Confirm FootJoy inside CJ |
| Zero Restriction Z425 | L1016 | none | none | UK match not confirmed | Carl’s CONFIRMED | Zero Restriction Impact catalog | Yes after approval | Yes | Apply Zero Restriction |
| PUMA women’s UV | PM-W-UVQZ | none | none | Cannot match a placeholder | Several PUMA women’s UV quarter-zips exist; none confirmed as this product | PUMA programmes after real style is recorded | No | No | Record the real manufacturer style first |
| adidas Ultimate365 DWR | KG4870 | none | none | UK match not confirmed | adidas.com/us CONFIRMED | adidas US Impact | After approval, if catalog exists | UNKNOWN | Apply adidas US |

### Products that could receive genuine photographs immediately after approval

These are the products with an exact style match **and** an officially documented feed or catalogue:

1. Galvin Green Drake — Avelon feed.
2. Nike FD5837 — Nike automated feed, UK and US.
3. Nike HF6586 — Nike automated feed, UK and US.
4. Callaway CGKFD0R2 — Callaway Apparel catalog and data feeds.
5. Callaway CGKFA0V1RT — same programme, currently out of stock on the brand site.
6. Zero Restriction R338 — Impact catalog.
7. Zero Restriction L1016 — Impact catalog.
8. PUMA 634826 — PUMA UK product feed; US feed not stated on the US page.
9. UA SweaterFleece 6003722 — DICK’S datafeed for US visitors.

The remaining products can still be monetised through brand programmes, but image supply is UNKNOWN until the feed or catalogue is opened after approval. Placeholder-style products cannot receive a matched photograph until the real style code is recorded.

---

## 8. Eligibility

GolfQuarterZip is a live specialist golf apparel publication with 23 products, UK and US editions, editorial content, and an existing Amazon Associates setup. That is a suitable proposition for content-publisher programmes. It is not a guarantee of approval.

| Programme | Can apply now? | Extra requirement found | UK publisher | US-targeted pages |
|---|---|---|---|---|
| Awin network | Yes, live site required | Small signup deposit; each advertiser then reviews | Yes | Yes, if the advertiser accepts the publisher |
| CJ network | Yes, live site required | Advertiser-level review | Yes | Yes |
| Impact network | Yes, marketplace review | Brand-level review | Yes | Yes |
| Avelon | Yes | Content publishers preferred; cashback/coupon sites excluded | Yes | Galvin Green DTC serves both markets |
| Nike US | Yes, after CJ | Manual review of traffic, aesthetics, content, brand fit | UK publisher can apply; programme is for nike.com US sales | Yes |
| Nike UK | Yes | Selected websites; sports and content sites listed | Yes | UK store |
| adidas US | Yes, after Impact | Official page prefers 18–24 audience and measurable performance | Possible, not assured | Yes |
| UA UK | Yes, after Impact | High-quality relevant website | Yes | UK store |
| UA US | Yes, after Awin | Site reviewed for fit | Yes | US store |
| PUMA UK/US | Yes, after CJ | Brand can refuse a site | Yes | Separate programmes |
| Callaway Apparel | Yes, after CJ | UNKNOWN beyond CJ membership | UNKNOWN | US site |
| Zero Restriction | Yes, after Impact | Reviewed application | UNKNOWN | US site |
| Peter Millar | Yes, Impact signup exists | Terms not public | UNKNOWN | US programme according to directories |
| DICK’S | Yes, after CJ | Must drive traffic to US websites | UK-based publisher accepted if traffic goes to the US site | Yes |
| Galvin Green | Yes, Avelon | Open for applications | Yes | US DTC available |
| TravisMathew | Creator application exists | Following and promotional strategy | UNKNOWN | US site |
| MAELREG | Signup page exists | Terms not visible | UNKNOWN | US DTC |
| FootJoy | Only after confirming a live network listing | No official brand page | UNKNOWN | UNKNOWN |
| PGA TOUR Superstore / Golf Galaxy / Carl’s / American Golf / Clubhouse | Only after network listing is confirmed | UNKNOWN | UNKNOWN | Market-specific |

No researched programme published a minimum traffic number or a minimum sales number on the official pages reviewed. Nike and adidas US do say they review traffic and performance. Do not invent thresholds.

---

## 9. Implementation recommendations

Do not change application code in this research task. The existing image system can take authorised feed images later without a rebuild.

Current architecture:

- Prisma stores `imageUrl` and `imageSource`.
- `authorizedImageUrl` is set only when `imageUrl` is present and `imageSource` is not `illustration` or `amazon-api`.
- Allowed sources: `illustration`, `manufacturer`, `licensed`, `amazon-api`, `existing`.
- Amazon API images cannot be stored permanently.
- `ProductGarmentPlate` shows a photograph when `authorizedImageUrl` is set, otherwise the technical drawing.
- `next.config.ts` has `images.unoptimized: true`, so remote HTTPS feed URLs can be displayed without adding image hosts first.

Recommended later integration, after approvals:

1. Keep Amazon links where a verified ASIN already exists.
2. Add market-specific merchant destinations beside Amazon, using the existing affiliate config pattern. `src/config/affiliates.ts` currently contains assumed networks that this research has now corrected or marked UNKNOWN. Those assumptions should be updated only in a later implementation task.
3. After a programme is approved, download that merchant’s feed or catalogue and match on manufacturer style code / MPN, not on Amazon ASIN.
4. Store the feed image URL in `imageUrl` and set `imageSource` to `licensed` or `manufacturer` only after the programme terms confirm publisher display.
5. Prefer remote feed URLs. Do not copy images onto GolfQuarterZip storage unless the merchant terms allow caching or local hosting.
6. Store market-specific merchant URLs separately from Amazon URLs. A UK Nike deep link and a US Nike deep link are different destinations.
7. If a feed image fails, keep the current drawing fallback.
8. Do not add a paid image CDN or a new feed platform. Awin, Impact, CJ, and Avelon already provide the feeds.

Matching rule: use the catalogue style code. For placeholder styles, stop and record the real manufacturer code first.

---

## 10. Amazon alternatives

An Amazon ASIN does not identify the same product at another retailer. Matching was done on manufacturer style code.

Confirmed non-Amazon routes for products that already have an Amazon ASIN:

- Nike HF6586: nike.com and nike.com/gb, plus Amazon US B0GCY5KPLZ.
- UA 6013943: underarmour.co.uk, plus Amazon UK B0G1RY6FNB.
- UA 6003722: DICK’S Sporting Goods and Amazon UK/US.
- Callaway CGKFD0R2: callawayapparel.com, plus Amazon US B0GPNJBL8X.

For the other 19 products, Amazon has no verified listing, so brand and specialist retailers are the only practical commerce routes.

---

## 11. AI recreation of Amazon photographs

A disclaimer does not make an AI impression of an Amazon product photograph authorised.

Amazon listing photographs are copyrighted works, usually owned by the brand or the photographer. Giving that photograph to an image model and asking for a close impression produces a derivative image based on the original photograph. Labelling it “AI-generated” does not create a licence from Amazon, the brand, or the photographer.

Amazon Associates terms allow Amazon-provided images only through Amazon’s approved tools and conditions. GolfQuarterZip does not currently have Creators API access, and the site already refuses to store Amazon API images permanently.

An AI recreation would also be a poor editorial substitute. Quarter-zip length, zip hardware, logo placement, fabric texture, and colourways are product facts. A generated lookalike can misrepresent the garment even when the prompt is careful.

The authorised routes are:

- affiliate feed or catalogue images after programme approval;
- manufacturer or retailer images supplied for publisher use;
- original photography of a garment GolfQuarterZip owns or is given permission to photograph.

Do not use NanoBanana, Opus, or any other model to recreate Amazon product photographs for publication.

---

## 12. Sources

Official pages read or confirmed on 24 December 2026:

- Nike US: https://www.nike.com/help/a/nike-affiliate-program
- Nike UK: https://www.nike.com/gb/help/a/nike-affiliate-programme
- adidas US: https://www.adidas.com/us/help/us-company-information/what-is-our-affiliate-program
- Under Armour US: https://www.underarmour.com/en-us/t/ua-affiliate-program/
- Under Armour UK: https://www.underarmour.co.uk/en-gb/t/ua-affiliate-program/
- PUMA UK: https://uk.puma.com/uk/en/affiliate-program
- PUMA US: https://help.us.puma.com/hc/en-us/articles/38827399780507-How-it-Works
- Callaway Apparel: https://www.callawayapparel.com/pages/affiliate-program
- Zero Restriction: https://zerorestriction.com/pages/affiliate-program
- Peter Millar Impact: https://app.impact.com/campaign-promo-signup/Peter-Millar.brand?execution=e1s1
- TravisMathew: https://travismathew.com/pages/affiliate
- Galvin Green / Avelon: https://avelonetwork.com/affiliate/program-overviews/top-golf-affiliate-programs
- MAELREG GoAffPro: https://maelreg.goaffpro.com/create-account
- DICK’S: https://www.dickssportinggoods.com/s/marketing/affiliate-program
- GlobalGolf: https://www.globalgolf.com/affiliates/
- Fairway Jockey: https://fairwayjockey.com/pages/collab
- Awin publisher signup: https://ui.awin.com/publisher-signup/en/awin
- Awin publisher terms: https://www.awin.com/gb/publisher-terms
- Awin feed guide: https://help.awin.com/developers/docs/product-feed-publisher-guide-intro
- Awin image caching: https://help.awin.com/developers/docs/awin-resize-and-caching-service
- Impact partner signup: https://app.impact.com/signup/none/create-new-mediapartner-account-flow.ihtml
- Impact catalogues: https://help.impact.com/partner/what-would-you-like-to-learn-about/platform-features/marketing-content/product-marketplace-and-catalogs/download-product-catalogs-as-a-partner
- Impact MCA: https://app.impact.com/public/legal/content/MCA.ihtml
- CJ signup: https://signup.cj.com/member/signup/publisher/
- CJ feeds: https://lab-developers.d.cjpowered.com/docs/data-imports/product-feeds
- Avelon signup: https://app.avelonetwork.com/signup/affiliate
- Avelon feeds: https://avelonetwork.com/support/brand/live-affiliate-product-feeds
- Partnerize signup: https://signup.partnerize.com/signup/en
- Scottsdale Avelon: https://app.avelonetwork.com/provider/profile/scottsdalegolf

Directory sources were used only to identify candidates. They are not treated as confirmed commission, cookie, or image terms.
