# Architecture

## Current repository

OvenBramble uses Next.js App Router with strict TypeScript and the `@/*` alias for `src/`. [`next.config.ts`](../next.config.ts) enables static export to `out/`. The application tree and relevant tooling are below. The decorated-cookie pricing calculator is exported at `/` and five language routes enumerated in `src/i18n/locales.ts`. The English route group and localized root layout set the document language before hydration.

```text
src/
  app/
    globals.css
    (english)/
    [locale]/
  i18n/
    locales.ts
    dictionaries.ts
    messages/
  components/ui/
    button.tsx
    card.tsx
    input.tsx
  features/cookie-pricing/
    calculator.tsx
    pricing.ts
    quote.ts
    pricing.test.ts
  lib/utils.ts
tests/e2e/home.spec.ts
scripts/test-coverage.sh
components.json
next.config.ts
playwright.config.ts
vitest.config.mts
tsconfig.json
tsconfig.typecheck.json
.githooks/pre-commit
.github/workflows/ci.yml
```

The route layouts use `src/components/page-shell.tsx` for localized metadata and the document shell. Route pages call the shared calculator page. Each route loads only its message dictionary; the browser stores a manual theme preference, not order inputs. `lib/utils.ts` re-exports `cn`. Playwright serves the built `out/` over local HTTP. Vitest discovers co-located tests in `src/` and tests in `tests/unit/`.

## Feature boundaries

Split files as the feature grows around responsibilities with distinct callers, state, or tests. Follow [Product](product.md) for the calculator and quote contract.

| Location                       | Responsibility                                                                                                                                                                        |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/app/`                     | Routes, layouts, metadata, and page composition. Keep pricing formulas in the feature.                                                                                                |
| `src/features/cookie-pricing/` | Field UI, calculator state, validation, pure calculations, and quote formatting. The local storage adapter belongs here when recipe templates ship. Keep unit tests beside the logic. |
| `src/components/ui/`           | Shared shadcn/ui primitives and variants that use theme tokens. Keep domain rules and product copy in the consuming feature or route.                                                 |
| `src/lib/`                     | Utilities shared across features or app responsibilities. Keep single-feature helpers in their feature.                                                                               |
| `tests/e2e/`                   | User workflows and export smoke tests against built `out/`.                                                                                                                           |

Keep the calculation layer independent of React, Next.js, the DOM, and `localStorage`. It receives validated values and returns deterministic results. Keep quote formatting separate from both calculation and UI. The formatter turns approved quote values into text, and the UI handles the clipboard interaction. See [Development](development.md#planned-calculator-tests) for test coverage and discovery.

- **New calculator field** - add the input and state to the cookie feature. Extend its validation and test any change in calculation or quote output.
- **New baked product** - add its own feature once the roadmap supports expansion. Let a route compose it when needed. Extract shared behavior when the use cases prove it is the same.
- **Shared UI component** - use or extend a primitive in `src/components/ui/` when it serves multiple callers or represents a common control. Keep feature-specific labels and behavior with the caller. Use component variants for recurring action styles.

Keep state local to the feature. A universal baking engine, global store, database, and speculative dependencies are outside the proposed structure.

## Money at the calculation boundary

Use exact arithmetic from decimal input parsing through the rounding boundary in [Product](product.md#pricing-rules). Represent whole cents with BigInt (ES2020) and preserve fractional intermediates such as labor cost and the margin adjustment with exact ratios until the product rule applies. Binary floating-point error must never move an amount across a cent boundary. Format the resulting money for display and for the quote after calculation.

## Versioned recipe storage

Keep browser storage in a feature adapter that reads and writes the [recipe template](product.md#recipe-template) with a format version. Validate parsed data before applying restored fields. Handle unknown versions, malformed data, and unavailable storage without blocking a new quote. Keep the adapter independent of formula execution and quote formatting.
