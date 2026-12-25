# GolfQuarterZip — full catalogue marketplace research

**Verification date:** 2026-12-24  
**Catalogue size:** 23 published products (`src/data/products.ts`)  
**Markets:** Amazon.co.uk and Amazon.com researched independently per product  
**UK Associates tag (constructed links):** `golfquarterzi-21`  
**US Associates tag (constructed links):** `golfquarterzip-20` (project default in `src/lib/admin/amazon-us.ts`)  
**Method:** Browser MCP PDP/search checks, batch 01 UK findings incorporated, manufacturer pages where Amazon had no match. No production DB import performed.

---

## Summary counts

| Metric | Count |
|--------|------:|
| Products researched | 23 |
| UK Amazon **VERIFIED** (exact style / model on PDP) | 2 |
| US Amazon **VERIFIED** | 3 |
| Both markets with verified Amazon listing | 1 |
| UK-only verified Amazon | 1 |
| US-only verified Amazon | 2 |
| No suitable Amazon listing (both markets) | 17 |
| **CANDIDATE** (needs further confirmation before import) | 2 |
| **REJECTED** wrong-product hits documented | 3+ |

---

## Import CSV

Prepared partial-update file (blank cells preserved):  
`research/catalogue-research-2026-12-24/golfquarterzip-full-catalogue-import.csv`

Read-only preview against production DB (`scripts/preview-import-csv.ts`): **23/23 slug matches**, all rows **Update**, status **published** preserved.

---

## Per-product outcomes

### 1. `peter-millar-perth-performance-quarter-zip` — Perth Performance Quarter-Zip (ME0EK40)

| Market | Status | ASIN | Price | Sources |
|--------|--------|------|-------|---------|
| UK | NO LISTING FOUND | — | — | Batch 01 searches; no ME0EK40 |
| US | NO LISTING FOUND | — | — | Amazon US search |

**Confidence:** High for absence on Amazon. **Discrepancy:** Solid Perth / loop-terry sweaters are different lines (e.g. batch 01 B07MXN9ZZF rejected).

---

### 2. `peter-millar-stealth-performance-quarter-zip` — Stealth Performance (ME0XK60)

| Market | Status | ASIN | Price | Sources |
|--------|--------|------|-------|---------|
| UK | NO LISTING FOUND | — | — | Amazon UK search |
| US | NO LISTING FOUND | — | — | Amazon US search |

**Confidence:** High for absence on Amazon.

---

### 3. `footjoy-thermoseries-textured-half-zip` — ThermoSeries Textured Half-Zip (031DOR)

| Market | Status | ASIN | Price | Sources |
|--------|--------|------|-------|---------|
| UK | NO LISTING FOUND | — | — | Batch 01; hoodies/full-zips only |
| US | NO LISTING FOUND | — | — | ThermoSeries search |

**Rejected:** B0GL24PN2J, B0DV5KX7YC (hoodies).

---

### 4. `footjoy-womens-thermoseries-quarter-zip-midlayer` — Women's ThermoSeries (30689)

| Market | Status | ASIN | Price | Sources |
|--------|--------|------|-------|---------|
| UK | NO LISTING FOUND | — | — | Amazon UK search |
| US | NO LISTING FOUND | — | — | Amazon US search |

**Manufacturer:** https://www.footjoy.com/women/golf-apparel/base-mid-layers/14-zip-thermoseries-midlayer/066PIN.html?dwvar_066PIN_color=30689  

**Confidence:** High for absence on Amazon.

---

### 5. `nike-victory-dri-fit-mens-half-zip` — Victory Dri-FIT Men's 1/2-Zip (FD5837)

| Market | Status | ASIN | Price | Sources |
|--------|--------|------|-------|---------|
| UK | NO LISTING FOUND | — | — | Batch 01 |
| US | NO LISTING FOUND | — | — | FD5837 / Victory golf top search |

**Rejected:** B0GPX1W5P3 (Miler running half-zip).

---

### 6. `nike-victory-womens-dri-fit-quarter-zip` — Victory Women's 1/4-Zip (HF6586)

| Market | Status | ASIN | Price | Sources |
|--------|--------|------|-------|---------|
| UK | NO LISTING FOUND | — | — | Amazon UK search |
| US | **VERIFIED** | B0GCY5KPLZ | (blank — size offers from ~$107.72) | https://www.amazon.com/dp/B0GCY5KPLZ |

**Evidence:** PDP item model **HF6586-010**; women's Victory 1/4-zip golf top; matches catalogue HF6586. Buy-box price not captured (international delivery / variant pricing).

**Manufacturer UK:** https://www.nike.com/gb/t/victory-dri-fit-1-4-zip-golf-top-tL28u2cP/HF6586-010  

