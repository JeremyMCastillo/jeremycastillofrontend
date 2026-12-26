# Hosting on Cloudflare Pages

jeremycastillo.net is a static Next.js export (`output: 'export'`), so it runs
on Cloudflare Pages on the free plan. Content still comes from the Strapi CMS
at `admin.jeremycastillo.net`, but only at build time: the build copies every
image it uses into `build/uploads`, so the live site keeps working when the
home server is down.

## What runs where

| Part | Where | Notes |
| --- | --- | --- |
| Site (this repo) | Cloudflare Pages project `jeremycastillo-net` | Builds from `master` on Cloudflare. Free plan: 500 builds a month, no bandwidth charge. |
| Images | Inside each Pages build (`/uploads/...`) | `scripts/bundle-strapi-media.mjs` downloads them after `next build`. |
| Strapi CMS (`jeremycastillobackend`) | Home server, unchanged | Strapi 5 needs a long-running Node server and a disk for SQLite, which Workers doesn't offer. Only needed when you edit content or build. |
| `ops.` (Jenkins), `updates.` (old Grove update server), `obs.` (OpenObserve) | Home server, unchanged | Copied into Cloudflare DNS as DNS-only records, so nothing about them changes. |

## Pages project settings

- Repository: `JeremyMCastillo/jeremycastillofrontend`, production branch `master`
- Framework preset: None
- Build command: `yarn build` (runs `postbuild`, which bundles the images)
- Output directory: `build`
- Node version: from `.nvmrc` (22)
- Environment variables: none needed; the public values are in `.env.production`

The Cloudflare GitHub app may need this repo added to its allowed list
(it was set up for `grove` only).

## Rebuild when content changes

Pages only rebuilds on a push. To rebuild when you publish in Strapi:

1. In the Pages project, Settings > Builds > Deploy hooks, add a hook for `master`.
2. In Strapi admin, Settings > Webhooks, add that URL for entry publish,
   unpublish, update and delete events (and media events if you like).

The hook URL works like a password, so keep it out of the repo.

## DNS cut-over

Do these in order. Nothing changes for visitors until step 4.

1. Check the Pages build on its `*.pages.dev` address.
2. Add `jeremycastillo.net` to Cloudflare (Free plan) and compare its scanned
   records with Namecheap's Advanced DNS list. Copy anything missing,
   especially mail (MX, SPF/TXT, DKIM, DMARC) and any email forwarding.
3. Set `admin`, `ops`, `updates` and `obs` to DNS only (grey cloud) so the home
   nginx and certbot setup keeps working as it does today. Turn DNSSEC off at
   Namecheap first if it's on.
4. At Namecheap, set the nameservers to the two Cloudflare gives you.
5. Once the zone is active, add `jeremycastillo.net` and `www.jeremycastillo.net`
   as custom domains on the Pages project. Cloudflare replaces the apex record.
6. Retire the Jenkins frontend job and the `jeremycastillo.net` server block in
   `nginx-sites`. Keep `admin`, `ops` and `updates` running: builds of Grove made
   before PR #99 still fetch updates from `updates.jeremycastillo.net`.

## Known gap

The contact form posts to `/api/contact`, which nothing handles in a static
export, on the home server or on Pages. A Pages Function could take it later.
