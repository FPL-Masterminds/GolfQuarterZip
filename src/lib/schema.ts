import { SITE_CONFIG } from "@/config/site";
import type { ProductRecord } from "@/data/products";

export interface BreadcrumbItem {
  name: string;
  href: string;
}

export function buildOrganizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_CONFIG.name,
    url: SITE_CONFIG.url,
    description: SITE_CONFIG.description,
    logo: `${SITE_CONFIG.url}/images/social/og-default.jpg`,
    sameAs: [
      SITE_CONFIG.social.pinterest,
      SITE_CONFIG.social.instagram,
      SITE_CONFIG.social.x,
    ],
  };
}

export function buildWebsiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_CONFIG.name,
    url: SITE_CONFIG.url,
    description: SITE_CONFIG.description,
    inLanguage: SITE_CONFIG.language,
  };
}

export function buildBreadcrumbSchema(items: BreadcrumbItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: item.href.startsWith("http")
        ? item.href
        : `${SITE_CONFIG.url}${item.href}`,
    })),
  };
}

export function buildArticleSchema(params: {
  title: string;
  description: string;
  url: string;
  image: string;
  publishedAt: string;
  updatedAt: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: params.title,
    description: params.description,
    image: params.image.startsWith("http")
      ? params.image
      : `${SITE_CONFIG.url}${params.image}`,
    datePublished: params.publishedAt,
    dateModified: params.updatedAt,
    author: {
      "@type": "Organization",
      name: `${SITE_CONFIG.name} Editorial Desk`,
      url: `${SITE_CONFIG.url}/about/`,
    },
    publisher: {
      "@type": "Organization",
      name: SITE_CONFIG.name,
      url: SITE_CONFIG.url,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_CONFIG.url}/images/social/og-default.jpg`,
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": params.url.startsWith("http")
        ? params.url
        : `${SITE_CONFIG.url}${params.url}`,
    },
  };
}

export function buildFaqSchema(faqs: { question: string; answer: string }[]) {
  if (!faqs.length) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

/**
 * Strictly factual Product JSON-LD containing verified manufacturer properties only.
 * Intentionally omits fabricated AggregateRating or Review nodes.
 */
export function buildProductSchema(product: ProductRecord) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `${product.brandName} ${product.name}`,
    description: product.shortSummary,
    sku: product.styleCode || product.id,
    brand: {
      "@type": "Brand",
      name: product.brandName,
    },
    category: `Golf Apparel > ${product.gender === "women" ? "Women's" : "Men's"} Golf Quarter-Zips`,
    material: product.fabricComposition,
    audience: {
      "@type": "PeopleAudience",
      suggestedGender: product.gender === "women" ? "female" : "male",
    },
    url: `${SITE_CONFIG.url}/products/${product.slug}/`,
    ...(product.authorizedImageUrl
      ? { image: [product.authorizedImageUrl] }
      : {}),
  };
}
