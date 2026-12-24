import type { MetadataRoute } from "next";
import { SITE_CONFIG } from "@/config/site";
import { COMMERCIAL_PAGE_LIST } from "@/data/commercial-pages";
import { BRANDS } from "@/data/brands";
import { getPublishedProducts } from "@/lib/catalog";
import { getAllGuides } from "@/lib/guides";

function withUsPrefix(path: string): string {
  const base = path.startsWith("/") ? path : `/${path}`;
  return base === "/" ? "/us/" : `/us${base}`;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = SITE_CONFIG.url.replace(/\/$/, "");
  const defaultDate = new Date(SITE_CONFIG.lastCatalogVerification);

  const staticPaths = [
    "/",
    "/products/",
    "/brands/",
    "/guides/",
    "/about/",
    "/contact/",
    "/affiliate-disclosure/",
    "/privacy-policy/",
    "/privacy/",
    "/terms-of-use/",
    "/terms/",
  ];

  const staticRoutes: MetadataRoute.Sitemap = staticPaths.flatMap((path) => {
    const priority =
      path === "/" ? 1.0 : path === "/products/" ? 0.9 : path.includes("policy") || path.includes("terms") ? 0.3 : 0.5;
    const entry = {
      url: `${baseUrl}${path}`,
      lastModified: defaultDate,
      changeFrequency: path === "/" || path === "/products/" ? ("weekly" as const) : ("monthly" as const),
      priority,
    };
  const usEntry = {
      url: `${baseUrl}${withUsPrefix(path)}`,
      lastModified: defaultDate,
      changeFrequency: entry.changeFrequency,
      priority: path === "/" ? 0.95 : priority,
    };
    return [entry, usEntry];
  });

  const commercialRoutes: MetadataRoute.Sitemap = COMMERCIAL_PAGE_LIST.flatMap((page) => [
    {
      url: `${baseUrl}/${page.slug}/`,
      lastModified: new Date(page.updatedAt),
      changeFrequency: "weekly" as const,
      priority: 0.95,
    },
    {
      url: `${baseUrl}/us/${page.slug}/`,
      lastModified: new Date(page.updatedAt),
      changeFrequency: "weekly" as const,
      priority: 0.9,
    },
  ]);

  const brandRoutes: MetadataRoute.Sitemap = BRANDS.flatMap((brand) => [
    {
      url: `${baseUrl}/brands/${brand.slug}/`,
      lastModified: defaultDate,
      changeFrequency: "weekly" as const,
      priority: 0.85,
    },
    {
      url: `${baseUrl}/us/brands/${brand.slug}/`,
      lastModified: defaultDate,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    },
  ]);

  const products = await getPublishedProducts("UK");
  const productRoutes: MetadataRoute.Sitemap = products.flatMap((product) => [
    {
      url: `${baseUrl}/products/${product.slug}/`,
      lastModified: new Date(product.lastVerifiedDate),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/us/products/${product.slug}/`,
      lastModified: new Date(product.lastVerifiedDate),
      changeFrequency: "weekly" as const,
      priority: 0.75,
    },
  ]);

  const guideRoutes: MetadataRoute.Sitemap = getAllGuides().flatMap((guide) => [
    {
      url: `${baseUrl}/guides/${guide.slug}/`,
      lastModified: new Date(guide.updatedAt),
      changeFrequency: "monthly" as const,
      priority: 0.85,
    },
    {
      url: `${baseUrl}/us/guides/${guide.slug}/`,
      lastModified: new Date(guide.updatedAt),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    },
  ]);

  return [...staticRoutes, ...commercialRoutes, ...brandRoutes, ...productRoutes, ...guideRoutes];
}