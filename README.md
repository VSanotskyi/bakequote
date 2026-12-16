![OvenBramble oven-house mark](src/app/icon.svg)

# OvenBramble

**Pricing tools for home bakers**

OvenBramble helps you price a custom order of decorated cookies. Enter your batch yield, ingredient costs, labor, packaging, and target margin. You'll get a price per cookie, a price per dozen, and a quote you can copy into a message to your customer.

The calculator runs in your browser. No account is required, and order details aren't uploaded. Choose English, Ukrainian, Spanish, French, German, or Brazilian Portuguese. Prices stay in USD. The theme follows your device until you choose light or dark.

**Status:** The static preview includes the calculator, quote copying, an interactive example, and one recipe template saved in the current browser. The public beta is pending.

## Try an example

Select **Try an example** to load the illustrative numbers. A customer orders **60 decorated cookies**. Your recipe yields **24 per batch**, so you bake three full batches (72 cookies) and quote the customer for 60.

| Example inputs          | Value            |
| ----------------------- | ---------------- |
| Ingredients per batch   | $12.00           |
| Labor                   | 3 hours × $24.00 |
| Packaging for the order | $6.00            |
| Target margin           | 20%              |

The order costs **$114.00** to make. The calculator quotes **$2.38 per cookie**, **$28.56 per dozen**, or **$142.80 for the order**. These numbers illustrate the calculation, not a suggested rate. See the [pricing rules](docs/product.md#pricing-rules).

**Save recipe** remembers only the yield per batch and ingredient cost per batch. **Use saved recipe** restores only those two fields. No order or customer details are saved.

## Run locally

Use the Node.js version in [`.node-version`](.node-version) and the pnpm version in [`package.json`](package.json). No environment variables, API keys, or database setup are needed.

```sh
git clone https://github.com/VSanotskyi/ovenbramble.git
cd ovenbramble
pnpm install --frozen-lockfile
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

## Build and host

Run `pnpm build` to generate `out/`, a Next.js static export that any static host can serve. The planned production host is [Cloudflare Workers Static Assets](https://developers.cloudflare.com/workers/static-assets/), serving that directory without a Worker script. Local development does not depend on Cloudflare. See the [Workers Builds settings](docs/seo.md#workers-builds-settings) for the Git-connected deployment.

Previews use `noindex`. For the custom domain, canonical URL, sitemap, and indexing checks, see the [launch checklist](docs/seo.md#launch-checklist).

## Verify changes

Install Python 3 for the static test server, then install Playwright's Chromium once. On Linux, use `pnpm exec playwright install --with-deps chromium` if the browser's system dependencies are missing.

```sh
pnpm exec playwright install chromium
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test:all
```

Vitest checks pricing, validation, and quote formatting. Playwright exercises the calculator and its metadata in a browser against the built export. [GitHub Actions](.github/workflows/ci.yml) runs the same checks on pull requests and pushes to `main`.

## Contributing

1. For a bug, open an issue with the expected result, what happened, and inputs that reproduce it. Use sample data, not customer details.
2. For a change, create a branch from current `main` in your fork or checkout. Keep each pull request focused and add tests for changed behavior.
3. Use English [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/), such as `fix: handle an exact-cent quote` or `docs: explain batch pricing`. In the PR, say what changed and which checks passed.

OvenBramble uses Next.js, TypeScript, and Tailwind CSS with shared shadcn/ui components. The pricing and quote logic live in `src/features/cookie-pricing/`; the routes and metadata live in `src/app/`. See the [development guide](docs/development.md) for the optional pre-commit hook and repo conventions.

## Project docs

- [Product](docs/product.md): inputs, pricing rules, and the customer quote.
- [Design](docs/design.md): The Baker's Notebook UI and accessibility checks.
- [Architecture](docs/architecture.md): code boundaries and exact money arithmetic.
- [Roadmap](docs/roadmap.md): what ships next and what needs validation.
- [SEO and launch](docs/seo.md): preview rules, public launch, and Search Console.
- [Agent instructions](AGENTS.md): project rules for coding agents.

## License

The repository does not yet include an open-source license. The license will be documented here once selected.
