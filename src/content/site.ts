/**
 * What the pages need that is data and not prose (docs/design.md §6.3): the
 * site's own address, the languages and their codes, where the links lead,
 * and the city and country of the structured data.
 */

/**
 * The site's address. Canonical, alternate and preview-image addresses are
 * absolute and always name the final addresses (§6.2), wherever the build
 * is served.
 */
export const ORIGIN = "https://rafasouza.dev.br";

export const LANGUAGES = ["pt", "en", "es"] as const;
export type Language = (typeof LANGUAGES)[number];

interface Locale {
  /** The page's `lang`, and its `hreflang` in the alternates. */
  readonly lang: string;
  /**
   * Open Graph's locale, which takes a language and a country. The English
   * copy spells as in Britain; `es_LA` is the code Facebook, the protocol's
   * author, uses for Latin American Spanish, which the Spanish copy is.
   */
  readonly ogLocale: string;
  /** The path of the language's root (FR-11). */
  readonly path: string;
}

export const LOCALES: Readonly<Record<Language, Locale>> = {
  pt: { lang: "pt-BR", ogLocale: "pt_BR", path: "/" },
  en: { lang: "en", ogLocale: "en_GB", path: "/en/" },
  es: { lang: "es", ogLocale: "es_LA", path: "/es/" },
};

/** The page for a reader whose language is none of the three: `x-default` (FR-20). */
export const DEFAULT_LANGUAGE: Language = "en";

/** How the language links are separated on one line, in the copy as on the page. */
export const LANGUAGE_SEPARATOR = " · ";

/** Where the sober page's links lead. */
export const ADDRESSES = {
  balcao: "https://balcao.rafasouza.dev.br",
  pendulum: "https://pendulum.rafasouza.dev.br/",
  github: "https://github.com/rafa-el-souza",
  linkedin: "https://www.linkedin.com/in/rafa-el-souza",
} as const;

export const EMAIL = "rafasouza.dev@pm.me";

/** The profiles that are the same person, for the structured data (FR-20). */
export const SAME_AS = [ADDRESSES.github, ADDRESSES.linkedin] as const;

/** Where he is, for the structured data (FR-20): the city, and the country's ISO code. */
export const PLACE = { city: "Belo Horizonte", country: "BR" } as const;

/** The absolute address of a language's root. */
export function rootUrl(language: Language): string {
  return `${ORIGIN}${LOCALES[language].path}`;
}

/** The absolute address of a language's preview image (FR-19), 1200 × 630. */
export function shareImageUrl(language: Language): string {
  return `${ORIGIN}/og/${language}.png`;
}

/** The preview image's size, in pixels. */
export const SHARE_IMAGE = { width: 1200, height: 630 } as const;

/**
 * Where the designed page is published before launch (docs/design.md §8,
 * §9): marked `noindex` and outside the sitemap, while the root serves the
 * sober page.
 */
export const PREVIEW_PATH = "/preview/";

/** The language links as the header shows them; the languages' names are their titles. */
export const SHORT_NAMES: Readonly<Record<Language, string>> = {
  pt: "PT",
  en: "EN",
  es: "ES",
};

/** Each language's own name, in that language. */
export const LANGUAGE_NAMES: Readonly<Record<Language, string>> = {
  pt: "Português",
  en: "English",
  es: "Español",
};

/** The six sections, in the page's order (FR-01). */
export const SECTIONS = [
  "opening",
  "balcao",
  "pendulum",
  "method",
  "path",
  "contact",
] as const;
export type Section = (typeof SECTIONS)[number];

/** The fragment of each section in each language (FR-04). */
export const FRAGMENTS: Readonly<
  Record<Section, Readonly<Record<Language, string>>>
> = {
  opening: { pt: "abertura", en: "opening", es: "apertura" },
  balcao: { pt: "balcao", en: "balcao", es: "balcao" },
  pendulum: { pt: "pendulum", en: "pendulum", es: "pendulum" },
  method: { pt: "como-trabalho", en: "how-i-work", es: "como-trabajo" },
  path: { pt: "trajetoria", en: "path", es: "trayectoria" },
  contact: { pt: "contato", en: "contact", es: "contacto" },
};

const GITHUB = "https://github.com/rafa-el-souza";

/** Where the designed page's links lead. */
export const LINKS = {
  balcao: {
    demo: ADDRESSES.balcao,
    code: `${GITHUB}/balcao`,
    design: `${GITHUB}/balcao/blob/main/docs/design.md`,
  },
  pendulum: {
    open: ADDRESSES.pendulum,
    code: `${GITHUB}/pendulum`,
    check: `${GITHUB}/pendulum/tree/main/physics`,
  },
  /** The evidence of each practice, in the copy's order. */
  practices: [
    `${GITHUB}/balcao/blob/main/docs/design.md`,
    `${GITHUB}/balcao/tree/main/docs/adr`,
    `${GITHUB}/balcao/blob/main/docs/adr/0013-review-policy-own-finder-verifier-reach-triage.md`,
    `${GITHUB}/balcao/blob/main/evals/scorecard.md`,
  ],
  /** This site's repository. */
  source: `${GITHUB}/rafa-el-souza.github.io`,
} as const;

/**
 * The live piece the facade frames when the reader asks for it (FR-15,
 * decision 24): Pendulum's own site, whose origin is the only one the
 * designed page may frame (S-3).
 */
export const PIECE = ADDRESSES.pendulum;

/** A word of a line of copy that is a link, and where it leads. */
export interface InlineLink {
  readonly text: string;
  readonly href: string;
}

/** The links inside each open-source line of the Path, in the copy's order. */
export const OPEN_SOURCE_LINKS: readonly (readonly InlineLink[])[] = [
  [{ text: "#15451", href: "https://github.com/rubocop/rubocop/pull/15451" }],
  [
    { text: "sandbox-ai", href: `${GITHUB}/sandbox-ai` },
    { text: "vmlease", href: `${GITHUB}/vmlease` },
    { text: "vmseed", href: `${GITHUB}/vmseed` },
  ],
];

/** The languages the CV exists in (FR-18). */
export type CvLanguage = "pt" | "en";

/**
 * The CV files, served from this site; their addresses never change (FR-18).
 * Until the author's files arrive, each is a blank one-page placeholder,
 * which a unit test refuses at launch (docs/design.md §9).
 */
export const CV_FILES: Readonly<Record<CvLanguage, string>> = {
  pt: "/cv/rafa-souza-cv-pt.pdf",
  en: "/cv/rafa-souza-cv-en.pdf",
};

/** The kind of file a CV is, which every link to one declares, with the file's language. */
export const CV_TYPE = "application/pdf";

/**
 * Which CV each page offers: its own language's, and the other one. The
 * Spanish page offers the English file (OD-5).
 */
export const CV_OFFER: Readonly<
  Record<Language, { readonly own: CvLanguage; readonly other: CvLanguage }>
> = {
  pt: { own: "pt", other: "en" },
  en: { own: "en", other: "pt" },
  es: { own: "en", other: "pt" },
};
