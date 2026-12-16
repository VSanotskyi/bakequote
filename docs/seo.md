# SEO

## Current state

The calculator exports six static routes: English `/`, Ukrainian `/uk/`, Spanish `/es/`, French `/fr/`, German `/de/`, and Brazilian Portuguese `/pt-br/`. Each route sets its own HTML language, title, description, and social sharing text. All routes still have `noindex, nofollow`, including the current hosted build. The preview omits canonical URLs, `hreflang`, and `og:url`. The preview `robots.txt` permits crawlers to read the `noindex` tag, and its sitemap contains no URLs. Production SEO metadata is available behind the build controls below.

## Hosting and budget

[Cloudflare Workers Static Assets](https://developers.cloudflare.com/workers/static-assets/) serves the Next.js export from `out/` without a Worker script. [`wrangler.json`](../wrangler.json) configures asset routing and serves the exported 404 page for unknown URLs. Hosting and SEO tools have a $0 budget; domain costs are separate.

### Workers Builds settings

For the [Git-connected Worker](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/), use these dashboard settings:

| Setting                     | Value                                                |
| --------------------------- | ---------------------------------------------------- |
| Worker name                 | `ovenbramble` (must match `name` in `wrangler.json`) |
| Repository                  | `VSanotskyi/ovenbramble`                             |
| Production branch           | `main`                                               |
| Root directory              | Repository root (leave blank or use `/`)             |
| Build command               | `pnpm build`                                         |
| Deploy command              | `npx wrangler deploy`                                |
| Preview command, if enabled | `npx wrangler preview`                               |

The build reads the Node version from [`.node-version`](../.node-version) and the exact pnpm version from [`package.json`](../package.json). No app secrets, Worker runtime, or external bindings are required.

To validate the static asset deployment locally without uploading it, run `pnpm build` followed by `npx wrangler deploy --dry-run`. A default Cloudflare deployment still contains `noindex, nofollow`. Confirm the production domain and finish the launch checklist before enabling indexing.

### Enable indexing only on the confirmed domain

In **Settings → Build → Build variables and secrets**, set `OVENBRAMBLE_SITE_URL` to the confirmed canonical HTTPS origin (no path, query, or fragment), then set `OVENBRAMBLE_INDEXING=true` when ready to launch. These are build-time variables, not Worker runtime variables. Indexing activates only if Cloudflare supplies `WORKERS_CI=1` and `WORKERS_CI_BRANCH=main`. Do not override those Cloudflare-provided values. Missing or invalid settings keep pages on `noindex, nofollow`; `workers.dev` and `pages.dev` cannot be configured as canonical origins.

In the indexable build, each language uses its own canonical URL and includes the same reciprocal alternates with English as `x-default`. The sitemap lists the six canonical pages and the production robots file advertises it. Omit synthetic last-modified dates. Preview builds never emit production canonicals or alternate URL hints, nor advertise a sitemap.

After verifying the custom domain, disable the public production `workers.dev` route or redirect it to the canonical host so it does not serve duplicate pages. Check that any branch previews you keep still return `noindex`.

## Launch page

- Launch one calculator per supported language, with English **Decorated Cookie Pricing Calculator** at `/`. Keep one clear H1, a localized title and description, and helpful text visible in the exported HTML. Do not add extra landing pages for keyword variations.
- Launch the beta with the [illustrative demo](product.md#illustrative-example) clearly labeled. Show the inputs, quantities baked and quoted, and price breakdown. Publish an anonymized real example only after validating it with a baker and getting permission.
- On the confirmed production domain, serve a self-referencing canonical for each indexable translation and use matching URLs in the sitemap and navigation. Check reciprocal `hreflang` links (including self-references) with English as `x-default`. [Google guidance on localized versions](https://developers.google.com/search/docs/specialty/international/localized-versions) [Google canonical guidance](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls)
- Keep `noindex` on previews by default and exclude preview URLs from the production sitemap. For publicly reachable previews, leave them crawlable so crawlers can see `noindex`. [Google noindex guidance](https://developers.google.com/search/docs/crawling-indexing/block-indexing)
- Add a page only when it serves a distinct search need and can provide substantial content of its own. Use Search Console and baker feedback to evaluate candidates within the $0 budget.

## Search intent

Keep **decorated cookie pricing calculator** as the primary query for `/`.
Use the same page to answer **how to price decorated cookies** and **what to
charge per dozen**. These are steps in the same task, not separate launch pages.
Keep the tool first and the worked example beneath it. Explain the jump to a new
batch and show how the order total and price per dozen come from the same unit
price. Do not publish a market price or imply that the illustrative example is a
real order.

For this pass, [Whisk Manager](https://whiskmanager.com/decorated-cookie-pricing-calculator)
and [BakerInbox](https://bakerinbox.com/tools/cookie-pricing-calculator) confirmed
that live calculators can satisfy this intent. That comparison does not
establish search volume, ranking, or demand. After launch, use Search Console
impressions and queries to decide whether a separate page would serve a
distinct need.

## Launch prerequisites

- [ ] Confirm the production HTTPS domain. Generate the production canonical and sitemap only after confirmation.
- [ ] Test the interactive example and quote flow. Validation on anonymized real orders is a beta follow-up, not a prerequisite.

## Launch checklist

- [ ] Complete the [launch prerequisites](#launch-prerequisites), then serve the export on the confirmed domain using the planned host.
- [ ] Validate the public `/` on mobile and confirm HTTP 200, the completed calculator, a distinct title and description, and the visible, clearly labeled example. Paste a quote once and confirm the language switcher still points at each canonical route.
- [ ] Check the production HTML for the self-referencing canonical. Confirm the response headers and HTML allow indexing on production and that the preview HTML still contains `noindex`.
- [ ] Verify that `/robots.txt` allows crawling of the calculator and references the absolute sitemap URL. Verify that `/sitemap.xml` serves the canonical production URL and includes only public canonical pages. Check each language’s canonical and reciprocal alternates. [Google sitemap guidance](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)
- [ ] Verify ownership of the actual domain in Search Console and submit the production sitemap. Inspect the canonical URL in URL Inspection, test the live page, and request indexing when ready. Check URL Inspection and Page Indexing after launch for indexing status and issues. [URL Inspection](https://support.google.com/webmasters/answer/9012289/)
- [ ] In the Search Console Performance report, filter by the canonical page and review impressions, clicks, and search queries when data is available. Log observations to guide the [post-launch review](roadmap.md#improve-based-on-observed-use). [Search Console Performance](https://support.google.com/webmasters/answer/10268906)
