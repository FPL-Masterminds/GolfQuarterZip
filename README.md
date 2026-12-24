# GolfQuarterZip.com

An independent specialist golf apparel affiliate publication built with **Next.js (App Router + Static Export)**, **TypeScript**, **Tailwind CSS**, and a decoupled **MDX content repository** designed for zero-cost static hosting on **Cloudflare Pages**.

---

## Architecture Highlights

- **Static-First Performance**: Configured with `output: "export"` and `trailingSlash: true` in `next.config.ts` to emit pure static HTML, CSS, and minimal JS into `out/`—ideal for Cloudflare Pages global CDN delivery.
- **Content Separated from Presentation**:
  - **Products (`src/data/products.ts`)**: 23 verified men's and women's models with verified US MSRPs, verification dates, fiber ratios, fit profiles, multi-merchant links, and separated Manufacturer Specs / Buyer Observations / Editorial Assessment.
  - **Brands (`src/data/brands.ts`)**: 10 brand dossiers (`peter-millar`, `footjoy`, `nike`, `adidas`, `under-armour`, `puma`, `travismathew`, `callaway`, `galvin-green`, `zero-restriction`).
  - **Commercial Landing Pages (`src/data/commercial-pages.ts`)**: 7 non-cannibalizing core commercial hubs.
  - **Editorial Articles (`content/guides/*.mdx`)**: 13 launch MDX guides loaded at build time via `gray-matter`—publish 2–3 new guides weekly simply by dropping new `.mdx` files into `content/guides/` with zero application code changes.
- **Centralized Affiliate Routing (`src/config/affiliates.ts`)**: Update your Amazon Associates tag (`NEXT_PUBLIC_AMAZON_US_TAG`) or add CJ Affiliate / Impact / Awin / Avelon deep-link prefixes via environment variables without editing articles or product records.
- **Strict Amazon & Editorial Compliance**:
  - Mandatory Amazon Associates statement in footer & `/affiliate-disclosure/`.
  - All affiliate links include `rel="sponsored noopener noreferrer"`.
  - No Amazon scraping, no stale fake live Amazon pricing, no fabricated star ratings or AggregateRating JSON-LD, and no AI-fabricated branded SKU photographs.
  - Ready for **Amazon Creators API** (replacement for PA-API 5.0) via `LivePriceSnapshot` once 10 qualifying sales are reached, and ready for authorized affiliate image feeds via `authorizedImageUrl` on each product record.

---

## Local Development & Build

```bash
npm install
npm run dev      # Local dev server
npm run lint     # ESLint checks
npx tsc --noEmit # TypeScript typecheck
npm run build    # Generates static export in ./out
```

---

## Deploying to Cloudflare Pages (Free Tier)

1. Push this repository to **GitHub**.
2. In the **Cloudflare Dashboard**, go to **Workers & Pages → Create → Pages → Connect to Git**.
3. Select the `golfquarterzip` repository and configure:
   - **Framework preset**: `Next.js (Static HTML Export)`
   - **Build command**: `npm run build`
   - **Build output directory**: `out`
   - **Node version environment variable**: `NODE_VERSION = 22`
4. Add environment variables from `.env.example` under **Settings → Environment variables**:
   - `NEXT_PUBLIC_SITE_URL=https://golfquarterzip.com`
   - `NEXT_PUBLIC_GA_MEASUREMENT_ID=G-XXXXXXXXXX` (optional)
   - `NEXT_PUBLIC_AMAZON_US_TAG=yourtag-20`
   - Direct affiliate deep-link wrapper prefixes as each network approves your site.
5. Attach `golfquarterzip.com` (and redirect `www.golfquarterzip.com` → `golfquarterzip.com`) under **Custom domains**.

---

## Post-Launch SEO, Analytics & Affiliate Checklist

1. **Google Search Console**:
   - Verify `golfquarterzip.com` via DNS TXT record in Cloudflare DNS.
   - Submit `https://golfquarterzip.com/sitemap.xml`.
   - Inspect and request indexing for `/` and the 7 core commercial pages first.
2. **Google Analytics 4 (GA4)**:
   - Set `NEXT_PUBLIC_GA_MEASUREMENT_ID` in Cloudflare Pages and redeploy.
   - Confirm `affiliate_outbound_click` custom events fire in GA4 DebugView (includes `product_id`, `brand`, `merchant`, and `placement` parameters).
3. **Affiliate Network Activation**:
   - Apply to **Amazon Associates US**, **CJ Affiliate** (Nike, FootJoy, PUMA, TravisMathew, TGW), **Impact** (Peter Millar, adidas, PGA TOUR Superstore), **Awin** (Under Armour), and **Avelon** (Galvin Green).
   - Once you pass 10 qualifying Amazon sales in 30 days, enable **Amazon Creators API** to populate authorized SKU images (`authorizedImageUrl`) and live availability snapshots.
4. **Pinterest & Organic Distribution**:
   - Use vertical 2:3 pin assets (`/public/images/social/pinterest-layering-kit.jpg` and `/public/images/editorial/pinterest-layering-kit.webp`) to distribute seasonal layering kits and brand comparisons without spam.

---

## Weekly Publishing Workflow (2–3 New Guides/Week)

1. Create a new file in `content/guides/<target-slug>.mdx` using the frontmatter schema from any existing guide in `content/guides/`.
2. Set `status: "published"`, link `featuredProducts` to slugs in `src/data/products.ts`, and cross-link `relatedCommercialPages` + `relatedGuides`.
3. Run `npm run build` locally to confirm zero broken links, then commit and push to `main`—Cloudflare Pages automatically rebuilds the static site and updates `sitemap.xml`.
