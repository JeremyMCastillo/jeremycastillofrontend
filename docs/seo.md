# SEO

Every page gets its tags from `components/seo.js`. Post and project pages
fill them from Strapi, so a new post needs nothing extra.

## Where each tag comes from

| Tag | Posts and projects | Fallback |
| --- | --- | --- |
| `<title>` | `seo.metaTitle` (`seo_title` in front matter), then the hero title, plus " \| Jeremy Castillo" | Global `defaultSeo.metaTitle` |
| Meta description | `seo.metaDescription` (`seo_description`), then `description`, cut to about 160 characters | Global `defaultSeo.metaDescription`; the home page uses its subtitle |
| Share image (`og:image`, `twitter:image`) | `seo.shareImage` (`share_image`), then the hero image | Global `defaultSeo.shareImage` |
| Canonical URL and `og:url` | `https://jeremycastillo.net/blog/<slug>` or `/projects/<slug>` | |
| Structured data | `BlogPosting` (posts) or `Article` (projects), with dates and author, plus breadcrumbs | Home page: `WebSite` and `Person` |

`/contact` and `/success` are marked `noindex`.

## Files made at build time

`scripts/generate-sitemap.mjs` runs after `next build` and writes:

- `/sitemap.xml`: home, blog, projects, links, and every published post and
  project, with its last update date.
- `/rss.xml`: the 20 newest posts.

`public/robots.txt` allows everything and points to the sitemap.
`public/_headers` marks the `jeremycastillo-net.pages.dev` copy `noindex`.

## Checking a page

- Rich results: https://search.google.com/test/rich-results
- Share previews: paste a post link into a LinkedIn or Bluesky draft.
- Search Console's URL Inspection shows the canonical Google picked.