**Confidence:** High US product match; price unverified single amount.

---

### 7. `adidas-ultimate365-classic-quarter-zip` — Ultimate365 Classic (JL5321)

| Market | Status | ASIN | Price | Sources |
|--------|--------|------|-------|---------|
| UK | **CANDIDATE** | B0FDKW6JPM | £66.58 (batch 01) | https://www.amazon.co.uk/dp/B0FDKW6JPM |
| US | NO LISTING FOUND | — | — | JL5321 search |

**Gap:** PDP model **JVU39**, not JL5321 — not imported as verified.

---

### 8. `adidas-lightweight-upf-golf-quarter-zip` — Lightweight UPF (AD-LW-QZ placeholder)

| Market | Status | ASIN | Price | Sources |
|--------|--------|------|-------|---------|
| UK | NO LISTING FOUND | — | — | Generic UPF quarter-zip search |
| US | NO LISTING FOUND | — | — | — |

---

### 9. `adidas-womens-ultimate365-textured-quarter-zip` — Women's Ultimate365 (A1002)

| Market | Status | ASIN | Price | Sources |
|--------|--------|------|-------|---------|
| UK | NO LISTING FOUND | — | — | — |
| US | NO LISTING FOUND | — | — | — |

---

### 10. `under-armour-drive-midlayer-mens` — UA Drive Midlayer Men's 1/4 Zip (6013943)

| Market | Status | ASIN | Price | Sources |
|--------|--------|------|-------|---------|
| UK | **VERIFIED** | B0G1RY6FNB | £58.16 | https://www.amazon.co.uk/dp/B0G1RY6FNB |
| US | NO LISTING FOUND | — | — | No Amazon US listing for 6013943 |

**UK evidence:** Item model **6013943-001**; Drive Midlayer Half Zip; 1/4 zip golf layer; “Only 2 left in stock” (2026-12-24 PDP).

**US notes:** https://www.amazon.com/dp/B0CN926SRK lists “1/4 Zip” but model **1387124** = **UA Drive Midlayer Pullover** (different SKU per https://www.underarmour.com/en-us/p/shirts_and_tops/mens_ua_drive_midlayer_pullover/1387124.html vs quarter-zip **6013943**). **REJECTED** for this slug.

**US manufacturer (reference, not Amazon price):** https://www.underarmour.com/en-us/p/ua_drive_midlayer_mens_1-4_zip/6013943.html  

---

### 11. `under-armour-drive-midlayer-womens` — UA Drive Women's (6013990)

| Market | Status | ASIN | Price | Sources |
|--------|--------|------|-------|---------|
| UK | NO LISTING FOUND | — | — | Search 6013990 / women's Drive |
| US | NO LISTING FOUND | — | — | — |

---

### 12. `under-armour-sweaterfleece-quarter-zip` — UA SweaterFleece Men's 1/4 Zip (6003722)

| Market | Status | ASIN | Price | Sources |
|--------|--------|------|-------|---------|
| UK | **VERIFIED** | B0GLDFSWHH | £63.27 | https://www.amazon.co.uk/dp/B0GLDFSWHH |
| US | **VERIFIED** | B0GLDQVPZR | from **$80.00** | https://www.amazon.com/dp/B0GLDQVPZR |

**Evidence:** UK model **6003722** on PDP; US family PDP model **UA-6003722** (variant B0GLD479XP checked). US price is lowest visible “from” offer on PDP, not MSRP.

**Confidence:** High.

---

### 13. `puma-cloudspun-tech-quarter-zip` — CLOUDSPUN Tech LS 1/4 Zip (634826)

| Market | Status | ASIN | Price | Sources |
|--------|--------|------|-------|---------|
| UK | **REJECTED** related | B0FHC3T52Y | — | Model **634825** (left-chest branding), not **634826** |
| US | NO LISTING FOUND | — | — | 634826 search |

**Manufacturer:** https://www.pumagolf.com/products/cloudspun-tech-ls-quarter-zip-golf-jacket (SKU 634826)

---

### 14. `travismathew-cloud-quarter-zip-2-0` — Cloud Quarter Zip 2.0 (1MS309)

| Market | Status | ASIN | Price | Sources |
|--------|--------|------|-------|---------|
| UK | NO LISTING FOUND | — | — | — |
| US | NO LISTING FOUND | — | — | — |

---

### 15. `galvin-green-drake-insula-half-zip` — Drake INSULA™ (C01000219403)

| Market | Status | ASIN | Price | Sources |
|--------|--------|------|-------|---------|
| UK | NO LISTING FOUND | — | — | — |
| US | NO LISTING FOUND | — | — | — |

---

### 16. `zero-restriction-power-torque-waterproof-quarter-zip` — Power Torque (R338)

