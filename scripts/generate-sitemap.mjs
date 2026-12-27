#!/usr/bin/env node
// Writes build/sitemap.xml and build/rss.xml from the published posts and
// projects in Strapi, so every new post is listed for search engines and
// feed readers on the next build.
//
// Runs after `next build` (see "postbuild" in package.json).
//
// Env:
//   NEXT_PUBLIC_STRAPI_API_URL    Strapi base URL (set in .env.production)
//   NEXT_PUBLIC_SITE_URL          public site URL (set in .env.production)
//   BUILD_DIR                     export folder (default: build)

import { promises as fs } from "node:fs";
import path from "node:path";

// Next only loads .env files into its own process, so read the same values
// from .env.production / .env when they aren't already set.
async function loadEnvFile(file) {
  try {
    const text = await fs.readFile(file, "utf8");
    for (const line of text.split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (m && process.env[m[1]] === undefined) {
        process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
      }
    }
  } catch {
    // file is optional
  }
}

// Pages that aren't driven by Strapi entries. /contact and /success are left
// out on purpose (noindex).
const STATIC_PAGES = ["/", "/blog", "/projects", "/links"];
const FEED_SIZE = 20;

const xml = (value) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

const newest = (...dates) =>
  dates
    .filter(Boolean)
    .map((d) => new Date(d))
    .filter((d) => !Number.isNaN(d.getTime()))
    .sort((a, b) => b - a)[0];

async function fetchAll(strapi, collection) {
  const entries = [];
  for (let page = 1; ; page++) {
    const query = [
      "populate[0]=hero",
      "populate[1]=seo",
      "fields[0]=slug",
      "fields[1]=description",
      "fields[2]=publishedAt",
      "fields[3]=updatedAt",
      "sort=publishedAt:desc",
      `pagination[page]=${page}`,
      "pagination[pageSize]=100",
    ].join("&");
    const res = await fetch(`${strapi}/api/${collection}?${query}`);
    if (!res.ok) throw new Error(`GET /api/${collection}: HTTP ${res.status}`);
    const body = await res.json();
    entries.push(...(body.data || []));
    if (page >= (body.meta?.pagination?.pageCount || 1)) break;
  }
  return entries.filter((e) => e.slug);
}

async function main() {
  await loadEnvFile(".env.production");
  await loadEnvFile(".env");

  const buildDir = path.resolve(process.env.BUILD_DIR || "build");
  const strapi = (process.env.NEXT_PUBLIC_STRAPI_API_URL || "").replace(/\/+$/, "");
  const site = (process.env.NEXT_PUBLIC_SITE_URL || "https://jeremycastillo.net").replace(/\/+$/, "");
  if (!strapi) throw new Error("NEXT_PUBLIC_STRAPI_API_URL is not set");
  await fs.access(buildDir);

  const [posts, projects] = await Promise.all([
    fetchAll(strapi, "posts"),
    fetchAll(strapi, "articles"),
  ]);

  const url = (p) => (p === "/" ? `${site}/` : `${site}${p}`);
  const lastmod = (e) => newest(e.updatedAt, e.publishedAt);
  const newestOf = (list) => newest(...list.map(lastmod));

  const entries = [
    { loc: url("/"), lastmod: newestOf([...posts, ...projects]) },
    { loc: url("/blog"), lastmod: newestOf(posts) },
    { loc: url("/projects"), lastmod: newestOf(projects) },
    ...STATIC_PAGES.filter((p) => !["/", "/blog", "/projects"].includes(p)).map(
      (p) => ({ loc: url(p) }),
    ),
    ...posts.map((e) => ({ loc: url(`/blog/${e.slug}`), lastmod: lastmod(e) })),
    ...projects.map((e) => ({ loc: url(`/projects/${e.slug}`), lastmod: lastmod(e) })),
  ];

  const sitemap = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries.map(
      (e) =>
        `  <url><loc>${xml(e.loc)}</loc>${
          e.lastmod ? `<lastmod>${e.lastmod.toISOString()}</lastmod>` : ""
        }</url>`,
    ),
    "</urlset>",
    "",
  ].join("\n");

  const feedItems = posts.slice(0, FEED_SIZE).map((e) => {
    const link = url(`/blog/${e.slug}`);
    const title = e.hero?.title || e.seo?.metaTitle || e.slug;
    const description = e.seo?.metaDescription || e.description || "";
    const date = newest(e.publishedAt);
    return [
      "    <item>",
      `      <title>${xml(title)}</title>`,
      `      <link>${xml(link)}</link>`,
      `      <guid isPermaLink="true">${xml(link)}</guid>`,
      date ? `      <pubDate>${date.toUTCString()}</pubDate>` : "",
      description ? `      <description>${xml(description)}</description>` : "",
      "    </item>",
    ]
      .filter(Boolean)
      .join("\n");
  });

  const feedUpdated = newestOf(posts) || new Date();
  const rss = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    "  <channel>",
    "    <title>Jeremy Castillo</title>",
    `    <link>${xml(url("/blog"))}</link>`,
    "    <description>Posts from jeremycastillo.net</description>",
    "    <language>en-us</language>",
    `    <lastBuildDate>${feedUpdated.toUTCString()}</lastBuildDate>`,
    `    <atom:link href="${xml(url("/rss.xml"))}" rel="self" type="application/rss+xml" />`,
    ...feedItems,
    "  </channel>",
    "</rss>",
    "",
  ].join("\n");

  await fs.writeFile(path.join(buildDir, "sitemap.xml"), sitemap);
  await fs.writeFile(path.join(buildDir, "rss.xml"), rss);
  console.log(
    `generate-sitemap: ${entries.length} URL(s) in sitemap.xml, ${feedItems.length} post(s) in rss.xml`,
  );
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
