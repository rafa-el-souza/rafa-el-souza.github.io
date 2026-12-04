import {
  FRAGMENTS,
  LANGUAGES,
  LOCALES,
  SECTIONS,
  type Language,
  type Section,
} from "../content/site.ts";

/** The section an address's fragment names in a language, if it names one (FR-04). */
export function sectionNamed(
  hash: string,
  language: Language,
): Section | undefined {
  let fragment: string;
  try {
    fragment = decodeURIComponent(hash.replace(/^#/, ""));
  } catch {
    return undefined;
  }
  return SECTIONS.find((section) => FRAGMENTS[section][language] === fragment);
}

/**
 * A language link's address with a section's fragment in that link's
 * language, or with no fragment at all when no section is named, so that
 * the link then leads to the top of the page, as it does without a script.
 */
export function carried(
  href: string,
  section: Section | undefined,
  language: Language,
): string {
  const [bare = ""] = href.split("#");
  return section === undefined
    ? bare
    : `${bare}#${FRAGMENTS[section][language]}`;
}

/** The language whose code (a `lang` or `hreflang`) this is, if any of the three. */
export function languageOf(code: string): Language | undefined {
  return LANGUAGES.find((language) => LOCALES[language].lang === code);
}

/**
 * The section's fragment carried onto the language links (FR-12, J3): when
 * the address names a section, each language link leads to that section in
 * its language. It follows the address, never the scroll (FR-04), and is
 * redone whenever the fragment changes. Nothing is stored. Without this
 * module the links lead to the top of each page (FR-07).
 */
export function carryFragment(document: Document): void {
  const here = languageOf(document.documentElement.lang);
  if (here === undefined) return;
  const links = [
    ...document.querySelectorAll<HTMLAnchorElement>(
      "nav.languages a[hreflang]",
    ),
  ];
  const update = () => {
    const section = sectionNamed(window.location.hash, here);
    for (const link of links) {
      const language = languageOf(link.hreflang);
      const href = link.getAttribute("href");
      if (language === undefined || href === null) continue;
      link.setAttribute("href", carried(href, section, language));
    }
  };
  update();
  window.addEventListener("hashchange", update);
}
