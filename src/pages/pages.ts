import { LANGUAGES, LOCALES, PREVIEW_PATH } from "../content/site.ts";
import { landingPage } from "./landing.ts";
import { notFoundPage } from "./not-found.ts";
import { soberPage } from "./sober.ts";

/**
 * Every page of the site, by its file in the build, with the template that
 * writes it (docs/design.md §6.2). Until launch the roots are the sober
 * page's, and the designed page is under the preview path (§8, §9).
 */
export const PAGES: Readonly<Record<string, () => string>> = {
  ...Object.fromEntries(
    LANGUAGES.flatMap((language) => {
      const file = `${LOCALES[language].path.slice(1)}index.html`;
      return [
        [file, () => soberPage(language)],
        [
          `${PREVIEW_PATH.slice(1)}${file}`,
          () => landingPage(language, PREVIEW_PATH),
        ],
      ];
    }),
  ),
  "404.html": notFoundPage,
};
