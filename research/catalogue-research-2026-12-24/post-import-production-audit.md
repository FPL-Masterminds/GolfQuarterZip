# GolfQuarterZip — post-import production audit

**Audit date:** 2026-12-24  
**Scope:** Read-only comparison of live Neon production (`project_id`: `curly-boat-24048927`), source import CSV, pre-import research report, and production site `https://golfquarterzip.vercel.app/`.  
**Import file audited:** `research/catalogue-research-2026-12-24/golfquarterzip-full-catalogue-import.csv` (23 rows).  
**No database, code, deploy, or catalogue changes were made during this audit.**

---

## 1. Overall import result

| Result | Assessment |
|--------|------------|
| **Catalogue integrity** | **PASS** — All 23 CSV slugs match production products; all remain `published`. |
| **Verified commerce import** | **PASS** — All five spotlight marketplace results (UA Drive UK, UA SweaterFleece UK+US, Nike Women US, Callaway US) match CSV and research expectations in the database. |
| **Rejected / candidate listings** | **PASS** — `B0CN926SRK`, `B0FDKW6JPM`, and MAELREG candidates are not stored as verified ASINs. |
| **Partial-update behaviour** | **PASS** — Empty CSV cells did not clear existing seed `priceAmount` / USD reference values or editorial `record` JSON (`shortSummary`, `msrpUsd`, etc.). |
| **Live presentation** | **PARTIAL** — Commerce data renders correctly for UK GBP and most US cases; a few copy/link issues predate or are independent of import field accuracy (see §7–8). |

**Bottom line:** The import successfully wrote the intended dual-market Amazon research into production for the two UK and three US verified listings, updated research notes and verification dates catalogue-wide, and did not publish unverified candidates or the rejected US Drive ASIN.

---

## 2. CSV rows compared against production

| Check | Outcome |
|-------|---------|
| Row count | 23 CSV rows ↔ 23 production products |
| Slug alignment | **PASS** — 23/23 exact slug match |
| Publishing status | **PASS** — All `published` before and after (CSV had no status overrides) |
| UK commerce columns (`asin`, `amazonUkUrl`, `affiliateUrl`, `price`+`priceCurrency`, `availabilityUk`, `sourceNote`, `lastVerifiedDate`) | **PASS** where CSV supplied values; blank cells left existing non-commerce columns intact |
| US commerce columns (`asinUs`, `amazonUsUrl`, `affiliateUrlUs`, `priceAmountUs`, `availabilityUs`, `sourceNoteUs`, `lastVerifiedDateUs`, `retailerUrlUs`) | **PASS** where CSV supplied values |
| Editorial columns in CSV (empty) | **PASS** — No production overwrite of `record` editorial fields observed |

---

## 3. Successfully imported UK listings

| Slug | ASIN | Price | Affiliate | Notes |
|------|------|-------|-----------|-------|
| `under-armour-drive-midlayer-mens` | B0G1RY6FNB | £58.16 GBP | `amazon.co.uk` + `golfquarterzi-21` | Availability: “Only 2 left in stock.” |
| `under-armour-sweaterfleece-quarter-zip` | B0GLDFSWHH | £63.27 GBP | `amazon.co.uk` + `golfquarterzi-21` | Availability blank in CSV and DB (not a regression) |

---

## 4. Successfully imported US listings

| Slug | ASIN | Price in DB | Affiliate | Notes |
|------|------|-------------|-----------|-------|
| `under-armour-sweaterfleece-quarter-zip` | B0GLDQVPZR | $80 (`priceAmountUs`) | `amazon.com` + `golfquarterzip-20` | Availability documents “Offers from $80.00…” |
| `nike-victory-womens-dri-fit-quarter-zip` | B0GCY5KPLZ | *(null — intentional)* | `amazon.com` + `golfquarterzip-20` | ASIN/URL only per research |
| `callaway-lightweight-quarter-zip-pullover` | B0GPNJBL8X | *(null — intentional)* | `amazon.com` + `golfquarterzip-20` | ASIN/URL only per research |

`under-armour-drive-midlayer-mens` correctly has **no** US ASIN; `sourceNoteUs` documents rejection of B0CN926SRK and no US listing for style 6013943. `retailerUrlUs` points to Under Armour US product page.

