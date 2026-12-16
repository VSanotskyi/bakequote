# Development

Use the toolchain and local check order in the [README](../README.md#verify-changes). Follow [architecture](architecture.md) to place code and [product](product.md) for the current calculator scope.

## Place new code

- Keep route metadata and page composition in `src/app/`. Keep calculator state, validation, and formulas in `src/features/cookie-pricing/`. Use client components where browser behavior requires them.
- Keep a component in its feature while it serves a single domain workflow. Extract a primitive when callers share a control's behavior, accessibility, or variants. Use Tailwind theme tokens, shadcn/ui variants, and Lucide icons.
- Keep shared primitives in `src/components/ui/`. Use semantic elements, accessible names, visible focus, and keyboard interaction. Keep product copy and pricing rules with the feature.
- Review existing dependencies and platform APIs first. If a new dependency fills a present need, check compatibility with the pinned toolchain and static export, review its license and maintenance, update `package.json` and `pnpm-lock.yaml` together, and verify a frozen install. Record why it is needed in the PR.

## Verified commands

| Command              | What it does                                                                                    |
| -------------------- | ----------------------------------------------------------------------------------------------- |
| `pnpm format`        | Run Prettier on project files                                                                   |
| `pnpm format:check`  | Check formatting                                                                                |
| `pnpm lint`          | Run ESLint                                                                                      |
| `pnpm typecheck`     | Generate route types with `next typegen` and check TypeScript through `tsconfig.typecheck.json` |
| `pnpm build`         | Produce the static export in `out/`                                                             |
| `pnpm test`          | Run Vitest once and allow an empty unit suite                                                   |
| `pnpm test:watch`    | Watch for unit test changes                                                                     |
| `pnpm test:coverage` | Run V8 unit coverage when test files exist and write `coverage/`                                |
| `pnpm test:e2e`      | Serve an existing `out/` via Python 3 and run Chromium tests                                    |
| `pnpm test:all`      | Run Vitest, build once, and run Chromium against that export                                    |

Unit tests are co-located with the calculator logic, and `pnpm test:coverage` measures the feature’s TypeScript logic. When running `pnpm test:e2e` on its own after a source change, run `pnpm build` first. Use `pnpm test:all` to run the complete current test workflow from the root.

The [pre-commit hook](../.githooks/pre-commit) runs format, lint, and type checks. Before enabling it, check `git config --get-all core.hooksPath` and use `git rev-parse --git-path hooks` to locate the default hooks directory. If there is no configured path and the directory contains only sample hooks, use `git config --local core.hooksPath .githooks`. Keep custom hooks in place and call the versioned hook from the existing setup.

## Match the test to the change

| Change  | Verification                                                                                                                                                                             |
| ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Formula | Add co-located unit tests for changed behavior and boundary cases. See the [planned calculator tests](#planned-calculator-tests).                                                        |
| UI      | Exercise important outcomes in Chromium against `out/`. Check a narrow mobile viewport and keyboard operation with visible focus for controls.                                           |
| Release | Build the static export and verify the served page, metadata, and preview directives. For an SEO release, check the actual domain using the [launch checklist](seo.md#launch-checklist). |

Chromium checks the static page, preview `noindex`, calculator and clipboard behavior, keyboard focus, and mobile and desktop layouts.

## Planned calculator tests

Use [Product](product.md) as the source for expected behavior. Calculator and quote cases are covered by the co-located unit suite and static export browser tests. Recipe storage is covered by co-located unit tests and static export browser tests.

| Layer                             | Scenario                                                                                                                                                                          |
| --------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Calculation                       | Cover an order that exactly fills the batches and one that requires part of a final batch. Check batch count, baked quantity, ordered quantity, and the ingredient charge.        |
| Validation                        | Accept 0% margin and reject 100% margin.                                                                                                                                          |
| Calculation                       | Check a value exactly on a cent boundary and one just above it. The exact amount stays unchanged, and the second amount advances to the next cent.                                |
| Calculation                       | Verify that the per-dozen price and order total agree with the rounded unit price. Use the [illustrative example](product.md#illustrative-example) as a full calculation fixture. |
| Quote formatting and browser flow | Check the expected quote with and without a pickup date, then verify the baker can calculate and copy with no saved recipe.                                                       |
| Storage and browser flow          | Verify that saving and restoring applies only the [template fields](product.md#recipe-template), survives a reload, and leaves the other order inputs untouched.                  |

Browser tests also cover the labeled example, cancellation before replacing current inputs, clearing the example, quoting when storage is blocked, and using the same USD recipe with different locales.

## PR readiness

- Run the checks appropriate to the change and report the commands and results in the PR.
- Cover changed behavior and relevant edge cases. For UI changes, verify mobile layout and keyboard use where controls are present.
- Update the relevant documentation when a change alters code placement, public routes, metadata, or indexing behavior.
- Use Conventional Commits as described in the [README](../README.md#verify-changes).
