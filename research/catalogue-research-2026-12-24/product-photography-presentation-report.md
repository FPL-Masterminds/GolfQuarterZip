# GolfQuarterZip — product photography and catalogue presentation

**Date:** 2026-12-24  
**Scope:** Local presentation work only. No commit, push, deploy, CSV re-import, reseed, or production database write.  
**Local site checked:** `http://localhost:4321` (UK `/` and US `/us/`).

## Result

All 23 catalogue products were researched for genuine product photography. **None could be implemented.** Official manufacturer and retailer photographs exist, but the licences that govern them do not permit reuse on this site. Amazon product images require Creators API access, which this project does not have.

Technical garment drawings remain the customer-facing image for every product. They are still labelled:

> Technical garment drawing for spec reference. Not a product photograph.

The photo renderer is ready. When an authorised image is stored on a product (`imageUrl` set and `imageSource` is `manufacturer`, `licensed`, or `existing`), `ProductGarmentPlate` shows that photograph, drops the drawing disclaimer, and falls back to the drawing if the file fails to load. No image fields were written.

The three post-import presentation issues are fixed locally. Marketplace prices, ASINs, affiliate tags, and publishing status were left unchanged.

## Product photography

| Measure | Count |
|---|---:|
| Catalogue products researched | 23 |
| Genuine authorised photographs implemented | 0 |
| Products still using the technical illustration | 23 |

### Why photographs were not used

A public product-page image is not a licence to republish it. Sources checked, and the reason each was rejected:

| Source | What was found | Why it was not used |
|---|---|---|
| Amazon product pages | Photographs exist for the verified ASINs | Associates rules allow product images only through Creators API or an approved data feed. Scraping or hotlinking is not permitted. Images from the API may not be stored. |
| Amazon Creators API | Not connected | No API credentials in the project. Amazon requires a fully accepted Associates account and at least 10 qualifying sales in the past 30 days. |
| Manufacturer product pages (UA, Nike, adidas, FootJoy, Peter Millar, PUMA, Callaway, TravisMathew, Galvin Green, Zero Restriction, MAELREG) | Exact-SKU photography is publicly visible | Site terms reserve those images. Peter Millar forbids displaying its material on another website. Nike says image permission is rarely granted. MAELREG requires written permission. |
| Under Armour media library and Brandfolder | Public press galleries exist; Brandfolder is private | Product galleries are not identified as catalogue styles 6003722, 6013943, or 6013990. Dealer policy requires UA-authorised images. Brandfolder access is by request. |
| adidas Newsroom and dealer catalogues | Press and wholesale photos exist | Newsroom assets are for press use, with stated rights restrictions. The October 2026 cold-weather release is not style JL5321. Wholesale catalogue PDFs are not a public reuse licence. |
| Callaway Apparel image library (`iwearcallaway.com`) | B2B product image library | Account request and image-usage terms are required. The AW26 catalogue is a trade catalogue, not a public licence. |
| FootJoy press page | Image requests are accepted by contact form | No downloadable, pre-cleared file for 031DOR, 30689, or 032NAN. |
| Wikimedia Commons, category “Under Armour quarter zips” | 22 photographs | Event photos of unidentified garments (Bernie Kosar; UW–Madison receptions). None match styles 6003722, 6013943, or 6013990. |
| Generic stock and AI product images | Available | Forbidden. They are not the catalogue garments. |

### Product-by-product outcome

