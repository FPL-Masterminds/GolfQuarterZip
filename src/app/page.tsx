import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { getResolvedLooks } from "@/data/looks";
import { getPublishedProducts, getPublishedProductsBySlugs } from "@/lib/catalog";
import { getRequestMarket } from "@/lib/market/server";
import { marketPath } from "@/lib/market/paths";
import { hreflangAlternates, marketCanonical } from "@/lib/market/seo";
import { formatProductPrice } from "@/lib/price";
import { getAllGuides } from "@/lib/guides";
import { localizeMarketCopy } from "@/lib/market/editorial";
import { DisclosureBanner } from "@/components/DisclosureBanner";
import { ProductGarmentPlate } from "@/components/ProductGarmentPlate";
import { ProductRows } from "@/components/home/ProductRows";
import { Runway } from "@/components/runway/Runway";

const TITLE = "Golf Quarter Zips for Men & Women, Compared | GolfQuarterZip.com";
const DESCRIPTION =
  "Discover, compare and choose quality golf quarter zips and performance layers. Shop complete looks, then check fabric, fit, warmth and price for men's and women's styles.";

export async function generateMetadata(): Promise<Metadata> {
  const market = await getRequestMarket();
  return {
    title: { absolute: TITLE },
    description: DESCRIPTION,
    alternates: {
      canonical: marketCanonical("/", market),
      languages: hreflangAlternates("/"),
    },
    openGraph: {
      title: TITLE,
      description: DESCRIPTION,
      url: marketPath("/", market),
      images: [{ url: "/images/social/og-default.jpg", width: 1200, height: 630 }],
    },
  };
}

const FEATURED_PRIORITY = [
  "under-armour-sweaterfleece-quarter-zip",
  "under-armour-drive-midlayer-mens",
  "nike-victory-womens-dri-fit-quarter-zip",
  "callaway-lightweight-quarter-zip-pullover",
  "peter-millar-perth-performance-quarter-zip",
  "adidas-womens-ultimate365-textured-quarter-zip",
  "footjoy-thermoseries-textured-half-zip",
];

/** Colour each featured drawing opens on, so the row is not four navy tops. */
const FEATURED_COLORWAYS: Record<string, string> = {
  "under-armour-sweaterfleece-quarter-zip": "Castlerock",
  "under-armour-drive-midlayer-mens": "Ultimate Black / Castlerock",
  "nike-victory-womens-dri-fit-quarter-zip": "Black / White",
  "callaway-lightweight-quarter-zip-pullover": "Dark Forest",
  "peter-millar-perth-performance-quarter-zip": "Navy",
  "adidas-womens-ultimate365-textured-quarter-zip": "Wonder Alumina",
  "footjoy-thermoseries-textured-half-zip": "Grey",
};

const MENS_SLUGS = [
  "peter-millar-stealth-performance-quarter-zip",
  "travismathew-cloud-quarter-zip-2-0",
  "under-armour-drive-midlayer-mens",
];

const WOMENS_SLUGS = [
  "nike-victory-womens-dri-fit-quarter-zip",
  "under-armour-drive-midlayer-womens",
  "footjoy-womens-thermoseries-quarter-zip-midlayer",
];

const CONTAINER = "mx-auto max-w-7xl px-5 sm:px-8";
const HEADING =
  "font-serif text-[2rem] sm:text-[2.75rem] leading-[1.06] tracking-[-0.022em] text-balance";
const BODY = "text-base leading-relaxed text-charcoal-800 max-w-[46ch]";

function RouteLink({ href, label, dark = false }: { href: string; label: string; dark?: boolean }) {
  return (
    <Link
      href={href}
      className={`inline-flex min-h-12 items-center gap-3 px-6 text-sm font-semibold transition-colors ${
        dark
          ? "bg-white text-navy-950 hover:bg-paper-200"
          : "bg-navy-950 text-white hover:bg-fairway-700"
      }`}
    >
      {label}
      <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
    </Link>
  );
}

