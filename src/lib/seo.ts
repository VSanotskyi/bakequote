import type { MetadataRoute } from "next";
import { locales, supportedLocales, type Locale } from "../i18n/locales";

type SeoEnvironment = {
  enabled?: string;
  workersBuild?: string;
  branch?: string;
  origin?: string;
};

export function getIndexableOrigin({
  enabled,
  workersBuild,
  branch,
  origin,
}: SeoEnvironment): string | null {
  if (
    enabled !== "true" ||
    workersBuild !== "1" ||
    branch !== "main" ||
    !origin
  ) {
    return null;
  }

  try {
    const url = new URL(origin);
    const hostname = url.hostname;
    if (
      url.protocol !== "https:" ||
      (origin !== url.origin && origin !== url.origin + "/") ||
      url.port ||
      !hostname.includes(".") ||
      !/[a-z]$/.test(hostname) ||
      /(?:^|\.)(?:workers\.dev|pages\.dev|localhost|local|test)$/.test(hostname)
    ) {
      return null;
    }
    return url.origin;
  } catch {
    return null;
  }
}

export function indexableOrigin() {
  return getIndexableOrigin({
    enabled: process.env.OVENBRAMBLE_INDEXING,
    origin: process.env.OVENBRAMBLE_SITE_URL,
    workersBuild: process.env.WORKERS_CI,
    branch: process.env.WORKERS_CI_BRANCH,
  });
}

export function localeUrl(origin: string, locale: Locale) {
  return new URL(locales[locale].href, origin).href;
}

export function languageAlternates(origin: string) {
  return Object.fromEntries([
    ...supportedLocales.map((locale) => [
      locales[locale].lang,
      localeUrl(origin, locale),
    ]),
    ["x-default", localeUrl(origin, "en")],
  ]);
}

export function makeRobots(origin: string | null): MetadataRoute.Robots {
  return {
    // Keep preview pages crawlable so robots can see their noindex tag.
    rules: { userAgent: "*", allow: "/" },
    ...(origin ? { sitemap: new URL("/sitemap.xml", origin).href } : {}),
  };
}

export function makeSitemap(origin: string | null): MetadataRoute.Sitemap {
  return origin
    ? supportedLocales.map((locale) => ({ url: localeUrl(origin, locale) }))
    : [];
}
