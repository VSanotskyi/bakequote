import type english from "./messages/en.json";

export const locales = {
  en: { label: "English", lang: "en", intl: "en-US", og: "en_US", href: "/" },
  uk: {
    label: "Українська",
    lang: "uk",
    intl: "uk-UA",
    og: "uk_UA",
    href: "/uk/",
  },
  es: {
    label: "Español",
    lang: "es",
    intl: "es-ES",
    og: "es_ES",
    href: "/es/",
  },
  fr: {
    label: "Français",
    lang: "fr",
    intl: "fr-FR",
    og: "fr_FR",
    href: "/fr/",
  },
  de: {
    label: "Deutsch",
    lang: "de",
    intl: "de-DE",
    og: "de_DE",
    href: "/de/",
  },
  "pt-br": {
    label: "Português (Brasil)",
    lang: "pt-BR",
    intl: "pt-BR",
    og: "pt_BR",
    href: "/pt-br/",
  },
} as const;

export type Locale = keyof typeof locales;
export type Messages = typeof english;

export const supportedLocales = Object.keys(locales) as Locale[];

export function isLocale(value: string): value is Locale {
  return Object.prototype.hasOwnProperty.call(locales, value);
}

export function interpolate(
  template: string,
  values: Readonly<Record<string, string>>,
) {
  return template.replace(
    /\{(\w+)\}/g,
    (placeholder, key: string) => values[key] ?? placeholder,
  );
}
