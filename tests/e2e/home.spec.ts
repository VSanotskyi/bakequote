import { expect, test, type Page } from "@playwright/test";

const heading = "Decorated Cookie Pricing Calculator";

async function fillExample(page: Page) {
  const inputs = [
    ["Quantity ordered", "60"],
    ["Yield per batch", "24"],
    ["Ingredient cost per batch", "12"],
    ["Total labor time", "3"],
    ["Hourly rate", "24"],
    ["Total packaging cost", "6"],
    ["Target margin", "20"],
  ];
  for (const [label, value] of inputs) {
    await page.getByLabel(label, { exact: false }).fill(value);
  }
}

test("serves the calculator and preserves the preview metadata", async ({
  baseURL,
  browser,
  page,
}) => {
  const response = await page.goto("/");
  expect(response?.status()).toBe(200);
  await expect(
    page.getByRole("heading", { level: 1, name: heading }),
  ).toBeVisible();
  await expect(page).toHaveTitle(heading + " | OvenBramble");

  const preview = await browser.newPage({ baseURL, javaScriptEnabled: false });
  try {
    await preview.goto("/");
    await expect(
      preview.getByText("Pricing tools for home bakers", { exact: true }),
    ).toBeVisible();
    await expect(preview.getByLabel("Quantity ordered")).toBeVisible();
    await expect(preview.locator('head meta[name="robots"]')).toHaveAttribute(
      "content",
      /(?:^|,\s*)noindex(?:\s*,|$)/i,
    );
  } finally {
    await preview.close();
  }
});

test("preserves the oven-house logo and favicon", async ({ page, request }) => {
  await page.goto("/");
  const logo = page.locator('img[src="/icon.svg"]');
  await expect(logo).toBeVisible();
  await expect(logo).toHaveAttribute("alt", "");
  await expect(logo).toHaveJSProperty("naturalWidth", 64);
  const icon = page.locator('head link[rel="icon"]');
  await expect(icon).toHaveAttribute("href", /^\/icon\.svg(?:\?|$)/);
  const response = await request.get((await icon.getAttribute("href"))!);
  expect(response.ok()).toBe(true);
  expect(response.headers()["content-type"]).toContain("image/svg+xml");
});

test("invalidates a quote when margin is no longer valid", async ({ page }) => {
  await page.goto("/");
  const copy = page.getByRole("button", { name: "Copy quote" });
  await expect(copy).toBeDisabled();
  await fillExample(page);
  await expect(page.getByText("$142.80", { exact: true })).toBeVisible();
  await expect(page.getByText("$2.38", { exact: true })).toBeVisible();
  await expect(page.getByText("$28.56", { exact: true })).toBeVisible();
  await expect(
    page.getByText("3 batches · 72 baked · 60 ordered"),
  ).toBeVisible();

  const margin = page.getByLabel("Target margin");
  await margin.fill("100");
  await margin.blur();
  await expect(margin).toHaveAttribute("aria-invalid", "true");
  await expect(margin).toHaveAccessibleDescription(
    "Enter a margin from 0% to less than 100%.",
  );
  await expect(copy).toBeDisabled();
  await expect(page.getByText("$142.80", { exact: true })).toHaveCount(0);
});

test("copies the actual quote with no saved recipe and clears feedback on edit", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  await fillExample(page);
  await page.getByLabel("Order name").fill("Private note");
  await page.getByLabel("Pickup date").fill("2027-01-02");
  await page.getByRole("button", { name: "Copy quote" }).press("Enter");
  await expect(page.getByRole("status")).toHaveText("Quote copied.");
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toBe(
    "Hi! The total for 60 decorated cookies is $142.80. Let me know if you’d like to go ahead with the order.\nPickup: January 2, 2027.",
  );
  await page.getByLabel("Quantity ordered").fill("61");
  await expect(page.getByRole("status")).toBeEmpty();
});

test("reports a clipboard error without claiming success", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: () => Promise.reject(new Error("Clipboard blocked")),
      },
    });
  });
  await page.goto("/");
  await fillExample(page);
  await page.getByRole("button", { name: "Copy quote" }).click();
  await expect(page.getByRole("status")).toHaveText(
    "Couldn’t copy the quote. Select and copy the text below.",
  );
  await expect(
    page.getByText(/Hi! The total for 60 decorated cookies/),
  ).toBeVisible();
});

