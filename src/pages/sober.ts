import { COPY } from "../content/copy.ts";
import {
  ADDRESSES,
  EMAIL,
  LANGUAGES,
  LANGUAGE_SEPARATOR,
  LOCALES,
  type Language,
} from "../content/site.ts";
import { STYLESHEET, findingTags, headStart, person } from "./head.ts";
import { escape, relativeHref } from "./html.ts";

/**
 * The language links: the three languages, each named in its own and
 * carrying its `lang`, each a link to the same page in that language, and
 * the current one, if any, marked. The separators of the copy's line are
 * drawn but not read aloud.
 */
export function languageLinks(
  href: (language: Language) => string,
  current?: Language,
): string {
  const names = COPY.pt.languages.split(LANGUAGE_SEPARATOR);
  const links = LANGUAGES.map((language, index) => {
    const name = names[index];
    if (name === undefined) {
      throw new Error(`the language line names no language ${language}`);
    }
    const { lang } = LOCALES[language];
    const marked = language === current ? ' aria-current="page"' : "";
    return `<a href="${escape(href(language))}" hreflang="${lang}" lang="${lang}"${marked}>${escape(name)}</a>`;
  });
  return links.join(
    `<span aria-hidden="true">${escape(LANGUAGE_SEPARATOR)}</span>`,
  );
}

/**
 * The sober page in one language (FR-24): the name, the role, one
 * sentence, the place, the links to the two live projects, GitHub, LinkedIn
 * and the e-mail address, and the links to the other languages. No script,
 * no animation, no web font; the browser's own colours in its own theme.
 */
export function soberPage(language: Language): string {
  const copy = COPY[language];
  const here = LOCALES[language].path;
  const links: [string, string][] = [
    [ADDRESSES.balcao, copy.links.balcao],
    [ADDRESSES.pendulum, copy.links.pendulum],
    [ADDRESSES.github, copy.links.github],
    [ADDRESSES.linkedin, copy.links.linkedin],
    [`mailto:${EMAIL}`, copy.links.email],
  ];
  return `<!doctype html>
<html lang="${LOCALES[language].lang}">
  <head>
    ${headStart()}
    <title>${escape(copy.title)}</title>
    ${findingTags(language, copy)}
    <link rel="stylesheet" href="${STYLESHEET}" />
    <script type="application/ld+json">${person(copy)}</script>
  </head>
  <body>
    <header>
      <nav>${languageLinks((each) => relativeHref(here, LOCALES[each].path), language)}</nav>
    </header>
    <main>
      <h1>${escape(copy.name)}</h1>
      <p>${escape(copy.role)}</p>
      <p>${escape(copy.sentence)}</p>
      <p>${escape(copy.place)}</p>
      <ul>
        ${links.map(([href, label]) => `<li><a href="${escape(href)}">${escape(label)}</a></li>`).join("\n        ")}
      </ul>
    </main>
  </body>
</html>
`;
}
