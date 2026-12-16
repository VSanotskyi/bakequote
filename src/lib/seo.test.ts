import { describe, expect, it } from "vitest";
import {
  getIndexableOrigin,
  languageAlternates,
  localeUrl,
  makeRobots,
  makeSitemap,
} from "./seo";

const origin = "https://bakery-pricing.example";
const production = {
  enabled: "true",
  workersBuild: "1",
  branch: "main",
  origin,
};

describe("indexing policy", () => {
  it.each([
    {},
    { enabled: "false" },
    { workersBuild: "" },
    { branch: "feat/foo" },
    { branch: "refs/heads/main" },
    { origin: "" },
  ])("fails closed unless all build conditions are met (%j)", (override) => {
    expect(
      getIndexableOrigin(
        Object.keys(override).length
          ? { ...production, ...override }
          : override,
      ),
    ).toBeNull();
  });

  it.each([
    "http://bakery-pricing.example",
    "https://ovenbramble.account.workers.dev",
    "https://account.workers.dev",
    "https://preview.pages.dev",
    "https://www.localhost",
    "https://127.0.0.1",
    "https://[::1]",
    "https://bakery-pricing.example:8443",
    "https://bakery-pricing.example/uk/",
    "https://bakery-pricing.example/?ref=x",
    "https://bakery-pricing.example/#x",
    "https://user:secret@bakery-pricing.example",
    "not-a-url",
  ])("does not index %s", (value) => {
    expect(getIndexableOrigin({ ...production, origin: value })).toBeNull();
  });

  it("accepts a bare HTTPS origin with optional trailing slash", () => {
    expect(getIndexableOrigin(production)).toBe(origin);
    expect(getIndexableOrigin({ ...production, origin: origin + "/" })).toBe(
      origin,
    );
  });
});

describe("canonical routes", () => {
  it("has reciprocal language URLs with English as the default", () => {
    expect(languageAlternates(origin)).toEqual({
      en: origin + "/",
      uk: origin + "/uk/",
      es: origin + "/es/",
      fr: origin + "/fr/",
      de: origin + "/de/",
      "pt-BR": origin + "/pt-br/",
      "x-default": origin + "/",
    });
    expect(localeUrl(origin, "pt-br")).toBe(origin + "/pt-br/");
  });

  it("publishes only canonical routes and does not advertise preview sitemaps", () => {
    expect(makeSitemap(origin).map(({ url }) => url)).toEqual(
      ["", "uk/", "es/", "fr/", "de/", "pt-br/"].map(
        (path) => origin + "/" + path,
      ),
    );
    expect(makeSitemap(null)).toEqual([]);
    expect(makeRobots(origin)).toEqual({
      rules: { userAgent: "*", allow: "/" },
      sitemap: origin + "/sitemap.xml",
    });
    expect(makeRobots(null)).toEqual({ rules: { userAgent: "*", allow: "/" } });
  });
});
