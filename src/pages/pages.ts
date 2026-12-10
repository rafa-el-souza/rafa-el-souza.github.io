import { LANGUAGES, LOCALES } from "../content/site.ts";
import { keepWords } from "./html.ts";
import { landingPage } from "./landing.ts";
import { notFoundPage } from "./not-found.ts";

/**
 * Every page of the site, by its file in the build, with the template that
 * writes it (docs/design.md §6.2): the designed page at each language's
 * root, and the page of an unknown path, which the host also serves where
 * the preview was (decision 55). In each, a word with a hyphen inside is
 * kept on one line (decision 61).
 */
export const PAGES: Readonly<Record<string, () => string>> = {
  ...Object.fromEntries(
    LANGUAGES.map((language) => [
      `${LOCALES[language].path.slice(1)}index.html`,
      () => keepWords(landingPage(language)),
    ]),
  ),
  "404.html": () => keepWords(notFoundPage()),
};
