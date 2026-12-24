import fs from "fs";
import path from "path";
import matter from "gray-matter";

export interface GuideFaq {
  question: string;
  answer: string;
}

export interface GuideFrontmatter {
  title: string;
  slug: string;
  metaTitle: string;
  metaDescription: string;
  targetKeyword: string;
  secondaryKeywords: string[];
  category:
    | "Head-to-Head Comparison"
    | "Weather & Fabric"
    | "Fit & Sizing"
    | "Buying Guide"
    | "Style & Care";
  publishedAt: string;
  updatedAt: string;
  readingTimeMinutes: number;
  featuredImage: string;
  featuredImageAlt: string;
  excerpt: string;
  keyTakeaways: string[];
  featuredProducts: string[];
  relatedGuides: string[];
  relatedCommercialPages: string[];
  faqs: GuideFaq[];
  status: "published" | "draft";
}

export interface GuideArticle extends GuideFrontmatter {
  content: string;
}

const GUIDES_DIR = path.join(process.cwd(), "content", "guides");

export function getAllGuides(): GuideArticle[] {
  if (!fs.existsSync(GUIDES_DIR)) return [];
  const files = fs
    .readdirSync(GUIDES_DIR)
    .filter((file) => file.endsWith(".mdx") || file.endsWith(".md"));

  const articles = files
    .map((filename) => {
      const raw = fs.readFileSync(path.join(GUIDES_DIR, filename), "utf8");
      const { data, content } = matter(raw);
      const fm = data as GuideFrontmatter;
      return {
        ...fm,
        slug: fm.slug || filename.replace(/\.mdx?$/, ""),
        secondaryKeywords: fm.secondaryKeywords || [],
        keyTakeaways: fm.keyTakeaways || [],
        featuredProducts: fm.featuredProducts || [],
        relatedGuides: fm.relatedGuides || [],
        relatedCommercialPages: fm.relatedCommercialPages || [],
        faqs: fm.faqs || [],
        status: fm.status || "published",
        content: content.trim(),
      };
    })
    .filter((article) => article.status === "published")
    .sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1));

  return articles;
}

export function getGuideBySlug(slug: string): GuideArticle | undefined {
  return getAllGuides().find((guide) => guide.slug === slug);
}

export function getGuidesBySlugs(slugs: string[]): GuideArticle[] {
  const all = getAllGuides();
  return slugs
    .map((slug) => all.find((g) => g.slug === slug))
    .filter((g): g is GuideArticle => Boolean(g));
}
