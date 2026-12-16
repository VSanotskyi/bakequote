import type { PricingResult } from "./pricing";

const integers = new Intl.NumberFormat("en-US");
const dates = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "long",
  day: "numeric",
  timeZone: "UTC",
});

export function formatQuantity(value: bigint) {
  return integers.format(value);
}

export function formatUsd(cents: bigint) {
  return (
    "$" +
    formatQuantity(cents / 100n) +
    "." +
    String(cents % 100n).padStart(2, "0")
  );
}

export function formatQuote(result: PricingResult, pickup = "") {
  const units = result.ordered === 1n ? "cookie" : "cookies";
  const message =
    "Hi! The total for " +
    formatQuantity(result.ordered) +
    " decorated " +
    units +
    " is " +
    formatUsd(result.total) +
    ". Let me know if you’d like to go ahead with the order.";
  if (!pickup) return message;
  const date = new Date(pickup + "T00:00:00Z");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(pickup) || Number.isNaN(date.valueOf()))
    return message;
  return message + "\nPickup: " + dates.format(date) + ".";
}