for (const width of [320, 390, 1280]) {
  test(
    "fits " + width + " px and keeps keyboard focus visible",
    async ({ page }) => {
      await page.setViewportSize({ width, height: 820 });
      await page.goto("/");
      await page.keyboard.press("Tab");
      await expect(page.locator("summary")).toBeFocused();
      await page.keyboard.press("Tab");
      await expect(
        page.getByRole("button", { name: "Dark mode" }),
      ).toBeFocused();
      await page.keyboard.press("Tab");
      await expect(
        page.getByRole("button", { name: "Try an example" }),
      ).toBeFocused();
      await page.keyboard.press("Tab");
      const quantity = page.getByLabel("Quantity ordered");
      await expect(quantity).toBeFocused();
      await expect(quantity).toHaveCSS("outline-style", "solid");
      await expect(quantity).toHaveCSS("outline-color", "rgb(172, 69, 40)");
      expect((await quantity.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await fillExample(page);
      await expect(page.getByText("$142.80", { exact: true })).toBeVisible();
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);

      const form = await page
        .getByRole("form", { name: "Order details" })
        .boundingBox();
      const quote = await page
        .getByRole("region", { name: "Quote" })
        .boundingBox();
      expect(form).not.toBeNull();
      expect(quote).not.toBeNull();
      if (width < 768)
        expect(quote!.y).toBeGreaterThanOrEqual(form!.y + form!.height);
      else expect(quote!.x).toBeGreaterThanOrEqual(form!.x + form!.width);
    },
  );
}

test.describe("static SEO content", () => {
  test.use({ javaScriptEnabled: false });

  test("exports relevant search and sharing text without a preview canonical", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(heading);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      "content",
      /price per cookie and per dozen/i,
    );
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
      "content",
      heading + " | OvenBramble",
    );
    await expect(
      page.locator('meta[property="og:description"]'),
    ).toHaveAttribute("content", /copy a customer quote/i);
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
      "content",
      "summary",
    );
    await expect(
      page.locator('link[rel="canonical"], meta[property="og:url"]'),
    ).toHaveCount(0);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      "content",
      "noindex, nofollow",
    );
  });

  test("shows the worked example after the calculator without JavaScript", async ({
    page,
  }) => {
    await page.goto("/");
    const guide = page.getByRole("region", {
      name: "How to price decorated cookies",
    });
    await expect(guide).toBeVisible();
    await expect(guide.getByText("Illustrative example (USD)")).toBeVisible();
    await expect(guide).toContainText("72 baked");
    await expect(guide).toContainText("$114");
    await expect(guide).toContainText("$28.56 per dozen");
    await expect(guide).toContainText("$142.80 for the order");
    await expect(
      page.getByRole("form", { name: "Order details" }),
    ).toBeVisible();
    expect(
      await page
        .locator("form")
        .evaluate((form) =>
          Boolean(
            form.compareDocumentPosition(
              document.getElementById("pricing-guide")!,
            ) & Node.DOCUMENT_POSITION_FOLLOWING,
          ),
        ),
    ).toBe(true);
  });
});

