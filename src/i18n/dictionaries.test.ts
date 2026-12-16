import { expect, it } from "vitest";
import { getMessages } from "./dictionaries";
import { supportedLocales, type Messages } from "./locales";

function placeholders(message: string) {
  return [...message.matchAll(/\{\w+\}/g)].map(([token]) => token).sort();
}

for (const locale of supportedLocales) {
  it(
    "has a complete dictionary and matching placeholders for " + locale,
    async () => {
      const english = await getMessages("en");
      const messages = await getMessages(locale);
      expect(Object.keys(messages).sort()).toEqual(Object.keys(english).sort());
      for (const key of Object.keys(english) as (keyof Messages)[]) {
        expect(messages[key].trim()).not.toBe("");
        expect(placeholders(messages[key]), key).toEqual(
          placeholders(english[key]),
        );
      }
    },
  );
}
