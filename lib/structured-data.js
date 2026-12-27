// JSON-LD objects for the Seo component (https://schema.org).
import { getStrapiMedia } from "./media";
import { absoluteUrl, SITE_URL, SOCIAL_PROFILES } from "./site";

export function personLd(siteName, image) {
  const imageUrl = getStrapiMedia(image, { absolute: true });
  return {
    "@type": "Person",
    "@id": `${SITE_URL}/#person`,
    name: siteName,
    url: `${SITE_URL}/`,
    ...(imageUrl ? { image: imageUrl } : {}),
    sameAs: SOCIAL_PROFILES,
  };
}

/** WebSite and Person, for the home page. */
export function homeLd({ siteName, description, image }) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: siteName,
        url: `${SITE_URL}/`,
        ...(description ? { description } : {}),
        publisher: { "@id": `${SITE_URL}/#person` },
      },
      personLd(siteName, image),
    ],
  };
}

/** A blog post (BlogPosting) or a project page (Article). */
export function articleLd({
  type = "BlogPosting",
  path,
  title,
  description,
  image,
  publishedTime,
  modifiedTime,
  authorName,
  siteName,
}) {
  const url = absoluteUrl(path);
  const imageUrl = getStrapiMedia(image, { absolute: true });
  const author = { "@type": "Person", name: authorName || siteName };
  if (!authorName || authorName === siteName) {
    author["@id"] = `${SITE_URL}/#person`;
    author.url = `${SITE_URL}/`;
  }
  return {
    "@context": "https://schema.org",
    "@type": type,
    headline: title,
    ...(description ? { description } : {}),
    ...(imageUrl ? { image: [imageUrl] } : {}),
    ...(publishedTime ? { datePublished: publishedTime } : {}),
    ...(modifiedTime || publishedTime
      ? { dateModified: modifiedTime || publishedTime }
      : {}),
    author,
    publisher: { "@type": "Person", name: siteName, url: `${SITE_URL}/` },
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    url,
  };
}

/** Breadcrumbs like Home > Blog > Post title. items: [{ name, path }] */
export function breadcrumbLd(items) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}
