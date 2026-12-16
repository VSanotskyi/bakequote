# SEO

## Current state

The calculator exports six static routes: English `/`, Ukrainian `/uk/`, Spanish `/es/`, French `/fr/`, German `/de/`, and Brazilian Portuguese `/pt-br/`. Each route sets its own HTML language, title, description, and social sharing text. All routes still have `noindex, nofollow`, including the current hosted build. The preview omits canonical URLs, `hreflang`, and `og:url`. The indexable public launch, production canonical URLs, `robots.txt`, and `sitemap.xml` are pending.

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

To validate the static asset deployment locally without uploading it, run `pnpm build` followed by `npx wrangler deploy --dry-run`. A Cloudflare deployment using the current build still contains `noindex, nofollow`. Confirm the production domain and finish the launch checklist before enabling indexing.

## Launch page

- Launch one calculator per supported language, with English **Decorated Cookie Pricing Calculator** at `/`. Keep one clear H1, a localized title and description, and helpful text visible in the exported HTML. Do not add extra landing pages for keyword variations.
- Publish the real anonymized example after validation. Show the inputs, quantities baked and quoted, and price breakdown according to [Product](product.md#pricing-rules). Label the [illustrative demo](product.md#illustrative-example) as a demo wherever it appears.
- On the confirmed production domain, serve a self-referencing canonical for each indexable translation and use matching URLs in the sitemap and navigation. Before enabling indexing, add reciprocal `hreflang` (including self-references) with English as `x-default`. [Google canonical guidance](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls)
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
- [ ] Validate the calculator and quote with bakers using a real anonymized order cleared for use as the launch example. This step can run alongside implementation and is required before launch.

## Launch checklist

- [ ] Complete the [launch prerequisites](#launch-prerequisites), then serve the export on the confirmed domain using the planned host.
- [ ] Validate the public `/` on mobile and confirm HTTP 200, the completed calculator, a distinct title and description, and the visible anonymized example.
- [ ] Check the production HTML for the self-referencing canonical. Confirm the response headers and HTML allow indexing on production and that the preview HTML still contains `noindex`.
- [ ] Verify that `/robots.txt` allows crawling of the calculator and references the absolute sitemap URL. Verify that `/sitemap.xml` serves the canonical production URL and includes only public canonical pages. Check each language’s canonical and reciprocal alternates. [Google sitemap guidance](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)
- [ ] Verify ownership of the actual domain in Search Console and submit the production sitemap. Inspect the canonical URL in URL Inspection, test the live page, and request indexing when ready. Check URL Inspection and Page Indexing after launch for indexing status and issues. [URL Inspection](https://support.google.com/webmasters/answer/9012289/)
- [ ] In the Search Console Performance report, filter by the canonical page and review impressions, clicks, and search queries when data is available. Log observations to guide the [post-launch review](roadmap.md#improve-based-on-observed-use). [Search Console Performance](https://support.google.com/webmasters/answer/10268906)
