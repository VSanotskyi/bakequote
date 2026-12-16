"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { Copy } from "lucide-react";
import { interpolate, type Locale, type Messages } from "@/i18n/locales";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  calculatePricing,
  normalizeRecipeFields,
  validatePricing,
  type PricingFields,
} from "./pricing";
import { formatQuantity, formatQuote, formatUsd } from "./quote";

import {
  getRecipeSnapshot,
  getServerRecipeSnapshot,
  parseRecipe,
  saveRecipe,
  subscribeRecipe,
} from "./recipe-storage";

const example: PricingFields = {
  ordered: "60",
  yield: "24",
  ingredients: "12",
  hours: "3",
  rate: "24",
  packaging: "6",
  margin: "20",
};

const empty: PricingFields = {
  ordered: "",
  yield: "",
  ingredients: "",
  hours: "",
  rate: "",
  packaging: "",
  margin: "",
};

const groups = [
  {
    title: "batch",
    fields: [
      { key: "ordered", mode: "numeric" },
      { key: "yield", mode: "numeric" },
      {
        key: "ingredients",
        mode: "decimal",
      },
    ],
  },
  {
    title: "labor",
    fields: [
      { key: "hours", mode: "decimal" },
      { key: "rate", mode: "decimal" },
    ],
  },
  {
    title: "packagingMargin",
    fields: [
      { key: "packaging", mode: "decimal" },
      { key: "margin", mode: "decimal" },
    ],
  },
] as const;

