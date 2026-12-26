import { getStrapiURL } from "./api";

/**
 * URL for a Strapi media object.
 *
 * When NEXT_PUBLIC_BUNDLE_MEDIA is "true" (the Cloudflare Pages build), local
 * uploads stay as site-relative "/uploads/..." paths and
 * scripts/bundle-strapi-media.mjs copies the files into the export, so the
 * live site doesn't depend on the CMS being up.
 *
 * @param {object} media Strapi media object with a `url`
 * @param {{ absolute?: boolean }} options absolute: prefix with
 *   NEXT_PUBLIC_SITE_URL (for og:image and other tags crawlers read)
 */
export function getStrapiMedia(media, { absolute = false } = {}) {
  const { url } = media || {};
  if (!url) {
    return "";
  }
  if (!url.startsWith("/")) {
    return url;
  }
  if (process.env.NEXT_PUBLIC_BUNDLE_MEDIA === "true") {
    return absolute ? `${process.env.NEXT_PUBLIC_SITE_URL || ""}${url}` : url;
  }
  return getStrapiURL(url);
}
