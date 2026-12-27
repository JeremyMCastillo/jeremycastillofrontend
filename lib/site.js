// Site-wide values for SEO tags, the sitemap and the RSS feed.

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://jeremycastillo.net"
).replace(/\/+$/, "");

// Public profiles, used as `sameAs` in the Person structured data.
export const SOCIAL_PROFILES = [
  "https://www.linkedin.com/in/jeremy-castillo/",
  "https://github.com/JeremyMCastillo",
  "https://www.instagram.com/jeremycastillo.io/",
];

/**
 * Absolute URL on the live site for a path like "/blog/my-post".
 * Paths have no trailing slash, matching how Cloudflare Pages serves the
 * static export (/blog/my-post, not /blog/my-post/ or /blog/my-post.html).
 */
export function absoluteUrl(path = "/") {
  if (/^https?:\/\//.test(path)) return path;
  const clean = `/${path}`.replace(/\/{2,}/g, "/").replace(/(.)\/$/, "$1");
  return clean === "/" ? `${SITE_URL}/` : `${SITE_URL}${clean}`;
}

/** Trim text to a meta-description length without cutting a word in half. */
export function toDescription(text, max = 160) {
  if (!text) return "";
  const plain = String(text)
    .replace(/<[^>]*>/g, " ")
    .replace(/[#*_`>\[\]]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (plain.length <= max) return plain;
  const cut = plain.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ")) || cut}…`;
}