export function CookieCalculator({
  locale,
  messages: t,
}: {
  locale: Locale;
  messages: Messages;
}) {
  const [fields, setFields] = useState(empty);
  const [touched, setTouched] = useState<
    Partial<Record<keyof PricingFields, true>>
  >({});
  const [name, setName] = useState("");
  const [pickup, setPickup] = useState("");
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "failed">(
    "idle",
  );
  const copyVersion = useRef(0);
  const quantityInput = useRef<HTMLInputElement>(null);
  const [isExample, setIsExample] = useState(false);
  const [recipeStatus, setRecipeStatus] = useState<
    "recipeSaved" | "recipeSaveFailed" | "recipeRestored" | null
  >(null);
  const storedRecipe = parseRecipe(
    useSyncExternalStore(
      subscribeRecipe,
      getRecipeSnapshot,
      getServerRecipeSnapshot,
    ),
  );
  const recipe = normalizeRecipeFields(fields, locale !== "en");

  const validation = validatePricing(fields, locale !== "en");
  const result = validation.ok ? calculatePricing(validation.values) : null;
  const quote = result ? formatQuote(result, pickup, locale, t) : null;

  function resetCopyStatus() {
    copyVersion.current++;
    setCopyStatus("idle");
  }

  function toggleExample() {
    if (
      !isExample &&
      (Object.values(fields).some((value) => value.trim()) || name || pickup) &&
      !window.confirm(t.replaceWithExample)
    )
      return;

    setFields(isExample ? empty : example);
    setIsExample(!isExample);
    setTouched({});
    setName("");
    setPickup("");
    setRecipeStatus(null);
    resetCopyStatus();
    if (isExample) quantityInput.current?.focus();
  }

  function restoreRecipe() {
    if (!storedRecipe) return;
    setFields((previous) => ({ ...previous, ...storedRecipe }));
    setRecipeStatus("recipeRestored");
    resetCopyStatus();
  }

  async function copyQuote() {
    if (quote === null) return;
    const version = ++copyVersion.current;
    try {
      await navigator.clipboard.writeText(quote);
      if (version === copyVersion.current) setCopyStatus("copied");
    } catch {
      if (version === copyVersion.current) setCopyStatus("failed");
    }
  }

  return (
    <div className="grid items-start gap-6 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <Card className="min-w-0 p-4 md:p-6">
        <form
          aria-labelledby="order-details"
          noValidate
          onSubmit={(event) => event.preventDefault()}
        >
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <h2 id="order-details" className="text-xl font-semibold">
              {t.orderDetails}
            </h2>
            <Button type="button" variant="outline" onClick={toggleExample}>
              {isExample ? t.clearExample : t.tryExample}
            </Button>
          </div>
          <div className="grid gap-6">
            {groups.map(({ title, fields: groupFields }) => (
              <fieldset key={title} className="min-w-0">
                <legend className="mb-4 font-semibold">{t[title]}</legend>
                <div className="grid gap-4 sm:grid-cols-2">
                  {groupFields.map(({ key, mode }) => {
                    const id = "pricing-" + key;
                    const error =
                      touched[key] && !validation.ok
                        ? validation.errors[key]
                        : undefined;
                    return (
                      <div
                        key={key}
                        className="grid min-w-0 content-start gap-2"
                      >
                        <label htmlFor={id} className="text-sm/5 font-medium">
                          {t[key]}
                        </label>
                        <Input
                          id={id}
                          ref={key === "ordered" ? quantityInput : undefined}
                          required
                          inputMode={mode}
                          autoComplete="off"
                          maxLength={16}
                          value={fields[key]}
                          aria-invalid={error ? true : undefined}
                          aria-describedby={error ? id + "-error" : undefined}
                          onBlur={() =>
                            setTouched((previous) => ({
                              ...previous,
                              [key]: true,
                            }))
                          }
                          onChange={(event) => {
                            const value = event.target.value;
                            setFields((previous) => ({
                              ...previous,
                              [key]: value,
                            }));
                            setRecipeStatus(null);
                            resetCopyStatus();
                          }}
                        />
                        {error && (
                          <p
                            id={id + "-error"}
                            className="text-destructive text-sm/5"
                          >
                            {t[error]}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
                {title === "batch" && (
                  <div className="mt-4">
                    <div className="flex flex-wrap gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        disabled={!recipe || isExample}
                        onClick={() => {
                          if (recipe) {
                            setRecipeStatus(
                              saveRecipe(recipe)
                                ? "recipeSaved"
                                : "recipeSaveFailed",
                            );
                          }
                        }}
                      >
                        {t.saveRecipe}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        disabled={!storedRecipe || isExample}
                        onClick={restoreRecipe}
                      >
                        {t.useRecipe}
                      </Button>
                    </div>
                    <p className="text-muted-foreground mt-2 text-sm/5">
                      {t.recipeHint}
                    </p>
                    <p
                      className={recipeStatus ? "mt-2 text-sm/5" : "sr-only"}
                      aria-live="polite"
                    >
                      {recipeStatus ? t[recipeStatus] : ""}
                    </p>
                  </div>
                )}
              </fieldset>
            ))}
            <fieldset className="min-w-0 border-t pt-4">
              <legend className="pr-2 text-sm/5 font-semibold">
                {t.optional}
              </legend>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid min-w-0 gap-2">
                  <label htmlFor="order-name" className="text-sm/5 font-medium">
                    {t.orderName}
                  </label>
                  <Input
                    id="order-name"
                    value={name}
                    maxLength={80}
                    onChange={(event) => setName(event.target.value)}
                  />
                </div>
                <div className="grid min-w-0 gap-2">
                  <label
                    htmlFor="pickup-date"
                    className="text-sm/5 font-medium"
                  >
                    {t.pickupDate}
                  </label>
                  <Input
                    id="pickup-date"
                    type="date"
                    value={pickup}
                    onChange={(event) => {
                      setPickup(event.target.value);
                      resetCopyStatus();
                    }}
                  />
                </div>
              </div>
            </fieldset>
          </div>
        </form>
      </Card>

      <section aria-labelledby="quote-heading" className="min-w-0">
        <Card className="bg-quote-surface grid min-w-0 gap-4 p-4 md:p-6">
          <h2 id="quote-heading" className="text-xl font-semibold">
            {t.quote}
          </h2>
          <p
            className={
              isExample ? "text-muted-foreground text-sm/5" : "sr-only"
            }
            aria-live="polite"
          >
            {isExample ? t.exampleActive : ""}
          </p>
          {result ? (
            <div className="grid min-w-0 gap-4 [overflow-wrap:anywhere]">
              {name.trim() && (
                <p className="text-muted-foreground text-sm/5">{name.trim()}</p>
              )}
              <dl className="grid gap-4 tabular-nums">
                <div>
                  <dt className="text-muted-foreground text-sm/5">
                    {t.orderTotal}
                  </dt>
                  <dd className="text-4xl/10 font-bold md:text-5xl/[3.25rem]">
                    {formatUsd(result.total, locale)}
                  </dd>
                </div>
                <div className="grid grid-cols-2 gap-4 border-t pt-4">
                  <div>
                    <dt className="text-muted-foreground text-sm/5">
                      {t.perCookie}
                    </dt>
                    <dd className="font-semibold">
                      {formatUsd(result.perCookie, locale)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground text-sm/5">
                      {t.perDozen}
                    </dt>
                    <dd className="font-semibold">
                      {formatUsd(result.perDozen, locale)}
                    </dd>
                  </div>
                </div>
              </dl>
              <p className="text-muted-foreground text-sm/5 tabular-nums">
                {interpolate(
                  result.batches === 1n ? t.productionOne : t.productionMany,
                  {
                    batches: formatQuantity(result.batches, locale),
                    baked: formatQuantity(result.baked, locale),
                    ordered: formatQuantity(result.ordered, locale),
                  },
                )}
              </p>
            </div>
          ) : (
            <p className="text-muted-foreground text-sm/5">{t.emptyQuote}</p>
          )}
          <Button
            type="button"
            disabled={!result}
            onClick={() => void copyQuote()}
            className="w-full py-2"
          >
            <Copy aria-hidden="true" /> {t.copyQuote}
          </Button>
          <p
            role="status"
            className={copyStatus === "idle" ? "sr-only" : "text-sm/5"}
          >
            {copyStatus === "copied"
              ? t.copied
              : copyStatus === "failed"
                ? t.copyFailed
                : ""}
          </p>
          {copyStatus === "failed" && (
            <p className="rounded-lg bg-card p-3 text-sm/5 whitespace-pre-wrap [overflow-wrap:anywhere]">
              {quote}
            </p>
          )}
        </Card>
      </section>
    </div>
  );
}