export default async function HomePage() {
  const market = await getRequestMarket();
  const [leadGuide, ...guides] = getAllGuides().slice(0, 5);
  const products = await getPublishedProducts(market);
  const photographed = products.filter((product) => Boolean(product.authorizedImageUrl));
  const featuredPool = photographed.length >= 4 ? photographed : products;
  const FEATURED = FEATURED_PRIORITY.map((slug) => featuredPool.find((product) => product.slug === slug))
    .filter((product): product is NonNullable<typeof product> => Boolean(product))
    .slice(0, 4);
  if (FEATURED.length < 4) {
    for (const product of featuredPool) {
      if (FEATURED.length >= 4) break;
      if (!FEATURED.some((item) => item.slug === product.slug)) FEATURED.push(product);
    }
  }
  const MENS = await getPublishedProductsBySlugs(MENS_SLUGS, market);
  const WOMENS = await getPublishedProductsBySlugs(WOMENS_SLUGS, market);
  const p = (path: string) => marketPath(path, market);
  const WINTER = products
    .filter((product) => product.categories.includes("winter") && product.warmthRating >= 4)
    .sort((a, b) => b.warmthRating - a.warmthRating)
    .slice(0, 4);

  return (
    <>
      <Runway looks={getResolvedLooks(products)} />

      <section aria-labelledby="featured-heading" className="bg-white">
        <div className={`${CONTAINER} py-16 sm:py-24`}>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <h2 id="featured-heading" className={`${HEADING} max-w-[18ch] text-navy-950`}>
              Four good places to start
            </h2>
            <Link
              href={p("/best-golf-quarter-zips/")}
              className="inline-flex items-center gap-2 py-2 text-sm font-semibold text-fairway-700 hover:text-navy-950"
            >
              See all our top picks
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            </Link>
          </div>

          <ul className="mt-10 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURED.map((product) => (
              <li key={product.id}>
                <ProductGarmentPlate
                  showImageCaption
                  product={product}
                  initialColorway={FEATURED_COLORWAYS[product.slug]}
                />
                <Link href={p(`/products/${product.slug}/`)} prefetch={false} className="group mt-4 block">
                  <span className="flex justify-between gap-4 text-sm text-slate-600">
                    <span>{product.brandName}</span>
                    <span className="font-semibold tabular-nums text-navy-950">{formatProductPrice(product)}</span>
                  </span>
                  <span className="mt-1 block text-base font-semibold leading-snug text-navy-950 underline decoration-transparent underline-offset-4 transition-colors group-hover:decoration-current">
                    {product.name}
                  </span>
                  <span className="mt-1 block text-sm text-fairway-700">
                    {product.editorialDistinction}
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-12">
            <DisclosureBanner compact />
          </div>
        </div>
      </section>

      <section aria-labelledby="mens-heading" className="bg-paper-50">
        <div className="grid lg:grid-cols-[1.35fr_1fr]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/editorial/hero-links-layering.webp"
            alt="Golfer in a navy quarter-zip carrying his bag along a stone path through coastal links"
            width={1344}
            height={756}
            loading="lazy"
            decoding="async"
            className="h-full max-h-[760px] w-full object-cover object-[78%_50%] max-lg:aspect-[4/3]"
          />
          <div className="flex flex-col justify-center gap-7 px-5 py-14 sm:px-8 lg:max-w-[620px] lg:px-16 lg:py-20">
            <h2 id="mens-heading" className={`${HEADING} text-navy-950`}>
              Men&apos;s golf quarter zips
            </h2>
            <p className={BODY}>
              From slim, light layers to soft fleece for the clubhouse. Compare how each one fits,
              what it is made of and what it costs.
            </p>
            <ProductRows products={MENS} market={market} />
            <div>
              <RouteLink href={p("/best-mens-golf-quarter-zips/")} label="Shop men's quarter zips" />
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="womens-heading" className="bg-paper-100">
        <div className={`${CONTAINER} grid items-center gap-10 py-16 sm:py-24 lg:grid-cols-[1fr_1fr] lg:gap-20`}>
          <div className="flex flex-col gap-7 max-lg:order-2">
            <h2 id="womens-heading" className={`${HEADING} text-navy-950`}>
              Women&apos;s golf quarter zips
            </h2>
            <p className={BODY}>
              From light tops for warm mornings to proper midlayers for cold ones. See the fit,
              fabric and price of each before you choose.
            </p>
            <ProductRows products={WOMENS} market={market} />
            <div>
              <RouteLink href={p("/best-womens-golf-quarter-zips/")} label="Shop women's quarter zips" />
            </div>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/editorial/womens-morning-round.webp"
            alt="Golfer in a cream quarter-zip and navy trousers walking a tree-lined path with her putter"
            width={1200}
            height={800}
            loading="lazy"
            decoding="async"
            className="aspect-[4/5] w-full object-cover object-[50%_50%]"
          />
        </div>
      </section>

      <section aria-labelledby="winter-heading" className="bg-navy-950 text-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/editorial/cold-weather-bench.webp"
          alt="Charcoal quarter-zip and green quilted vest on a wooden bench above a misty links course"
          width={1200}
          height={800}
          loading="lazy"
          decoding="async"
          className="h-[46vw] max-h-[520px] min-h-[260px] w-full object-cover object-[50%_42%]"
        />
        <div className={`${CONTAINER} grid gap-10 py-14 sm:py-20 lg:grid-cols-[1fr_1.15fr] lg:gap-20`}>
          <div className="flex flex-col items-start gap-7">
            <h2 id="winter-heading" className={HEADING}>
              Winter golf, without the bulk
            </h2>
            <p className="max-w-[42ch] text-base leading-relaxed text-white/80">
              The warmest quarter zips we track, all rated four or five out of five for warmth.
              Enough to keep you playing when the course is quiet.
            </p>
            <RouteLink href={p("/golf-quarter-zips-for-winter/")} label="Shop winter layers" dark />
          </div>
          <ProductRows products={WINTER} market={market} dark />
        </div>
      </section>

      <section aria-labelledby="guides-heading" className="bg-paper-50">
        <div className={`${CONTAINER} py-16 sm:py-24`}>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <h2 id="guides-heading" className={`${HEADING} text-navy-950`}>
              Latest guides
            </h2>
            <Link
              href={p("/guides/")}
              className="inline-flex items-center gap-2 py-2 text-sm font-semibold text-fairway-700 hover:text-navy-950"
            >
              Read all guides
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-10 grid gap-12 lg:grid-cols-[1.2fr_1fr] lg:gap-20">
            <Link href={p(`/guides/${leadGuide.slug}/`)} className="group block">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={leadGuide.featuredImage}
                alt={leadGuide.featuredImageAlt}
                width={1200}
                height={800}
                loading="lazy"
                decoding="async"
                className="aspect-[3/2] w-full object-cover"
              />
              <span className="mt-6 block text-sm text-slate-600">
                {leadGuide.category}, {leadGuide.readingTimeMinutes} min read
              </span>
              <h3 className="mt-2 font-serif text-2xl leading-tight tracking-[-0.015em] text-navy-950 underline decoration-transparent underline-offset-4 transition-colors group-hover:decoration-current sm:text-[1.9rem]">
                {localizeMarketCopy(leadGuide.title, market)}
              </h3>
              <p className={`${BODY} mt-3 max-w-[58ch]`}>{localizeMarketCopy(leadGuide.excerpt, market)}</p>
            </Link>

            <ul className="self-start border-b border-stone-300">
              {guides.map((guide) => (
                <li key={guide.slug} className="border-t border-stone-300">
                  <Link href={p(`/guides/${guide.slug}/`)} className="group block py-5">
                    <span className="text-sm text-slate-600">
                      {guide.category}, {guide.readingTimeMinutes} min read
                    </span>
                    <h3 className="mt-1 font-serif text-xl leading-snug text-navy-950 underline decoration-transparent underline-offset-4 transition-colors group-hover:decoration-current">
                      {localizeMarketCopy(guide.title, market)}
                    </h3>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section aria-labelledby="about-heading" className="border-t border-stone-200 bg-white">
        <div className={`${CONTAINER} grid gap-10 py-16 sm:py-24 lg:grid-cols-[1.3fr_1fr] lg:gap-20`}>
          <h2 id="about-heading" className={`${HEADING} max-w-[22ch] text-navy-950`}>
            We help golfers discover, compare and choose quality golf quarter zips and performance
            layers.
          </h2>
          <div className="space-y-5">
            <p className={BODY}>
              {SITE_CONFIG.shortName} is an independent guide to one garment. We compare{" "}
              {products.length} models using the makers&apos; published specifications and patterns
              in public buyer reviews.
            </p>
            <p className={BODY}>
              We do not claim to have worn every one, and we say so. Catalogue research was last
              updated on {SITE_CONFIG.lastCatalogVerification}.
            </p>
            <p className="flex flex-wrap gap-x-8 gap-y-3 pt-2 text-sm font-semibold">
              <Link href={p("/about/")} className="py-1 text-fairway-700 hover:text-navy-950">
                How we research
              </Link>
              <Link href={p("/products/")} className="py-1 text-fairway-700 hover:text-navy-950">
                Compare all {products.length} models
              </Link>
              <Link href={p("/brands/")} className="py-1 text-fairway-700 hover:text-navy-950">
                Browse brands
              </Link>
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
