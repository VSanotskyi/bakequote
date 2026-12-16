# SEO

## Current state

The static calculator at `/` exports a title, description, social sharing text, and `noindex, nofollow`. Playwright checks the metadata and worked example with JavaScript disabled. The preview has no canonical or `og:url`. Public deployment, production canonical, `robots.txt`, and `sitemap.xml` are pending.

## Hosting and budget

The planned host is Cloudflare Workers Static Assets serving the Next.js export from `out/` without a Worker script or other server code. Hosting and SEO tools have a $0 budget. Domain costs are separate. [Cloudflare Workers Static Assets](https://developers.cloudflare.com/workers/static-assets/)

## Launch page

- Launch one English page, **Decorated Cookie Pricing Calculator**, at `/`. Give it one clear H1, a unique title and description, and explanatory copy visible in the exported HTML.
- Publish the real anonymized example after validation. Show the inputs, quantities baked and quoted, and price breakdown according to [Product](product.md#pricing-rules). Label the [illustrative demo](product.md#illustrative-example) as a demo wherever it appears.
- Serve a self-referencing absolute canonical URL on the confirmed production domain. Keep it consistent with the URL in `sitemap.xml` and the URLs used for navigation. [Google canonical guidance](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls)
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
- [ ] Verify that `/robots.txt` allows crawling of the calculator and references the absolute sitemap URL. Verify that `/sitemap.xml` serves the canonical production URL and includes only public canonical pages. [Google sitemap guidance](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)
- [ ] Verify ownership of the actual domain in Search Console and submit the production sitemap. Inspect the canonical URL in URL Inspection, test the live page, and request indexing when ready. Check URL Inspection and Page Indexing after launch for indexing status and issues. [URL Inspection](https://support.google.com/webmasters/answer/9012289/)
- [ ] In the Search Console Performance report, filter by the canonical page and review impressions, clicks, and search queries when data is available. Log observations to guide the [post-launch review](roadmap.md#improve-based-on-observed-use). [Search Console Performance](https://support.google.com/webmasters/answer/10268906)
