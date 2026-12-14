import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { marked } from "marked";

const ARTICLES_DIR = path.join(process.cwd(), "content", "articles");

// Optional graph-enrichment fields. Present only on articles that have been
// through the SEO upgrade pass; absent on "migrated-as-is" posts, which keep
// working exactly as before (every field below is optional).
export type ArticleAbout = { name: string; sameAs?: string; type?: string };
export type ArticleMention = {
  name?: string;
  sameAs?: string;
  id?: string;
  type?: string;
  url?: string;
};
export type ArticleCitation = {
  name: string;
  url: string;
  publisher?: string;
  publisherType?: string;
  description?: string;
};
export type ArticleFaq = { q: string; a: string };

export type ArticleMeta = {
  slug: string;
  title: string;
  seoTitle?: string;
  datePublished: string;
  dateModified: string;
  excerpt: string;
  featuredImage: string;
  imageWidth?: number;
  imageHeight?: number;
  imageAlt?: string;
  alternativeHeadline?: string;
  articleSection?: string;
  keywords?: string[];
  about?: ArticleAbout[];
  mentions?: ArticleMention[];
  citations?: ArticleCitation[];
  faq?: ArticleFaq[];
};

function nonEmptyArray<T>(v: unknown): T[] | undefined {
  return Array.isArray(v) && v.length > 0 ? (v as T[]) : undefined;
}

function readLocalImageDimensions(
  publicPath: string
): { width: number; height: number } | null {
  if (!publicPath || publicPath.startsWith("http")) return null;
  const abs = path.join(process.cwd(), "public", publicPath.replace(/^\/+/, ""));
  if (!fs.existsSync(abs)) return null;
  try {
    const buf = fs.readFileSync(abs);
    if (
      buf.length >= 24 &&
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47
    ) {
      return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
    }
    if (
      buf.length >= 30 &&
      buf.toString("ascii", 0, 4) === "RIFF" &&
      buf.toString("ascii", 8, 12) === "WEBP"
    ) {
      const chunk = buf.toString("ascii", 12, 16);
      if (chunk === "VP8 ") {
        return {
          width: buf.readUInt16LE(26) & 0x3fff,
          height: buf.readUInt16LE(28) & 0x3fff,
        };
      }
      if (chunk === "VP8L") {
        const b = buf.readUInt32LE(21);
        return { width: (b & 0x3fff) + 1, height: ((b >> 14) & 0x3fff) + 1 };
      }
      if (chunk === "VP8X") {
        return {
          width: 1 + buf.readUIntLE(24, 3),
          height: 1 + buf.readUIntLE(27, 3),
        };
      }
    }
    if (buf.length >= 4 && buf[0] === 0xff && buf[1] === 0xd8) {
      let offset = 2;
      while (offset + 8 < buf.length) {
        if (buf[offset] !== 0xff) {
          offset++;
          continue;
        }
        const marker = buf[offset + 1];
        if (
          marker >= 0xc0 &&
          marker <= 0xcf &&
          marker !== 0xc4 &&
          marker !== 0xc8 &&
          marker !== 0xcc
        ) {
          return {
            height: buf.readUInt16BE(offset + 5),
            width: buf.readUInt16BE(offset + 7),
          };
        }
        offset += 2 + buf.readUInt16BE(offset + 2);
      }
    }
  } catch {
    return null;
  }
  return null;
}

function metaFrom(slug: string, data: Record<string, unknown>): ArticleMeta {
  const featuredImage = String(data.featuredImage ?? "");
  const dims = readLocalImageDimensions(featuredImage);
  const meta: ArticleMeta = {
    slug,
    title: String(data.title ?? ""),
    datePublished: String(data.datePublished ?? ""),
    dateModified: String(data.dateModified ?? ""),
    excerpt: String(data.excerpt ?? ""),
    featuredImage,
    ...(dims ? { imageWidth: dims.width, imageHeight: dims.height } : {}),
  };
  if (data.seoTitle) meta.seoTitle = String(data.seoTitle);
  if (data.imageAlt) meta.imageAlt = String(data.imageAlt);
  if (data.alternativeHeadline)
    meta.alternativeHeadline = String(data.alternativeHeadline);
  if (data.articleSection) meta.articleSection = String(data.articleSection);
  const keywords = nonEmptyArray<unknown>(data.keywords);
  if (keywords) meta.keywords = keywords.map(String);
  meta.about = nonEmptyArray<ArticleAbout>(data.about);
  meta.mentions = nonEmptyArray<ArticleMention>(data.mentions);
  meta.citations = nonEmptyArray<ArticleCitation>(data.citations);
  meta.faq = nonEmptyArray<ArticleFaq>(data.faq);
  return meta;
}

export function getArticleSlugs(): string[] {
  return fs
    .readdirSync(ARTICLES_DIR)
    .filter((f) => f.endsWith(".md"))
    .map((f) => f.replace(/\.md$/, ""));
}

export function getAllArticles(): ArticleMeta[] {
  return getArticleSlugs()
    .map((slug) => {
      const raw = fs.readFileSync(path.join(ARTICLES_DIR, `${slug}.md`), "utf8");
      return metaFrom(slug, matter(raw).data);
    })
    .sort((a, b) => b.datePublished.localeCompare(a.datePublished));
}

function imageFilename(url: string): string {
  return (url.split("?")[0].split("/").pop() || "").toLowerCase();
}

// Some posts repeat their featured image as the first thing in the body.
// Since the article page already shows it as a banner, drop the duplicate.
function dropLeadingFeaturedImage(content: string, featured: string): string {
  const trimmed = content.replace(/^\s+/, "");
  const m = /^!\[[^\]]*\]\(\s*([^)\s]+)[^)]*\)\s*/.exec(trimmed);
  if (!m) return content;
  if (imageFilename(m[1]) === imageFilename(featured)) {
    return trimmed.slice(m[0].length);
  }
  return content;
}

export function getArticleMarkdown(
  slug: string
): { meta: ArticleMeta; markdown: string } | null {
  const file = path.join(ARTICLES_DIR, `${slug}.md`);
  if (!fs.existsSync(file)) return null;
  const { data, content } = matter(fs.readFileSync(file, "utf8"));
  const meta = metaFrom(slug, data);
  const markdown = dropLeadingFeaturedImage(content, meta.featuredImage).trim();
  return { meta, markdown };
}

export function getArticle(
  slug: string
): { meta: ArticleMeta; html: string } | null {
  const parsed = getArticleMarkdown(slug);
  if (!parsed) return null;
  const html = marked.parse(parsed.markdown, { async: false }) as string;
  return { meta: parsed.meta, html };
}

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export function formatDate(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  if (!m) return "";
  const [, y, mo, d] = m;
  return `${MONTHS[parseInt(mo, 10) - 1]} ${parseInt(d, 10)}, ${y}`;
}