---

## 5. Missing or incorrectly imported fields

| Item | Severity | Detail |
|------|----------|--------|
| Spotlight commerce fields | **None** | All expected ASINs, URLs, tags, and prices match CSV in production |
| `under-armour-sweaterfleece-quarter-zip` UK `availabilityUk` | **N/A** | CSV and DB both null; not required for PASS |
| Unverified products | **N/A** | No Amazon ASINs imported (correct) |

No **FAIL**-level missing commerce fields were found for verified listings.

---

## 6. Existing information unexpectedly changed

| Change | Expected? | Assessment |
|--------|-----------|------------|
| `lastVerifiedDate` / `lastVerifiedDateUs` → 2026-12-24 on all 23 products | Yes (CSV) | **PASS** |
| `sourceNote` / `sourceNoteUs` refreshed with research text | Yes (CSV) | **PASS** |
| Seed `priceAmount` + `priceCurrency: USD` on non-GBP rows | Preserved | **PASS** — Import did not convert catalogue MSRP columns to GBP |
| `record` JSON editorial (`shortSummary`, `msrpUsd`, attributes) | Unchanged | **PASS** |
| `under-armour-drive-midlayer-mens` UK commerce | Already in production pre-import | **PASS** — CSV marked “Preserves production UK commerce” |

Nothing indicated accidental clearing of verified UK Drive data or editorial bodies.

---

## 7. Affiliate URL verification

**Stored affiliate URLs (production):**

| Slug | UK affiliate | US affiliate |
|------|--------------|--------------|
| `under-armour-drive-midlayer-mens` | `https://www.amazon.co.uk/dp/B0G1RY6FNB?tag=golfquarterzi-21` | — |
| `under-armour-sweaterfleece-quarter-zip` | `https://www.amazon.co.uk/dp/B0GLDFSWHH?tag=golfquarterzi-21` | `https://www.amazon.com/dp/B0GLDQVPZR?tag=golfquarterzip-20` |
| `nike-victory-womens-dri-fit-quarter-zip` | — | `https://www.amazon.com/dp/B0GCY5KPLZ?tag=golfquarterzip-20` |
| `callaway-lightweight-quarter-zip-pullover` | — | `https://www.amazon.com/dp/B0GPNJBL8X?tag=golfquarterzip-20` |

| Check | Result |
|-------|--------|
| UK tag `golfquarterzi-21` | **PASS** on both UK affiliates |
| US tag `golfquarterzip-20` | **PASS** on all three US affiliates |
| UK hosts `amazon.co.uk` | **PASS** |
| US hosts `amazon.com` | **PASS** |
| UK ASIN reused as US ASIN (same slug or cross-slug) | **PASS** — None; SweaterFleece uses distinct ASINs per market |
| Rogue ASIN `B0CN926SRK` in production | **PASS** — Not present |
| Candidate `B0FDKW6JPM` as verified ASIN | **PASS** — Not present (only mentioned in adidas notes) |

---

## 8. Live product-page verification

**Method:** Browser inspection of production PDPs on UK and US editions (2026-12-24). Labels below are **live site** checks, distinct from database correctness.

### Spotlight products

| Product | Market | DB commerce | Live price / state | Amazon link | Overall live |
|---------|--------|-------------|-------------------|-------------|--------------|
| UA Drive Midlayer | UK | £58.16 GBP verified | Shows **£58.16**, “Ref. UK RRP”; verified date **2026-12-24** | `/dp/B0G1RY6FNB?tag=golfquarterzi-21` | **PASS** |
| UA Drive Midlayer | US | No US ASIN | **$85** “Ref. US MSRP **(not live retail)**”; Amazon is **search** link with `golfquarterzip-20` | No B0CN926SRK | **PASS** |
| UA SweaterFleece | UK | £63.27 GBP verified | **£63.27** “Ref. UK RRP”; Amazon product link correct | B0GLDFSWHH + UK tag | **PASS** |
| UA SweaterFleece | US | $80 `priceAmountUs` verified | **$80** shown but labelled **“Ref. US MSRP”**; disclaimer says manufacturer MSRP, not Amazon offer | B0GLDQVPZR + US tag | **PARTIAL** (amount/link correct; copy implies MSRP not verified Amazon offer) |
| Nike Victory Women | US | ASIN only, no `priceAmountUs` | **$80** from seed `msrpUsd`; Amazon product link correct; disclaimer appropriately non-Amazon-price | B0GCY5KPLZ | **PASS** (hero shows catalogue MSRP, not claimed Amazon price) |
| Callaway Lightweight | US | ASIN only | **$88** seed MSRP; Amazon product link correct | B0GPNJBL8X | **PASS** |

