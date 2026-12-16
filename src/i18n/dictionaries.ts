import { cache } from "react";
import type { Locale, Messages } from "./locales";

const dictionaries = {
  en: () => import("./messages/en.json"),
  uk: () => import("./messages/uk.json"),
  es: () => import("./messages/es.json"),
  fr: () => import("./messages/fr.json"),
  de: () => import("./messages/de.json"),
  "pt-br": () => import("./messages/pt-br.json"),
} satisfies Record<Locale, () => Promise<{ default: Messages }>>;

export const getMessages = cache(
  async (locale: Locale) => (await dictionaries[locale]()).default,
);
