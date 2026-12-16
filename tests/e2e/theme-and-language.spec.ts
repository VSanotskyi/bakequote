import { expect, test } from "@playwright/test";

test.describe("static localized pages", () => {
  test.use({ javaScriptEnabled: false });
  for (const [path, lang, title] of [
    ["/", "en", "Decorated Cookie Pricing Calculator"],
    ["/uk/", "uk", "Калькулятор ціни декорованого печива"],
    ["/es/", "es", "Calculadora de precios de galletas decoradas"],
    ["/fr/", "fr", "Calculateur de prix pour biscuits décorés"],
    ["/de/", "de", "Preisrechner für verzierte Kekse"],
    ["/pt-br/", "pt-BR", "Calculadora de preços de biscoitos decorados"],
  ]) {
    test(
      path + " has a translated static H1, metadata and lang attribute",
      async ({ page }) => {
        expect((await page.goto(path))?.status()).toBe(200);
        await expect(page.locator("html")).toHaveAttribute("lang", lang);
        await expect(page.getByRole("heading", { level: 1 })).toHaveText(title);
        await expect(page).toHaveTitle(title + " | OvenBramble");
        await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
          "content",
          "noindex, nofollow",
        );
        await expect(
          page.locator(
            'link[rel="canonical"], link[rel="alternate"][hreflang]',
          ),
        ).toHaveCount(0);
      },
    );
  }
});

test("follows the system theme until overridden and remembers the choice across languages", async ({
  page,
}) => {
  const dark = "rgb(33, 23, 19)";
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  const toggle = page.getByRole("button", { name: "Dark mode" });
  await expect(page.locator("body")).toHaveCSS("background-color", dark);
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await toggle.click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(page.locator("body")).toHaveCSS(
    "background-color",
    "rgb(250, 244, 232)",
  );

  await page.locator("summary").click();
  await page.getByRole("link", { name: "Deutsch" }).click();
  await expect(page).toHaveURL(/\/de\/$/);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.getByRole("button", { name: "Dunkelmodus" }).click();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.locator("body")).toHaveCSS("background-color", dark);

  const input = page.getByLabel("Bestellmenge");
  await input.focus();
  await expect(input).toHaveCSS("outline-color", "rgb(243, 161, 132)");
});

test("calculates and copies the same USD total from comma decimals in German", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.setViewportSize({ width: 320, height: 850 });
  await page.goto("/de/");
  for (const [label, value] of [
    ["Bestellmenge", "60"],
    ["Kekse pro Teigportion", "24"],
    ["Zutatenkosten", "12,00"],
    ["Gesamte Arbeitszeit", "3,0"],
    ["Stundensatz", "24,00"],
    ["Verpackungskosten gesamt", "6,00"],
    ["Gewünschte Marge", "20,0"],
  ]) {
    await page.getByLabel(label).fill(value);
  }
  await expect(page.getByRole("region", { name: "Angebot" })).toContainText(
    /142,80\s*USD/,
  );
  await page.getByLabel("Abholdatum").fill("2027-01-02");
  await page.getByRole("button", { name: "Angebot kopieren" }).click();
  await expect(page.getByRole("status")).toHaveText("Angebot kopiert.");
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toContain("60 verzierte Kekse");
  expect(copied).toMatch(/142,80\s*USD/);
  expect(copied).toContain("Abholung: 2. Januar 2027.");
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
});

test("does not advertise indexable preview URLs in crawl files", async ({
  request,
}) => {
  const robots = await request.get("/robots.txt");
  expect(robots.ok()).toBe(true);
  const directives = await robots.text();
  expect(directives).toMatch(/Allow: \/(?:\r?\n|$)/i);
  expect(directives).not.toMatch(/^Sitemap:/im);
  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.ok()).toBe(true);
  expect(await sitemap.text()).not.toContain("<loc>");
});
