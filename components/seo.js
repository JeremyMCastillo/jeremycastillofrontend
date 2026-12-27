import Head from "next/head";
import { useContext } from "react";
import { GlobalContext } from "../pages/_app";
import { getStrapiMedia } from "../lib/media";
import { absoluteUrl, toDescription } from "../lib/site";

/**
 * Page title, description, canonical URL, Open Graph, Twitter card and
 * JSON-LD structured data.
 *
 * seo:
 *   metaTitle        page title, without the site name (it's added here)
 *   metaDescription  meta description; trimmed to ~160 characters
 *   shareImage       Strapi media object for og:image; falls back to the
 *                    Global default share image
 *   path             site path for the canonical URL, e.g. "/blog/my-post"
 *   type             "website" (default) or "article"
 *   publishedTime    ISO date, for articles
 *   modifiedTime     ISO date, for articles
 *   noindex          true to keep the page out of search results
 *   structuredData   a JSON-LD object or array of objects
 */
const Seo = ({ seo = {} }) => {
  const globalContext = useContext(GlobalContext);
  const defaultSeo = globalContext?.defaultSeo || {};
  const siteName = globalContext?.siteName || "Jeremy Castillo";

  const title = seo.metaTitle || defaultSeo.metaTitle || siteName;
  const fullTitle = title === siteName ? siteName : `${title} | ${siteName}`;
  const description = toDescription(
    seo.metaDescription || defaultSeo.metaDescription,
  );
  const imageMedia = seo.shareImage?.url
    ? seo.shareImage
    : defaultSeo.shareImage?.url
      ? defaultSeo.shareImage
      : null;
  const image = getStrapiMedia(imageMedia, { absolute: true });
  const canonical = seo.path ? absoluteUrl(seo.path) : null;
  const type = seo.type || (seo.article || seo.post ? "article" : "website");
  const structuredData = [].concat(seo.structuredData || []);

  return (
    <Head>
      <title>{fullTitle}</title>
      <meta property="og:title" content={title} key="og:title" />
      <meta name="twitter:title" content={title} key="twitter:title" />
      <meta property="og:site_name" content={siteName} key="og:site_name" />
      <meta property="og:type" content={type} key="og:type" />
      <meta property="og:locale" content="en_US" key="og:locale" />
      {description && (
        <>
          <meta name="description" content={description} key="description" />
          <meta
            property="og:description"
            content={description}
            key="og:description"
          />
          <meta
            name="twitter:description"
            content={description}
            key="twitter:description"
          />
        </>
      )}
      {canonical && (
        <>
          <link rel="canonical" href={canonical} key="canonical" />
          <meta property="og:url" content={canonical} key="og:url" />
        </>
      )}
      {image && (
        <>
          <meta property="og:image" content={image} key="og:image" />
          {imageMedia.width && imageMedia.height && (
            <>
              <meta
                property="og:image:width"
                content={String(imageMedia.width)}
                key="og:image:width"
              />
              <meta
                property="og:image:height"
                content={String(imageMedia.height)}
                key="og:image:height"
              />
            </>
          )}
          {imageMedia.alternativeText && (
            <>
              <meta
                property="og:image:alt"
                content={imageMedia.alternativeText}
                key="og:image:alt"
              />
              <meta
                name="twitter:image:alt"
                content={imageMedia.alternativeText}
                key="twitter:image:alt"
              />
            </>
          )}
          <meta name="twitter:image" content={image} key="twitter:image" />
        </>
      )}
      <meta
        name="twitter:card"
        content={image ? "summary_large_image" : "summary"}
        key="twitter:card"
      />
      {type === "article" && seo.publishedTime && (
        <meta
          property="article:published_time"
          content={seo.publishedTime}
          key="article:published_time"
        />
      )}
      {type === "article" && seo.modifiedTime && (
        <meta
          property="article:modified_time"
          content={seo.modifiedTime}
          key="article:modified_time"
        />
      )}
      {seo.noindex && <meta name="robots" content="noindex" key="robots" />}
      <link
        rel="alternate"
        type="application/rss+xml"
        title={`${siteName} blog`}
        href="/rss.xml"
        key="rss"
      />
      {structuredData.map((data, i) => (
        <script
          key={`ld-json-${i}`}
          type="application/ld+json"
          // Escape "<" so a value can't close the script tag.
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(data).replace(/</g, "\\u003c"),
          }}
        />
      ))}
    </Head>
  );
};

export default Seo;
