import { expect, test } from "@playwright/test";

test("serves the landing page with its heading and title", async ({ page }) => {
  const response = await page.goto("/");

  expect(response?.status()).toBe(200);
  await expect(
    page.getByRole("heading", { level: 1, name: "BakeQuote", exact: true }),
  ).toBeVisible();
  await expect(page).toHaveTitle("BakeQuote - Cake Pricing Calculator");
});

test("fits a 320 px viewport without horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/");

  const { clientWidth, scrollWidth } = await page.evaluate(() => ({
    clientWidth: document.documentElement.clientWidth,
    scrollWidth: document.documentElement.scrollWidth,
  }));

  expect(scrollWidth).toBeLessThanOrEqual(clientWidth);
});

test.describe("exported HTML with JavaScript disabled", () => {
  test.use({ javaScriptEnabled: false });

  test("shows the calculator description", async ({ page }) => {
    await page.goto("/");

    await expect(
      page.getByText(
        "A cake pricing calculator for home bakers is in development. It will help you estimate ingredient and labor costs and turn them into a quote.",
        { exact: true },
      ),
    ).toBeVisible();
  });

  test("includes the preview robots directive", async ({ page }) => {
    await page.goto("/");

    await expect(page.locator('head meta[name="robots"]')).toHaveAttribute(
      "content",
      /(?:^|,\s*)noindex(?:\s*,|$)/i,
    );
  });
});