### Spot-check unverified UK pricing

| Page | Observation |
|------|-------------|
| `adidas-ultimate365-classic-quarter-zip` (UK) | **—** / “UK price unverified”; Amazon search link | **PASS** |
| `footjoy-thermoseries-textured-half-zip` (UK) | Same honest unverified state | **PASS** |

### Live issues (attention, not import data failures)

| Issue | Live assessment |
|-------|-----------------|
| UK PDP “Shop at Under Armour” on UA Drive / SweaterFleece points to **en-us** Under Armour URL | **PARTIAL** — `retailerUrlUk` is null; site falls back to seed `affiliateLinks.direct.url` / `retailerUrlUs` |
| Footer / disclosure blocks still cite **2026-12-22** in places while hero shows **2026-12-24** | **PARTIAL** — Stale sitewide copy |
| US SweaterFleece price qualifier vs Amazon-verified `priceAmountUs` | **PARTIAL** — Presentation layer (`merge-product-record.ts` uses `qualifier: "MSRP"` for all `priceAmountUs`) |

All audited PDPs loaded and remained published.

---

## 9. Updated UK and US catalogue coverage

Counts are based on **verified Amazon ASIN stored in production** (same definitions as pre-import research report).

| Metric | Pre-import research | Post-import production | Δ |
|--------|--------------------:|-----------------------:|---|
| Products researched / in catalogue | 23 | 23 | 0 |
| UK Amazon **verified** (ASIN + URLs) | 2 | 2 | 0 |
| US Amazon **verified** | 3 | 3 | 0 |
| Both markets verified | 1 | 1 | 0 |
| UK-only verified Amazon | 1 | 1 | 0 |
| US-only verified Amazon | 2 | 2 | 0 |
| No verified Amazon listing (either market) | 17 | 17 | 0 |
| Verified ASIN, **no** verified Amazon price | 2 (Nike women US, Callaway US) | 2 | 0 |
| Verified ASIN **with** verified price | UK: 2; US: 1 (SweaterFleece); both: SweaterFleece UK+US | Same | 0 |

**With verified Amazon price:** UK **2** / US **1** (SweaterFleece only on US). Drive UK has verified GBP price; Drive US has no Amazon listing.

Research report **CANDIDATE** rows (adidas B0FDKW6JPM, MAELREG) remain notes-only in production — **not** counted as verified coverage.

---

## 10. Discrepancies requiring attention

| Priority | Item | Type |
|----------|------|------|
| Low | US SweaterFleece PDP labels imported Amazon offer ($80) as “Ref. US MSRP” | UX / copy (DB correct) |
| Low | UK edition direct retailer CTA uses US Under Armour URLs when `retailerUrlUk` empty | Routing / seed fallback |
| Low | Sitewide footer disclosure date **2026-12-22** vs per-product **2026-12-24** | Copy consistency |
| — | Import or commerce data defects for verified listings | **None found** |

---

## Product-by-product import status

**Legend**

- **PASS** — CSV intent matches production (and live checks where performed).
- **PARTIAL** — Production correct; live presentation or minor field gap.
- **FAIL** — Wrong or missing required commerce data.
- **N/A** — No verified Amazon listing expected for that market.

