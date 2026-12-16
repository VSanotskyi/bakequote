import { describe, expect, it } from "vitest";
import {
  calculatePricing,
  validatePricing,
  type PricingFields,
} from "./pricing";
import { formatQuote, formatUsd } from "./quote";

const example: PricingFields = {
  ordered: "60",
  yield: "24",
  ingredients: "12",
  hours: "3",
  rate: "24",
  packaging: "6",
  margin: "20",
};

function price(overrides: Partial<PricingFields> = {}) {
  const validation = validatePricing({ ...example, ...overrides });
  if (!validation.ok) throw new Error(JSON.stringify(validation.errors));
  return calculatePricing(validation.values);
}

describe("cookie pricing", () => {
  it("matches the documented example and derives both prices from the same rounded cent", () => {
    expect(price()).toEqual({
      ordered: 60n,
      batches: 3n,
      baked: 72n,
      perCookie: 238n,
      perDozen: 2856n,
      total: 14280n,
    });
  });

  it("charges a full third batch when quantity changes from 48 to 49", () => {
    expect(price({ ordered: "48" })).toMatchObject({
      batches: 2n,
      baked: 48n,
      total: 12768n,
    });
    expect(price({ ordered: "49" })).toMatchObject({
      batches: 3n,
      baked: 72n,
      total: 14259n,
    });
  });

  it("preserves exact cents and rounds fractional cents up only at the unit price", () => {
    const inputs = {
      ordered: "1",
      yield: "1",
      ingredients: "0",
      hours: "0.5",
      rate: "0.02",
      packaging: "0",
      margin: "0",
    };
    expect(price(inputs).perCookie).toBe(1n);
    expect(price({ ...inputs, hours: "0.5001" }).perCookie).toBe(2n);
    expect(price({ ...inputs, hours: ".5", margin: "0.1" }).perCookie).toBe(2n);
  });

  it.each([
    ["ordered", "0"],
    ["yield", "1.5"],
    ["ingredients", ""],
    ["ingredients", "1.001"],
    ["rate", "-1"],
    ["packaging", "1e3"],
    ["hours", "Infinity"],
    ["margin", "100"],
  ] as const)("rejects invalid %s (%s)", (field, value) => {
    const result = validatePricing({ ...example, [field]: value });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors[field]).toBeTruthy();
  });
});

describe("customer quote", () => {
  it("includes only the ordered quantity and total, with an optional pickup line", () => {
    const message =
      "Hi! The total for 60 decorated cookies is $142.80. Let me know if you’d like to go ahead with the order.";
    expect(formatQuote(price())).toBe(message);
    expect(formatQuote(price(), "2027-01-02")).toBe(
      message + "\nPickup: January 2, 2027.",
    );
  });

  it("formats exact USD cents even above the safe Number range", () => {
    expect(formatUsd(900719925474099301n)).toBe("$9,007,199,254,740,993.01");
  });
});

it("preserves exact cents when parsing local decimals and rejects grouped amounts", () => {
  const localized = {
    ...example,
    ingredients: "12,00",
    hours: "3,0",
    rate: "24,00",
    packaging: "6,00",
    margin: "20,0",
  };
  expect(validatePricing(localized).ok).toBe(false);
  const parsed = validatePricing(localized, true);
  if (!parsed.ok) throw new Error("Expected comma decimals to be valid");
  expect(calculatePricing(parsed.values)).toEqual(price());
  expect(validatePricing({ ...localized, rate: "1.234,56" }, true).ok).toBe(
    false,
  );
  expect(validatePricing({ ...localized, rate: "1,234.56" }, true).ok).toBe(
    false,
  );
  expect(formatUsd(14280n, "de")).toMatch(/142,80\sUSD/);
});
