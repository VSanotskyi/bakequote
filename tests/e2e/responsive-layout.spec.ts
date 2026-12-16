import { expect, test, type Page } from "@playwright/test";
import { locales, supportedLocales } from "../../src/i18n/locales";
import en from "../../src/i18n/messages/en.json";
import uk from "../../src/i18n/messages/uk.json";
import es from "../../src/i18n/messages/es.json";
import fr from "../../src/i18n/messages/fr.json";
import de from "../../src/i18n/messages/de.json";
import ptBr from "../../src/i18n/messages/pt-br.json";

const messages = { en, uk, es, fr, de, "pt-br": ptBr };
const widths = [280, 320, 375, 390, 640, 768, 1024, 1440];

async function expectLayoutFits(page: Page, state: string, sizes = widths) {
  for (const width of sizes) {
    await page.setViewportSize({
      width,
      height: width === 640 || width === 768 ? 390 : 900,
    });
    const failures = await page.evaluate(() => {
      const issues: string[] = [];
      const root = document.documentElement;
      const epsilon = 1;
      if (root.scrollWidth > root.clientWidth) {
        issues.push(`page width: ${root.scrollWidth} > ${root.clientWidth}`);
      }

      const within = (rect: DOMRect, bounds: DOMRect) =>
        rect.left >= bounds.left - epsilon &&
        rect.right <= bounds.right + epsilon;

      for (const field of document.querySelectorAll(
        "input, button, summary, nav a",
      )) {
        const box = field.getBoundingClientRect();
        if (!box.width || !box.height) continue;
        const outer = field.closest('[data-slot="card"], nav, main');
        if (outer && !within(box, outer.getBoundingClientRect())) {
          issues.push(`control: ${field.id || field.textContent?.trim()}`);
        }
      }

      const main = document.querySelector("main")!;
      const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
      const range = document.createRange();
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const parent = node.parentElement;
        if (
          !parent ||
          !node.textContent?.trim() ||
          parent.closest(".sr-only, script, style, svg") ||
          !parent.getClientRects().length
        )
          continue;
        const outer = parent.closest(
          'label, button, summary, nav a, nav, h1, h2, h3, p, dt, dd, li, [data-slot="card"], main',
        );
        if (!outer) continue;
        const bounds = outer.getBoundingClientRect();
        range.selectNodeContents(node);
        for (const rect of range.getClientRects()) {
          if (
            !within(rect, bounds) ||
            rect.left < -epsilon ||
            rect.right > root.clientWidth + epsilon
          ) {
            issues.push(`text: ${node.textContent.trim().slice(0, 100)}`);
            break;
          }
        }
      }
      return issues;
    });
    expect(failures, `${state} at ${width}px`).toEqual([]);
  }
}

test.describe("responsive translated calculator", () => {
  test.describe.configure({ timeout: 90_000 });

  for (const locale of supportedLocales) {
    test(`${locale} keeps forms and quote text in view`, async ({ page }) => {
      const t = messages[locale];
      await page.emulateMedia({ colorScheme: "light" });
      await page.addInitScript(() => {
        Object.defineProperty(navigator, "clipboard", {
          value: {
            writeText: () => Promise.reject(new Error("Clipboard unavailable")),
          },
        });
      });
      await page.goto(locales[locale].href);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(t.title);
      await expectLayoutFits(page, "empty form");
      await page.locator("summary").click();
      await expect(
        page.getByRole("link", { name: "Português (Brasil)" }),
      ).toBeVisible();
      await expectLayoutFits(page, "language menu");
      await page.locator("summary").click();

      await page.getByRole("button", { name: t.darkMode }).click();
      await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
      await page.getByRole("button", { name: t.tryExample }).click();
      await expect(page.getByText(t.exampleActive)).toBeVisible();
      await expectLayoutFits(page, "demo quote");
      await page.getByRole("button", { name: t.clearExample }).click();

      const invalid = {
        ordered: "0",
        yield: "0",
        ingredients: "1.234",
        hours: "-1",
        rate: "-1",
        packaging: "-1",
        margin: "100",
      };
      for (const [field, value] of Object.entries(invalid)) {
        const input = page.locator(`#pricing-${field}`);
        await input.fill(value);
        await input.blur();
        await expect(input).toHaveAttribute("aria-invalid", "true");
      }
      await expect(
        page.getByRole("button", { name: t.copyQuote }),
      ).toBeDisabled();
      await expectLayoutFits(page, "validation errors");

      const largeOrder = {
        ordered: "9999999999999999",
        yield: "24",
        ingredients: "9999999999999999",
        hours: "8888888888888888",
        rate: "9999999999999999",
        packaging: "9999999999999999",
        margin: "99.9999999999999",
      };
      for (const [field, value] of Object.entries(largeOrder)) {
        await page.locator(`#pricing-${field}`).fill(value);
      }
      await page.locator("#order-name").fill("OvenBramble".repeat(7));
      await page.locator("#pickup-date").fill("2027-09-30");
      await page
        .getByRole("button", { name: t.saveRecipe, exact: true })
        .click();
      await expect(page.getByText(t.recipeSaved)).toBeVisible();
      await page
        .getByRole("button", { name: t.useRecipe, exact: true })
        .click();
      await expect(page.getByText(t.recipeRestored)).toBeVisible();
      await page
        .getByRole("button", { name: t.copyQuote, exact: true })
        .click();
      await expect(page.getByRole("status")).toHaveText(t.copyFailed);
      await expectLayoutFits(page, "long quote and clipboard fallback");
      await page.addStyleTag({ content: "html { font-size: 125%; }" });
      await expectLayoutFits(page, "long quote with larger text", [320, 390]);
    });
  }
});