| # | Slug | UK import | US import | DB overall | Live spot-check |
|---|------|-----------|-----------|------------|-----------------|
| 1 | `peter-millar-perth-performance-quarter-zip` | N/A | N/A | PASS | Not sampled |
| 2 | `peter-millar-stealth-performance-quarter-zip` | N/A | N/A | PASS | Not sampled |
| 3 | `footjoy-thermoseries-textured-half-zip` | N/A | N/A | PASS | UK: unverified price OK |
| 4 | `footjoy-womens-thermoseries-quarter-zip-midlayer` | N/A | N/A | PASS | Not sampled |
| 5 | `nike-victory-dri-fit-mens-half-zip` | N/A | N/A | PASS | Not sampled |
| 6 | `nike-victory-womens-dri-fit-quarter-zip` | N/A | PASS | PASS | US: Amazon link PASS |
| 7 | `adidas-ultimate365-classic-quarter-zip` | N/A | N/A | PASS | UK: candidate not imported |
| 8 | `adidas-lightweight-upf-golf-quarter-zip` | N/A | N/A | PASS | Not sampled |
| 9 | `adidas-womens-ultimate365-textured-quarter-zip` | N/A | N/A | PASS | Not sampled |
| 10 | `under-armour-drive-midlayer-mens` | PASS | N/A | PASS | UK/US spotlight PASS |
| 11 | `under-armour-drive-midlayer-womens` | N/A | N/A | PASS | Not sampled |
| 12 | `under-armour-sweaterfleece-quarter-zip` | PASS | PASS | PASS | US live PARTIAL label |
| 13 | `puma-cloudspun-tech-quarter-zip` | N/A | N/A | PASS | Not sampled |
| 14 | `travismathew-cloud-quarter-zip-2-0` | N/A | N/A | PASS | Not sampled |
| 15 | `galvin-green-drake-insula-half-zip` | N/A | N/A | PASS | Not sampled |
| 16 | `zero-restriction-power-torque-waterproof-quarter-zip` | N/A | N/A | PASS | Not sampled |
| 17 | `callaway-lightweight-quarter-zip-pullover` | N/A | PASS | PASS | US: Amazon link PASS |
| 18 | `callaway-womens-quarter-zip-pullover` | N/A | N/A | PASS | Not sampled |
| 19 | `maelreg-lightweight-golf-quarter-zip` | N/A | N/A | PASS | Candidate not imported |
| 20 | `footjoy-temposeries-tech-mid-layer` | N/A | N/A | PASS | Not sampled |
| 21 | `zero-restriction-z425-lightweight-quarter-zip` | N/A | N/A | PASS | Not sampled |
| 22 | `puma-womens-uv-golf-quarter-zip` | N/A | N/A | PASS | Not sampled |
| 23 | `adidas-ultimate365-dwr-quarter-zip` | N/A | N/A | PASS | Not sampled |

---

## Appendix A — Production commerce snapshot (verified listings only)

### `under-armour-drive-midlayer-mens`

| Field | UK | US |
|-------|----|----|
| ASIN | B0G1RY6FNB | — |
| Amazon URL | amazon.co.uk/dp/B0G1RY6FNB | — |
| Affiliate | tag golfquarterzi-21 | — |
| Price | 58.16 GBP | — |
| Availability | Only 2 left in stock. | — |
| Verified date | 2026-12-24 | 2026-12-24 (notes only) |

### `under-armour-sweaterfleece-quarter-zip`

| Field | UK | US |
|-------|----|----|
| ASIN | B0GLDFSWHH | B0GLDQVPZR |
| Price | 63.27 GBP | 80 USD |
| Affiliate tags | golfquarterzi-21 | golfquarterzip-20 |

### `nike-victory-womens-dri-fit-quarter-zip` (US)

- ASIN B0GCY5KPLZ; affiliate URL with `golfquarterzip-20`; `priceAmountUs` null; availability notes size-specific offers.

### `callaway-lightweight-quarter-zip-pullover` (US)

- ASIN B0GPNJBL8X; affiliate URL with `golfquarterzip-20`; `priceAmountUs` null.

---

## Appendix B — Audit evidence sources

| Source | Path / endpoint |
|--------|-----------------|
| Import CSV | `research/catalogue-research-2026-12-24/golfquarterzip-full-catalogue-import.csv` |
| Pre-import research | `research/catalogue-research-2026-12-24/golfquarterzip-full-catalogue-research-report.md` |
| Production database | Neon project `curly-boat-24048927`, `Product` table (read-only SQL) |
| Live site | `https://golfquarterzip.vercel.app/` |

---

*End of audit report.*