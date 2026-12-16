type Ratio = { numerator: bigint; denominator: bigint };

export const pricingKeys = [
  "ordered",
  "yield",
  "ingredients",
  "hours",
  "rate",
  "packaging",
  "margin",
] as const;
type PricingKey = (typeof pricingKeys)[number];
export type PricingFields = Record<PricingKey, string>;
type ErrorMessageKey =
  "errOrdered" | "errYield" | "errMoney" | "errHours" | "errMargin";
export type PricingErrors = Partial<Record<PricingKey, ErrorMessageKey>>;

type PricingValues = {
  ordered: bigint;
  yield: bigint;
  ingredients: bigint;
  hours: Ratio;
  rate: bigint;
  packaging: bigint;
  margin: Ratio;
};

export type PricingResult = {
  ordered: bigint;
  batches: bigint;
  baked: bigint;
  perCookie: bigint;
  perDozen: bigint;
  total: bigint;
};

type Validation =
  { ok: true; values: PricingValues } | { ok: false; errors: PricingErrors };

function positiveCount(value: string) {
  const text = value.trim();
  if (!/^\d{1,16}$/.test(text)) return null;
  const count = BigInt(text);
  return count > 0n ? count : null;
}

function decimal(value: string, places: number): Ratio | null {
  const text = value.trim();
  if (text.length > 16 || !/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(text)) return null;
  const [whole, fraction = ""] = text.split(".");
  if (fraction.length > places) return null;
  return {
    numerator: BigInt(whole + fraction),
    denominator: 10n ** BigInt(fraction.length),
  };
}

function cents(value: string) {
  const amount = decimal(value, 2);
  return amount ? (amount.numerator * 100n) / amount.denominator : null;
}

export type RecipeFields = Pick<PricingFields, "yield" | "ingredients">;

export function normalizeRecipeFields(
  fields: RecipeFields,
  allowDecimalComma = false,
): RecipeFields | null {
  const yieldPerBatch = positiveCount(fields.yield);
  const ingredients = fields.ingredients.trim();
  const decimalText = allowDecimalComma
    ? ingredients.replace(",", ".")
    : ingredients;
  if (yieldPerBatch === null || cents(decimalText) === null) return null;
  return { yield: yieldPerBatch.toString(), ingredients: decimalText };
}

export function validatePricing(
  fields: PricingFields,
  allowDecimalComma = false,
): Validation {
  // An optional single decimal comma is normalized before exact parsing.
  // Mixed and repeated separators still fail decimal validation.
  const numberText = (key: PricingKey) =>
    allowDecimalComma ? fields[key].replace(",", ".") : fields[key];
  const ordered = positiveCount(fields.ordered);
  const yieldPerBatch = positiveCount(fields.yield);
  const ingredients = cents(numberText("ingredients"));
  const hours = decimal(numberText("hours"), 15);
  const rate = cents(numberText("rate"));
  const packaging = cents(numberText("packaging"));
  const margin = decimal(numberText("margin"), 15);

  if (
    ordered !== null &&
    yieldPerBatch !== null &&
    ingredients !== null &&
    hours !== null &&
    rate !== null &&
    packaging !== null &&
    margin !== null &&
    margin.numerator < 100n * margin.denominator
  ) {
    return {
      ok: true,
      values: {
        ordered,
        yield: yieldPerBatch,
        ingredients,
        hours,
        rate,
        packaging,
        margin,
      },
    };
  }

  const errors: PricingErrors = {};
  if (ordered === null) errors.ordered = "errOrdered";
  if (yieldPerBatch === null) errors.yield = "errYield";
  if (ingredients === null) errors.ingredients = "errMoney";
  if (hours === null) errors.hours = "errHours";
  if (rate === null) errors.rate = "errMoney";
  if (packaging === null) errors.packaging = "errMoney";
  if (margin === null || margin.numerator >= 100n * margin.denominator)
    errors.margin = "errMargin";
  return { ok: false, errors };
}

function ceilDivide(numerator: bigint, denominator: bigint): bigint {
  return (numerator + denominator - 1n) / denominator;
}

export function calculatePricing(input: PricingValues): PricingResult {
  const batches = ceilDivide(input.ordered, input.yield);
  const fixedCents = batches * input.ingredients + input.packaging;
  const costNumerator =
    fixedCents * input.hours.denominator + input.hours.numerator * input.rate;
  const marginBase = 100n * input.margin.denominator;
  // The only upward rounding occurs here. Labor and margin remain exact ratios.
  const perCookie = ceilDivide(
    costNumerator * marginBase,
    input.hours.denominator *
      (marginBase - input.margin.numerator) *
      input.ordered,
  );
  return {
    ordered: input.ordered,
    batches,
    baked: batches * input.yield,
    perCookie,
    perDozen: perCookie * 12n,
    total: perCookie * input.ordered,
  };
}
