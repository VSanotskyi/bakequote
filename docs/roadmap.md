# Roadmap

## Now

The static preview includes the calculator and quote copying. See the [README](../README.md) for the current project and checks.

### Calculator and quote copying

**Status:** implemented in the static preview; not launched.

- **Goal** - let a baker price a decorated-cookie order and copy a quote they can send.
- **Scope** - implement the [calculator](product.md#calculator-inputs) and [customer quote](product.md#customer-quote) as separate reviewable changes if useful.
- **Depends on** - the existing static foundation, the finalized [pricing rules](product.md#pricing-rules), and the approved [design direction](design.md). The [real-order validation step](seo.md#launch-prerequisites) is required for launch and can proceed alongside implementation.
- **Ready when** - the [planned calculator tests](development.md#planned-calculator-tests) pass for calculation and copying, and the static build supports the workflow on mobile and with a keyboard.
- **Deferred** - the recipe template follows this workflow.

### Local recipe template

- **Goal** - complete the MVP with the [recipe template](product.md#recipe-template).
- **Scope** - add the Save recipe workflow and [versioned storage adapter](architecture.md#versioned-recipe-storage).
- **Depends on** - the finished calculator and quote-copying workflow.
- **Ready when** - the [storage and browser cases](development.md#planned-calculator-tests) pass and the existing quote workflow still works.
- **Deferred** - additional templates and cross-device storage.

## Next

### Baker validation and launch

- **Goal** - verify that bakers can use the MVP and make the calculator discoverable from the [launch page](seo.md#launch-page).
- **Scope** - review the workflow with bakers, confirm the [launch prerequisites](seo.md#launch-prerequisites), and publish via the [launch checklist](seo.md#launch-checklist).
- **Depends on** - the finished MVP and the two launch prerequisites.
- **Ready when** - bakers have walked through the workflow on a real anonymized order and the public page passes the [release checks](seo.md#launch-checklist).
- **Deferred** - additional search landing pages, paid campaigns, and promotion that requires a budget.

## Later

### Improve based on observed use

- **Goal** - fix problems evidenced by search data and baker feedback.
- **Scope** - review indexing, impressions, clicks, and reported queries in Search Console, plus feedback on completing or understanding a quote.
- **Depends on** - an accessible production release and available data or feedback.
- **Ready when** - observations lead to a specific improvement, the change is verified, and the supporting evidence is recorded.
- **Deferred** - analytics or other integrations that lack an agreed need and SEO pages without a distinct intent.

### Expand or monetize after evidence of demand

- **Goal** - evaluate new tools or monetization only when there are signals of demand and repeat use.
- **Scope** - review repeated requests, repeat use, and feedback that identifies an unmet need. Document the candidate workflow and the evidence for it.
- **Depends on** - the previous review and credible demand and repeat-use signals relevant to the proposal.
- **Ready when** - the evidence supports a decision to proceed, defer, or decline, and any approved proposal has a separate scope and readiness criteria.
- **Deferred** - building additional calculators, pricing plans, payments, or paid integrations until that decision.
