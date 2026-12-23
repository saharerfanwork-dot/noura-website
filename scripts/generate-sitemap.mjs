import fs from "node:fs";
import path from "node:path";

/**
 * Generates public/sitemap.xml for static export & GitHub Pages compatibility.
 * Reads article slugs, categories, and updatedAt dates directly from the TypeScript
 * blog data modules so sitemap.xml can never drift out of sync.
 */
const ROOT = process.cwd();
const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  "https://saharerfanwork-dot.github.io/noura-website"
).replace(/\/+$/, "");

const ARTICLES_DIR = path.join(ROOT, "src", "data", "blog", "articles");
const TYPES_FILE = path.join(ROOT, "src", "data", "blog", "types.ts");
const OUT_FILE = path.join(ROOT, "public", "sitemap.xml");

function extractCategories() {
  const src = fs.readFileSync(TYPES_FILE, "utf8");
  const matches = [...src.matchAll(/id:\s*"([a-z-]+)",\s*nameFa:/g)];
  return matches.map((m) => m[1]);
}

function extractArticles() {
  const files = fs
    .readdirSync(ARTICLES_DIR)
    .filter((f) => f.endsWith(".ts"))
    .sort();
  const articles = [];
  for (const file of files) {
    const src = fs.readFileSync(path.join(ARTICLES_DIR, file), "utf8");
    const blocks = src.split(/(?=\bslug:\s*")/).slice(1);
    for (const block of blocks) {
      const slugMatch = block.match(/^slug:\s*"([^"]+)"/);
      const updatedMatch = block.match(/updatedAt:\s*"(\d{4}-\d{2}-\d{2})"/);
      if (slugMatch) {
        articles.push({
          slug: slugMatch[1],
          lastmod: updatedMatch ? updatedMatch[1] : new Date().toISOString().slice(0, 10),
        });
      }
    }
  }
  return articles;
}

const today = new Date().toISOString().slice(0, 10);
const categories = extractCategories();
const articles = extractArticles();

const urls = [
  { loc: `${SITE_URL}/site/`, lastmod: today, changefreq: "weekly", priority: "1.0" },
  { loc: `${SITE_URL}/site/try-now/`, lastmod: today, changefreq: "monthly", priority: "0.8" },
  ...categories.map((cat) => ({
    loc: `${SITE_URL}/site/blog/category/${cat}/`,
    lastmod: today,
    changefreq: "weekly",
    priority: "0.7",
  })),
  ...articles.map((a) => ({
    loc: `${SITE_URL}/site/blog/${a.slug}/`,
    lastmod: a.lastmod,
    changefreq: "monthly",
    priority: "0.8",
  })),
];

const xml = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...urls.map(
    (u) =>
      `  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${u.lastmod}</lastmod>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`
  ),
  "</urlset>",
  "",
].join("\n");

fs.writeFileSync(OUT_FILE, xml, "utf8");
console.log(
  `Generated sitemap.xml with ${urls.length} URLs (${categories.length} categories, ${articles.length} articles).`
);
