import { PAGE_COPY } from "../content/page/copy.ts";
import { LANGUAGES, LOCALES } from "../content/site.ts";
import {
  FAVICON_TAGS,
  NOT_FOUND_POLICY,
  PAGE_STYLESHEET,
  headStart,
} from "./head.ts";
import { escape } from "./html.ts";

/**
 * The page GitHub Pages serves at any unknown path (FR-21): one static page
 * in the three languages at once, a line in each and a link to that
 * language's root, drawn with the designed page's stylesheet in both
 * themes, and with no script. The host serves it at any depth, so its
 * links start from the root, and the build writes the addresses of its
 * stylesheet and icons from the root too (vite.config.ts). Its heading is
 * the name; its title is its own, in the language the document declares
 * (decision 39).
 */
export function notFoundPage(): string {
  const { name } = PAGE_COPY.pt.site;
  const { title } = PAGE_COPY.pt.notFound;
  const lines = LANGUAGES.map((language) => {
    const { lang, path } = LOCALES[language];
    const { line, link } = PAGE_COPY[language].notFound;
    return `<li lang="${lang}">
          <p>${escape(line)}</p>
          <a href="${path}" hreflang="${lang}">${escape(link)}</a>
        </li>`;
  }).join("\n        ");
  return `<!doctype html>
<html lang="${LOCALES.pt.lang}">
  <head>
    ${headStart(NOT_FOUND_POLICY)}
    <title>${escape(title)}</title>
    ${FAVICON_TAGS}
    <link rel="stylesheet" href="${PAGE_STYLESHEET}" />
  </head>
  <body>
    <main class="missing">
      <h1>${escape(name)}</h1>
      <ul role="list">
        ${lines}
      </ul>
    </main>
  </body>
</html>
`;
}
