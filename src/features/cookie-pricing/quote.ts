import english from "@/i18n/messages/en.json";
import {
  interpolate,
  locales,
  type Locale,
  type Messages,
} from "@/i18n/locales";
import type { PricingResult } from "./pricing";

const numbers = new Map<Locale, Intl.NumberFormat>();
const currencies = new Map<Locale, Intl.NumberFormat>();
const dates = new Map<Locale, Intl.DateTimeFormat>();

export function formatQuantity(value: bigint, locale: Locale = "en") {
  let formatter = numbers.get(locale);
  if (!formatter) {
    formatter = new Intl.NumberFormat(locales[locale].intl);
    numbers.set(locale, formatter);
  }
  return formatter.format(value);
}

export function formatUsd(cents: bigint, locale: Locale = "en") {
  let formatter = currencies.get(locale);
  if (!formatter) {
    formatter = new Intl.NumberFormat(locales[locale].intl, {
      style: "currency",
      currency: "USD",
      currencyDisplay: locale === "en" ? "symbol" : "code",
    });
    currencies.set(locale, formatter);
  }
  const fraction = String(cents % 100n).padStart(2, "0");
  // Formatting the integer part as BigInt preserves precision at any size.
  return formatter
    .formatToParts(cents / 100n)
    .map((part) => (part.type === "fraction" ? fraction : part.value))
    .join("");
}

export function formatQuote(
  result: PricingResult,
  pickup = "",
  locale: Locale = "en",
  messages: Pick<Messages, "quoteOne" | "quoteMany" | "quotePickup"> = english,
) {
  const message = interpolate(
    result.ordered === 1n ? messages.quoteOne : messages.quoteMany,
    {
      count: formatQuantity(result.ordered, locale),
      total: formatUsd(result.total, locale),
    },
  );
  if (!/^\d{4}-\d{2}-\d{2}$/.test(pickup)) return message;
  const date = new Date(pickup + "T00:00:00Z");
  if (
    Number.isNaN(date.valueOf()) ||
    date.toISOString().slice(0, 10) !== pickup
  )
    return message;
  let formatter = dates.get(locale);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(locales[locale].intl, {
      year: "numeric",
      month: "long",
      day: "numeric",
      timeZone: "UTC",
    });
    dates.set(locale, formatter);
  }
  return (
    message +
    "\n" +
    interpolate(messages.quotePickup, { date: formatter.format(date) })
  );
}