| Market | Status | ASIN | Price | Sources |
|--------|--------|------|-------|---------|
| UK | NO LISTING FOUND | — | — | — |
| US | NO LISTING FOUND | — | — | — |

---

### 17. `callaway-lightweight-quarter-zip-pullover` — Lightweight 1/4 Zip (CGKFD0R2)

| Market | Status | ASIN | Price | Sources |
|--------|--------|------|-------|---------|
| UK | NO LISTING FOUND | — | — | — |
| US | **VERIFIED** | B0GPNJBL8X | (blank — no buy box to test address) | https://www.amazon.com/dp/B0GPNJBL8X |

**Evidence:** PDP item model **CGKFD0R2**. Third-party snippets cited ~$79.99; not used in CSV (buy box not verified in session).

---

### 18. `callaway-womens-quarter-zip-pullover` — Women's 1/4 Zip (CGKFA0V1RT)

| Market | Status | ASIN | Price | Sources |
|--------|--------|------|-------|---------|
| UK | NO LISTING FOUND | — | — | — |
| US | NO LISTING FOUND | — | — | — |

---

### 19. `maelreg-lightweight-golf-quarter-zip` — MAELREG Lightweight (ML-LW-QZ placeholder)

| Market | Status | ASIN | Price | Sources |
|--------|--------|------|-------|---------|
| UK | NO LISTING FOUND | — | — | — |
| US | **CANDIDATE** | B0D6R51RXH (example) | ~$32.95 | Generic MAELREG golf quarter-zips |

**Gap:** No manufacturer style **ML-LW-QZ**; Amazon MAELREG line is generic marketplace apparel.

---

### 20. `footjoy-temposeries-tech-mid-layer` — TempoSeries Tech (032NAN)

| Market | Status | ASIN | Price | Sources |
|--------|--------|------|-------|---------|
| UK | NO LISTING FOUND | — | — | — |
| US | NO LISTING FOUND | — | — | — |

---

### 21. `zero-restriction-z425-lightweight-quarter-zip` — Z425 (L1016)

| Market | Status | ASIN | Price | Sources |
|--------|--------|------|-------|---------|
| UK | NO LISTING FOUND | — | — | — |
| US | NO LISTING FOUND | — | — | — |

---

### 22. `puma-womens-uv-golf-quarter-zip` — Women's UV 1/4 Zip (PM-W-UVQZ placeholder)

| Market | Status | ASIN | Price | Sources |
|--------|--------|------|-------|---------|
| UK | NO LISTING FOUND | — | — | — |
| US | NO LISTING FOUND | — | — | — |

---

### 23. `adidas-ultimate365-dwr-quarter-zip` — Ultimate365 DWR (KG4870)

| Market | Status | ASIN | Price | Sources |
|--------|--------|------|-------|---------|
| UK | **REJECTED** related | B0GQVF3TY5, B0DQXLKMKS | — | Models ULT365DWRTXT / JTX70 ≠ KG4870 |
| US | NO LISTING FOUND | — | — | — |

**Manufacturer:** https://www.adidas.com/us/ultimate365-durable-water-repellant-quarter-zip-sweatshirt/KG4870.html  

---

## Validation checklist

| Check | Result |
|-------|--------|
| 23 unique slugs in CSV | Pass |
| Slugs match production catalogue | Pass (preview importer) |
| No duplicate slug rows | Pass |
| ASIN format (where populated) | Pass |
| UK URLs on amazon.co.uk | Pass |
| US URLs on amazon.com | Pass |
| UK prices in GBP only | Pass (£58.16, £63.27) |
| US prices in USD only | Pass ($80 floor on SweaterFleece) |
| No seed MSRP used as live prices | Pass |
| Affiliate tags | UK `golfquarterzi-21`; US `golfquarterzip-20` |
| Partial import blank cells | Pass (no spec/editorial overwrites) |
| Production import executed | **No** (prepared file only) |

---

## Recommended next steps

1. **Import selectively** via admin partial CSV: highest value rows are `under-armour-sweaterfleece-quarter-zip` (new UK+US) and reaffirmed `under-armour-drive-midlayer-mens` UK.
2. **Promote candidates** only after manual JL5321 / MAELREG SKU confirmation.
3. **US Drive Midlayer 6013943:** monitor Amazon US for a true 6013943 listing; until then use manufacturer URL for US reference only (already in CSV `retailerUrlUs` for men's Drive).
4. **Premium / pro-shop brands** (Peter Millar, Galvin Green, Zero Restriction, TravisMathew): expect low Amazon coverage; consider non-Amazon retailers in a separate research pass if needed.

---

*Generated by autonomous catalogue research agent. Prior batch: `amazon-uk-research-batch-01-report.md` (not overwritten).*