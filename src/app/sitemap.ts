import type { MetadataRoute } from "next";
import { SITE_CONFIG } from "@/config/site";
import { COMMERCIAL_PAGE_LIST } from "@/data/commercial-pages";
import { BRANDS } from "@/data/brands";
import { getPublishedProducts } from "@/lib/catalog";
import { getAllGuides } from "@/lib/guides";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = SITE_CONFIG.url.replace(/\/$/, "");
  const defaultDate = new Date(SITE_CONFIG.lastCatalogVerification);

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/`,
      lastModified: defaultDate,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${baseUrl}/products/`,
      lastModified: defaultDate,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/brands/`,
      lastModified: defaultDate,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${baseUrl}/guides/`,
      lastModified: defaultDate,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${baseUrl}/about/`,
      lastModified: defaultDate,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${baseUrl}/contact/`,
      lastModified: defaultDate,
      changeFrequency: "monthly",
      priority: 0.4,
    },
    {
      url: `${baseUrl}/affiliate-disclosure/`,
      lastModified: defaultDate,
      changeFrequency: "monthly",
      priority: 0.4,
    },
    {
      url: `${baseUrl}/privacy-policy/`,
      lastModified: defaultDate,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${baseUrl}/terms-of-use/`,
      lastModified: defaultDate,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];

  const commercialRoutes: MetadataRoute.Sitemap = COMMERCIAL_PAGE_LIST.map(
    (page) => ({
      url: `${baseUrl}/${page.slug}/`,
      lastModified: new Date(page.updatedAt),
      changeFrequency: "weekly",
      priority: 0.95,
    })
  );

  const brandRoutes: MetadataRoute.Sitemap = BRANDS.map((brand) => ({
    url: `${baseUrl}/brands/${brand.slug}/`,
    lastModified: defaultDate,
    changeFrequency: "weekly",
    priority: 0.85,
  }));

  const products = await getPublishedProducts();
  const productRoutes: MetadataRoute.Sitemap = products.map((product) => ({
    url: `${baseUrl}/products/${product.slug}/`,
    lastModified: new Date(product.lastVerifiedDate),
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const guideRoutes: MetadataRoute.Sitemap = getAllGuides().map((guide) => ({
    url: `${baseUrl}/guides/${guide.slug}/`,
    lastModified: new Date(guide.updatedAt),
    changeFrequency: "monthly",
    priority: 0.85,
  }));

  return [
    ...staticRoutes,
    ...commercialRoutes,
    ...brandRoutes,
    ...productRoutes,
    ...guideRoutes,
  ];
}
