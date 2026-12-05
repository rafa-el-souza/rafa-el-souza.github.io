import { LANGUAGES, LOCALES, type Language } from "../src/content/site.ts";

/** A language's root, relative to the server under test. */
export function root(language: Language): string {
  return `.${LOCALES[language].path}`;
}

/** A path no page has, a few directories deep. */
export const UNKNOWN_PATH = "./no/such/page";

/** Every page a visitor can reach: the three roots and the page of an unknown path. */
export const WALK = [...LANGUAGES.map(root), UNKNOWN_PATH];
