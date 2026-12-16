# OvenBramble

OvenBramble is a project for home bakers who price custom orders. The first planned calculator will help them price decorated cookies and copy a quote into a message to a customer.

Today the repository contains a static landing page and browser smoke tests. The calculator, quote copying, recipe template, and public deployment are pending.

## Run locally

Use the exact Node.js version in [`.node-version`](.node-version) and pnpm version in [`package.json`](package.json).

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open [localhost:3000](http://localhost:3000).

## Verify changes

Install Python 3 for the static test server. Install Playwright's Chromium once, then run the checks from the repository root.

```sh
pnpm exec playwright install chromium
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test:all
```

On Linux, use `pnpm exec playwright install --with-deps chromium` to install Chromium and its system dependencies. `pnpm test:all` runs unit test discovery, builds `out/` once, and runs Chromium against that export. Vitest currently finds zero unit tests. See the [development guide](docs/development.md) for individual commands and coverage behavior.

The [pre-commit hook](.githooks/pre-commit) runs formatting, lint, and type checks. [GitHub Actions](.github/workflows/ci.yml) runs those checks after frozen install, then runs Vitest, builds the export once, installs Chromium, and runs the smoke tests against the export. The workflow runs on pull requests and pushes to `main`.

Use Conventional Commits in English. Start with an imperative subject, for example `feat: add ingredient costs` or `docs(seo): describe launch checks`.

## Documentation

- [Product](docs/product.md) - MVP inputs, pricing rules, customer quote, and recipe template.
- [Design](docs/design.md) - approved visual direction, tokens, and UI acceptance checks.
- [Architecture](docs/architecture.md) - current tree and proposed calculator structure.
- [Roadmap](docs/roadmap.md) - stages, dependencies, and readiness criteria.
- [SEO](docs/seo.md) - production and preview requirements, release checks, and Search Console.
- [Development](docs/development.md) - code placement, dependencies, and PR checks.
- [Agent instructions](AGENTS.md) - repository guidance for coding agents.
