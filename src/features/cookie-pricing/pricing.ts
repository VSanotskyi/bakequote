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
export type PricingErrors = Partial<Record<PricingKey, string>>;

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

export function validatePricing(fields: PricingFields): Validation {
  const ordered = positiveCount(fields.ordered);
  const yieldPerBatch = positiveCount(fields.yield);
  const ingredients = cents(fields.ingredients);
  const hours = decimal(fields.hours, 15);
  const rate = cents(fields.rate);
  const packaging = cents(fields.packaging);
  const margin = decimal(fields.margin, 15);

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
  if (ordered === null)
    errors.ordered = "Enter a positive whole number of cookies.";
  if (yieldPerBatch === null)
    errors.yield = "Enter a positive whole number per batch.";
  if (ingredients === null)
    errors.ingredients = "Enter a dollar amount with up to two decimal places.";
  if (hours === null) errors.hours = "Enter the total hours, such as 2.5.";
  if (rate === null)
    errors.rate = "Enter a dollar amount with up to two decimal places.";
  if (packaging === null)
    errors.packaging = "Enter a dollar amount with up to two decimal places.";
  if (margin === null || margin.numerator >= 100n * margin.denominator)
    errors.margin = "Enter a margin from 0% to less than 100%.";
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
