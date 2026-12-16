import { describe, expect, it } from "vitest";
import { parseRecipe, formatRecipe } from "./recipe-storage";

describe("recipe storage", () => {
  it("serializes only a version and canonical recipe fields", () => {
    const raw = formatRecipe({ yield: " 024 ", ingredients: " 12,50 " }, true);
    expect(raw).not.toBeNull();
    expect(JSON.parse(raw!)).toEqual({
      version: 1,
      yield: "24",
      ingredients: "12.50",
    });
    expect(parseRecipe(raw)).toEqual({ yield: "24", ingredients: "12.50" });
  });

  it.each([
    null,
    "{",
    "null",
    "[]",
    '{"version":2,"yield":"24","ingredients":"12"}',
    '{"version":1,"yield":24,"ingredients":"12"}',
    '{"version":1,"yield":"0","ingredients":"12"}',
    '{"version":1,"yield":"24","ingredients":"1,25"}',
    '{"version":1,"yield":"24","ingredients":"12.001"}',
    '{"version":1,"yield":"24","ingredients":"12","customer":"private"}',
  ])("ignores an invalid stored recipe: %s", (raw) => {
    expect(parseRecipe(raw)).toBeNull();
  });

  it("allows zero ingredient cost but not a zero yield", () => {
    expect(formatRecipe({ yield: "24", ingredients: ".0" })).not.toBeNull();
    expect(formatRecipe({ yield: "0", ingredients: "5" })).toBeNull();
  });
});