| # | Product | Style | Exact photography found | Implemented |
|---|---|---|---|---|
| 1 | Peter Millar Perth Performance Quarter-Zip | ME0EK40 | Manufacturer PDP | No — terms forbid reuse |
| 2 | Peter Millar Stealth Performance Quarter-Zip | ME0XK60 | Manufacturer PDP | No — terms forbid reuse |
| 3 | FootJoy ThermoSeries Textured Half-Zip | 031DOR | Manufacturer PDP; press images on request | No |
| 4 | FootJoy Women's ThermoSeries Midlayer | 30689 | Manufacturer PDP; press images on request | No |
| 5 | Nike Victory Men's Dri-FIT 1/2-Zip | FD5837 | Nike PDP | No — permission rarely granted |
| 6 | Nike Victory Women's Dri-FIT 1/4-Zip | HF6586 | Nike PDP, exact style | No — permission rarely granted |
| 7 | adidas Ultimate365 Classic Quarter-Zip | JL5321 | adidas PDP and wholesale catalogue | No — catalogue is not a public licence |
| 8 | adidas Lightweight UPF Quarter-Zip | AD-LW-QZ | No exact licensed file matched | No |
| 9 | adidas Women's Ultimate365 Textured 1/4-Zip | A1002 | No exact licensed file matched | No |
| 10 | UA Drive Midlayer Men's 1/4 Zip | 6013943 | UA UK and US PDPs | No — not licensed for reuse |
| 11 | UA Drive Midlayer Women's 1/4 Zip | 6013990 | UA UK and US PDPs | No — not licensed for reuse |
| 12 | UA SweaterFleece Men's 1/4 Zip | 6003722 | UA UK and US PDPs | No — not licensed for reuse |
| 13 | PUMA CLOUDSPUN Tech LS 1/4 Zip | 634826 | No exact press photo in the public media hub | No |
| 14 | TravisMathew Cloud Quarter Zip 2.0 | 1MS309 | Shore Fire press photos are a different garment | No |
| 15 | Galvin Green Drake INSULA Half-Zip | C01000219403 | No licensed exact file | No |
| 16 | Zero Restriction Power Torque Quarter-Zip | R338 | No licensed exact file | No |
| 17 | Callaway Lightweight 1/4 Zip | CGKFD0R2 | Callaway Apparel PDP and B2B image library | No — library requires accepted terms |
| 18 | Callaway Women's 1/4 Zip | CGKFA0V1RT | Manufacturer PDP | No |
| 19 | MAELREG Lightweight Quarter-Zip | ML-LW-QZ | Product page | No — copying requires written permission |
| 20 | FootJoy TempoSeries Tech Mid-Layer | 032NAN | Press images on request | No |
| 21 | Zero Restriction Z425 Lightweight | L1016 | No licensed exact file | No |
| 22 | PUMA Women's UV Golf 1/4 Zip | PM-W-UVQZ | No exact licensed file matched | No |
| 23 | adidas Ultimate365 DWR Quarter-Zip | KG4870 | No exact licensed press file matched | No |

The homepage “Four good places to start” still uses drawings for the same reason. The selection prefers photographed products once four or more exist. Until then it shows the strongest commercially verified models: UA SweaterFleece, UA Drive men’s, Nike Victory women’s, and Callaway Lightweight.

## Website improvements

### Image system

Existing fields were reused. No second image system was added.

- `authorizedImageUrl` is set only when the database `imageUrl` is present and `imageSource` is not `illustration` or `amazon-api`.
- A catalogue photograph renders at a consistent 4:5 frame, contained (not cropped or stretched), with alt text of brand plus product name.
- A failed photograph falls back to the technical drawing and its disclaimer.
- Drawings are never presented as photographs.

### Homepage

Featured cards now follow commercial strength rather than database order. UK cards show £63.27 and £58.16 for the two verified Amazon prices, and an em dash where the UK price is unverified. US cards show $80, $85, $80, and $88.

### Market presentation

- UK manufacturer links for Drive men’s, Drive women’s, SweaterFleece, Nike Victory women’s, Peter Millar Perth, and Peter Millar Stealth point at verified UK or `/gb/` pages.
- UK brand links for Under Armour, Nike, adidas, FootJoy, and Peter Millar point at verified UK destinations.
- A UK page no longer falls back to an `en-us` manufacturer URL.
- US Drive men’s “Check at PGA TOUR Superstore” uses the PGA Superstore search. The stored Under Armour manufacturer URL is treated as the manufacturer link, not as a third-party retailer.
- The market switcher updates the header, footer, and `html lang` from the current path after a client navigation.
- Remaining dollar amounts on UK pages are labelled as US amounts. They are not converted into invented GBP prices.
- Guides, comparison tables, brand pages, and product cards use the same market routing.

### Components changed

