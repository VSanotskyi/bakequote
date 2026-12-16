# OvenBramble design: 01 / The Baker's Notebook

**Approved direction:** concept 01 (The Baker's Notebook). Use this document as the implementation reference. The concept art is illustrative; the rules below take precedence over its placeholder layout and logo.

## Brand and theme

A warm, practical work surface for home bakers. Put the calculator first. Keep the existing [oven-house SVG](../src/app/icon.svg) and the tagline **Pricing tools for home bakers**. Do not trace the logo in the concept. Use **Decorated Cookie Pricing Calculator** as the only page H1. No oversized hero, photography, paper textures, gradients, or decorative animation in the MVP.

Map these roles to the existing shadcn theme variables in [globals.css](../src/app/globals.css). Feature components consume semantic Tailwind utilities rather than hardcoded hex values. Define an extra token only for a role the existing theme cannot express.

| Token                                                       | Value     | Use                                  |
| ----------------------------------------------------------- | --------- | ------------------------------------ |
| `--background`                                              | `#FAF4E8` | Warm cream page                      |
| `--card`, `--popover`                                       | `#FFFCF7` | Form and popover surfaces            |
| `--foreground`, `--card-foreground`, `--popover-foreground` | `#35231D` | Espresso text                        |
| `--primary`, `--ring`                                       | `#AC4528` | Terracotta action and focus          |
| `--primary-hover`                                           | `#842F1B` | Primary action hover                 |
| `--primary-foreground`                                      | `#FFFFFF` | Text on primary actions              |
| `--secondary`, `--accent`, `--quote-surface`                | `#F7E4D4` | Soft clay selection and quote panel  |
| `--secondary-foreground`, `--accent-foreground`             | `#35231D` | Text on clay surfaces                |
| `--muted`                                                   | `#F2E9DD` | Quiet backgrounds                    |
| `--muted-foreground`                                        | `#6F5245` | Labels and supporting copy           |
| `--border`                                                  | `#D7C5B6` | Decorative dividers only             |
| `--input`                                                   | `#9A7968` | Visible field boundary               |
| `--destructive`                                             | `#9A2F2F` | Validation text; pair with a message |

- Use Georgia, Cambria, or a system serif for the H1 only; use the system sans-serif for controls, labels, body copy, and prices. Do not load external fonts for the MVP. Use tabular numerals for monetary values.
- H1: 28/34 px on mobile, 40/48 px on desktop, bold. Body and inputs: 16/24 px. Supporting copy: 14/20 px. Order total: 36/40 px on mobile, 48/52 px on desktop, bold.
- Use a 4 px spacing grid: 16 px mobile and 32 px desktop page gutters, 16 px between fields, 24 px between groups, and 24 px panel padding on desktop (16 px on mobile). Use a 12 px panel radius and an 8 px control radius. Flat surfaces, no heavy shadows.

## Calculator layout

- Center a container up to 1120 px wide. Keep the header compact: oven-house mark, wordmark, and tagline. Put the heading and calculator immediately below it.
- At 768 px and above, show form left and quote right in a 3:2 grid with a 24 px gap. Below 768 px, use one column with the form first, then the quote; align DOM and tab order with that flow. Use stacked labels on narrow screens and do not put a sticky overlay over the form.
- Group the inputs as **Batch**, **Labor**, and **Packaging & margin**. Put the units next to the relevant input or in its label. The subtitle, optional fields, values, and quote content must remain consistent with [Product](product.md).
- Make the order total the strongest element in the quote card. Follow with per-cookie and per-dozen prices and production quantities. Keep any internal cost breakdown below the total and out of the copied customer quote.
- Use the primary shadcn button style for **Copy quote**, with a text confirmation after success. The empty state explains what to enter; it must not imply a real price. Keep copying unavailable until there is a valid result; report clipboard failure without claiming success. **Save recipe**, **Use saved recipe**, and **Try an example** use the shared secondary style. Identify the sample quote as illustrative and let the baker return to a blank form.

## UI acceptance checks

- Reuse or extend shared shadcn primitives in [src/components/ui](../src/components/ui/); use existing Lucide icons. Do not style every button separately.
- At 320 px, 390 px, and 1280 px, verify readable layout, no horizontal scrolling, and clear primary action. Aim for at least 44 px-high controls, visible keyboard focus, at least 4.5:1 contrast for normal text, and at least 3:1 for field boundaries and focus indicators against adjacent surfaces. Use an opaque focus outline, not a translucent ring.
- Labels remain visible after entry. Connect errors to their fields, do not signal errors by color alone, and announce copy feedback without moving focus. Test empty, invalid, valid, and copied states in the browser.
- Check the [illustrative example](product.md#illustrative-example) end to end: 60 ordered, 72 baked, $2.38 per cookie, $28.56 per dozen, and $142.80 total. The product rules, not the mockup, determine what is calculated and copied.

## Dark theme

Use the same layout and semantic component tokens in both themes. Follow the device color scheme by default. A manual choice overrides it in the current browser and persists across languages and reloads. The theme is restored before paint when storage is available.

| Role                     | Dark value |
| ------------------------ | ---------- |
| Canvas                   | `#211713`  |
| Card and popover         | `#2B1E19`  |
| Foreground               | `#FBEDDE`  |
| Primary and focus        | `#F3A184`  |
| Primary hover            | `#FFB89F`  |
| Text on primary          | `#291811`  |
| Quote and accent surface | `#3D2A23`  |
| Muted surface            | `#33241E`  |
| Supporting text          | `#D6B5A3`  |
| Decorative divider       | `#594035`  |
| Input boundary           | `#AD8C7A`  |
| Validation               | `#FFADAA`  |

Keep icons and English branding intact. Test the rendered focus outline on both palettes, contrast at field edges, and the header and form at 320 px with translated copy.
