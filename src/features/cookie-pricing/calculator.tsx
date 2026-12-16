"use client";

import { useRef, useState } from "react";
import { Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  calculatePricing,
  validatePricing,
  type PricingFields,
} from "./pricing";
import { formatQuantity, formatQuote, formatUsd } from "./quote";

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
    title: "Batch",
    fields: [
      { key: "ordered", label: "Quantity ordered", mode: "numeric" },
      { key: "yield", label: "Yield per batch", mode: "numeric" },
      {
        key: "ingredients",
        label: "Ingredient cost per batch ($)",
        mode: "decimal",
      },
    ],
  },
  {
    title: "Labor",
    fields: [
      { key: "hours", label: "Total labor time (hours)", mode: "decimal" },
      { key: "rate", label: "Hourly rate ($)", mode: "decimal" },
    ],
  },
  {
    title: "Packaging & margin",
    fields: [
      { key: "packaging", label: "Total packaging cost ($)", mode: "decimal" },
      { key: "margin", label: "Target margin (%)", mode: "decimal" },
    ],
  },
] as const;

export function CookieCalculator() {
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

  const validation = validatePricing(fields);
  const result = validation.ok ? calculatePricing(validation.values) : null;
  const quote = result ? formatQuote(result, pickup) : null;

  function resetCopyStatus() {
    copyVersion.current++;
    setCopyStatus("idle");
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
          <h2 id="order-details" className="mb-6 text-xl font-semibold">
            Order details
          </h2>
          <div className="grid gap-6">
            {groups.map(({ title, fields: groupFields }) => (
              <fieldset key={title} className="min-w-0">
                <legend className="mb-4 font-semibold">{title}</legend>
                <div className="grid gap-4 sm:grid-cols-2">
                  {groupFields.map(({ key, label, mode }) => {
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
                          {label}
                        </label>
                        <Input
                          id={id}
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
                            setFields({ ...fields, [key]: event.target.value });
                            resetCopyStatus();
                          }}
                        />
                        {error && (
                          <p
                            id={id + "-error"}
                            className="text-destructive text-sm/5"
                          >
                            {error}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </fieldset>
            ))}
            <fieldset className="min-w-0 border-t pt-4">
              <legend className="pr-2 text-sm/5 font-semibold">Optional</legend>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid min-w-0 gap-2">
                  <label htmlFor="order-name" className="text-sm/5 font-medium">
                    Order name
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
                    Pickup date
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
            Quote
          </h2>
          {result ? (
            <div className="grid min-w-0 gap-4 [overflow-wrap:anywhere]">
              {name.trim() && (
                <p className="text-muted-foreground text-sm/5">{name.trim()}</p>
              )}
              <dl className="grid gap-4 tabular-nums">
                <div>
                  <dt className="text-muted-foreground text-sm/5">
                    Order total
                  </dt>
                  <dd className="text-4xl/10 font-bold md:text-5xl/[3.25rem]">
                    {formatUsd(result.total)}
                  </dd>
                </div>
                <div className="grid grid-cols-2 gap-4 border-t pt-4">
                  <div>
                    <dt className="text-muted-foreground text-sm/5">
                      Per cookie
                    </dt>
                    <dd className="font-semibold">
                      {formatUsd(result.perCookie)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground text-sm/5">
                      Per dozen
                    </dt>
                    <dd className="font-semibold">
                      {formatUsd(result.perDozen)}
                    </dd>
                  </div>
                </div>
              </dl>
              <p className="text-muted-foreground text-sm/5 tabular-nums">
                {formatQuantity(result.batches) +
                  (result.batches === 1n ? " batch" : " batches") +
                  " · " +
                  formatQuantity(result.baked) +
                  " baked · " +
                  formatQuantity(result.ordered) +
                  " ordered"}
              </p>
            </div>
          ) : (
            <p className="text-muted-foreground text-sm/5">
              Fill in the order details to see your quote.
            </p>
          )}
          <Button
            type="button"
            disabled={!result}
            onClick={() => void copyQuote()}
            className="w-full"
          >
            <Copy aria-hidden="true" /> Copy quote
          </Button>
          <p
            role="status"
            className={copyStatus === "idle" ? "sr-only" : "text-sm/5"}
          >
            {copyStatus === "copied"
              ? "Quote copied."
              : copyStatus === "failed"
                ? "Couldn’t copy the quote. Select and copy the text below."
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
