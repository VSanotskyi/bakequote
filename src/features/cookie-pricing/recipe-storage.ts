import { normalizeRecipeFields, type RecipeFields } from "./pricing";

const key = "ovenbramble:cookie-recipe";
const changedEvent = "ovenbramble:recipe-changed";

export function parseRecipe(raw: string | null): RecipeFields | null {
  if (raw === null || raw.length > 128) return null;
  try {
    const value: unknown = JSON.parse(raw);
    if (
      typeof value !== "object" ||
      value === null ||
      Object.keys(value).length !== 3 ||
      !("version" in value) ||
      value.version !== 1 ||
      !("yield" in value) ||
      typeof value.yield !== "string" ||
      !("ingredients" in value) ||
      typeof value.ingredients !== "string"
    )
      return null;
    return normalizeRecipeFields({
      yield: value.yield,
      ingredients: value.ingredients,
    });
  } catch {
    return null;
  }
}

export function formatRecipe(fields: RecipeFields, allowDecimalComma = false) {
  const recipe = normalizeRecipeFields(fields, allowDecimalComma);
  return recipe ? JSON.stringify({ version: 1, ...recipe }) : null;
}

export function getRecipeSnapshot() {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function getServerRecipeSnapshot() {
  return null;
}

export function subscribeRecipe(notify: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.key === null || event.key === key) notify();
  }
  window.addEventListener("storage", onStorage);
  window.addEventListener(changedEvent, notify);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(changedEvent, notify);
  };
}

export function saveRecipe(fields: RecipeFields) {
  const raw = formatRecipe(fields);
  if (raw === null) return false;
  try {
    window.localStorage.setItem(key, raw);
  } catch {
    return false;
  }
  window.dispatchEvent(new Event(changedEvent));
  return true;
}