test("loads the labeled example and lets the baker start a blank order", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByLabel("Quantity ordered").fill("50");
  page.once("dialog", (dialog) => dialog.dismiss());
  await page.getByRole("button", { name: "Try an example" }).click();
  await expect(page.getByLabel("Quantity ordered")).toHaveValue("50");
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Try an example" }).press("Enter");
  await expect(page.getByLabel("Quantity ordered")).toHaveValue("60");
  await expect(
    page.getByText("Example numbers, not a suggested rate."),
  ).toBeVisible();
  await expect(page.getByText("$142.80", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Copy quote" }).click();
  await expect(page.getByRole("status")).toHaveText("Quote copied.");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(
    "60 decorated cookies is $142.80",
  );
  await page.getByRole("button", { name: "Clear example" }).click();
  await expect(page.getByLabel("Quantity ordered")).toBeEmpty();
  await expect(page.getByRole("button", { name: "Copy quote" })).toBeDisabled();
});

test("saves one recipe, replaces it, and restores only recipe fields after reload", async ({
  page,
}) => {
  await page.goto("/");
  const save = page.getByRole("button", { name: "Save recipe" });
  const use = page.getByRole("button", { name: "Use saved recipe" });
  await expect(save).toBeDisabled();
  await expect(use).toBeDisabled();
  await fillExample(page);
  await page.getByLabel("Order name").fill("Private note");
  await page.getByLabel("Pickup date").fill("2027-01-02");
  await save.click();
  await expect(page.getByText("Recipe saved in this browser.")).toBeVisible();
  await page.getByLabel("Yield per batch").fill("30");
  await page.getByLabel("Ingredient cost per batch").fill("18.25");
  await save.click();
  const stored = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("ovenbramble:cookie-recipe") ?? "null"),
  );
  expect(stored).toEqual({ version: 1, yield: "30", ingredients: "18.25" });
  await page.reload();
  await expect(page.getByLabel("Yield per batch")).toBeEmpty();
  const nonRecipe = [
    ["Quantity ordered", "51"],
    ["Total labor time", "2.5"],
    ["Hourly rate", "17"],
    ["Total packaging cost", "7"],
    ["Target margin", "10"],
    ["Order name", "Another order"],
    ["Pickup date", "2027-02-01"],
  ];
  for (const [label, value] of nonRecipe)
    await page.getByLabel(label).fill(value);
  await use.click();
  await expect(page.getByLabel("Yield per batch")).toHaveValue("30");
  await expect(page.getByLabel("Ingredient cost per batch")).toHaveValue(
    "18.25",
  );
  for (const [label, value] of nonRecipe) {
    await expect(page.getByLabel(label)).toHaveValue(value);
  }
});

test("an unavailable recipe store does not block quoting", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get: () => {
        throw new DOMException("Storage blocked", "SecurityError");
      },
    });
  });
  await page.goto("/");
  await fillExample(page);
  await page.getByRole("button", { name: "Save recipe" }).click();
  await expect(
    page.getByText("Couldn’t save the recipe in this browser."),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Use saved recipe" }),
  ).toBeDisabled();
  await expect(page.getByRole("button", { name: "Copy quote" })).toBeEnabled();
});

test("uses the same recipe across languages without changing the currency", async ({
  page,
}) => {
  await page.goto("/de/");
  await page.locator("#pricing-yield").fill("28");
  await page.locator("#pricing-ingredients").fill("12,50");
  await page.getByRole("button", { name: "Rezept speichern" }).click();
  await page.goto("/");
  await page.getByRole("button", { name: "Use saved recipe" }).click();
  await expect(page.getByLabel("Ingredient cost per batch")).toHaveValue(
    "12.50",
  );
  await expect(page.getByLabel("Yield per batch")).toHaveValue("28");
});

test("keeps the native pickup date aligned with the other field on narrow screens", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/uk/");
  const orderName = page.getByLabel("Назва замовлення");
  const date = page.getByLabel("Дата самовивозу");
  const frame = page.locator("[data-slot=date-input-frame]");
  await expect(date).toHaveAttribute("type", "date");
  await expect(date).toHaveValue("");

  for (const width of [320, 375, 390]) {
    await page.setViewportSize({ width, height: 812 });
    await date.fill("2026-12-16");
    await expect(date).toHaveValue("2026-12-16");
    await expect(date).toHaveCSS("padding-left", "0px");
    await expect(date).toHaveCSS("padding-right", "0px");

    const nameBounds = (await orderName.boundingBox())!;
    const frameBounds = (await frame.boundingBox())!;
    const dateBounds = (await date.boundingBox())!;
    expect(frameBounds.x).toBeCloseTo(nameBounds.x);
    expect(frameBounds.width).toBeCloseTo(nameBounds.width);
    expect(frameBounds.height).toBeCloseTo(nameBounds.height);
    expect(dateBounds.x).toBeGreaterThanOrEqual(frameBounds.x);
    expect(dateBounds.x + dateBounds.width).toBeLessThanOrEqual(
      frameBounds.x + frameBounds.width + 0.5,
    );
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
  }

  await orderName.focus();
  await page.keyboard.press("Tab");
  await expect(date).toBeFocused();
  await expect(frame).toHaveCSS("outline-style", "solid");
});