`src/app/page.tsx`, `src/app/products/page.tsx`, `src/app/products/[slug]/page.tsx`, `src/app/brands/[slug]/page.tsx`, `src/app/guides/page.tsx`, `src/app/guides/[slug]/page.tsx`, `src/app/us/guides/page.tsx`, `src/app/about/page.tsx`, `src/app/affiliate-disclosure/page.tsx`, `src/components/ProductGarmentPlate.tsx`, `src/components/ProductCard.tsx`, `src/components/ComparisonMatrix.tsx`, `src/components/DisclosureBanner.tsx`, `src/components/Footer.tsx`, `src/components/CommercialPageTemplate.tsx`, `src/components/MarkdownRenderer.tsx`, `src/components/home/ProductRows.tsx`, `src/components/runway/ProductDetail.tsx`, `src/components/runway/Runway.tsx`, `src/lib/merge-product-record.ts`, `src/lib/catalog.ts`, `src/lib/price.ts`, `src/lib/market/locale.ts`, `src/lib/market/editorial.ts`, `src/lib/market/context.tsx`, `src/lib/market/commercial-copy.ts`, `src/lib/market/destinations.ts`, `src/config/site.ts`, `src/data/products.ts`, `src/data/commercial-pages.ts`, `scripts/test-merge-markets.ts`.

## Audit fixes

### 1. US SweaterFleece price terminology

`$80` is labelled **Verified US Amazon price**. The page states that the figure is a verified Amazon selling price and can change. The underlying `priceAmountUs` of 80 was not changed. Nike Victory women’s and Callaway Lightweight still show **Ref. US MSRP (not live retail)** because they have verified ASINs and no verified Amazon price.

### 2. UK Under Armour retailer link

UK Drive and SweaterFleece “Shop at Under Armour” links go to `underarmour.co.uk` product pages. They are not rewritten from `en-us`. If no verified UK destination exists, the direct link is omitted rather than sent to a US shop.

### 3. Editorial disclosure date

Footer, disclosure banner, about, affiliate disclosure, comparison tables, and product research lines use `SITE_CONFIG.lastCatalogVerification`, which is `2026-12-24`. The copy says catalogue research was last updated on that date. It does not say every displayed price was verified that day.

## Testing

| Check | Result |
|---|---|
| `npx tsc --noEmit` | Pass |
| `npm run lint` | Pass, 0 errors. 5 existing unused-variable warnings in import scripts, layout, and commercial-page types |
| `npm run build` | Pass. 140 pages generated |
| `npx tsx scripts/test-merge-markets.ts` | Pass |

### Visual browser checks

| Page | Observed |
|---|---|
| UK homepage | UK Edition. Featured: SweaterFleece £63.27, Drive £58.16, Nike women’s unverified, Callaway unverified. Drawings plus disclaimer. Disclosure date 2026-12-24 |
| UK homepage, 390×844 | Same products and prices. Drawings remain labelled as drawings |
| US homepage | US Edition. Featured: $80, $85, $80, $88. Header and footer stay on `/us/` |
| UK and US product indexes | 23 models. UK Drive £58.16 and SweaterFleece £63.27 labelled verified Amazon. US SweaterFleece $80 labelled verified Amazon. Nike and Callaway US links are the verified ASIN URLs and remain MSRP |
| UK and US SweaterFleece | UK: £63.27, B0GLDFSWHH, `golfquarterzi-21`, `underarmour.co.uk`. US: $80 verified Amazon, B0GLDQVPZR, `golfquarterzip-20` |
| UK Drive men’s | £58.16 verified Amazon, B0G1RY6FNB, UK manufacturer URL |
| UK and US Nike Victory women’s | UK price unverified, Nike GB URL, Amazon UK search. US $80 Ref. US MSRP, B0GCY5KPLZ |
| UK and US Callaway Lightweight | UK price unverified, Amazon UK search, no US retailer fallback. US $88 Ref. US MSRP, B0GPNJBL8X |
| UK and US Under Armour brand pages | UK shop link is `underarmour.co.uk`. US shop link is `underarmour.com`. Prices match the product pages |

Screenshots:

![UK homepage, desktop](screenshots/uk-homepage-featured-desktop.png)

![UK homepage, mobile](screenshots/uk-homepage-featured-mobile.png)

![US homepage, desktop](screenshots/us-homepage-featured-desktop.png)

## What was not changed

- Production database image, price, ASIN, affiliate, and publishing fields.
- The import CSV.
- Authentication and admin behaviour beyond the existing image allowlist.
- Live Vercel deployment. These presentation fixes are local until you approve a commit and deploy.

## What would unlock real photography

The renderer will pick up an authorised file without a new image system. The practical routes are an approved Amazon Creators API connection, a written manufacturer or press licence for a named style, or an affiliate image feed whose terms allow display. Until one of those exists, the drawings stay, and they stay labelled as drawings.
