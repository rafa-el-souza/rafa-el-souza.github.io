/**
 * The copy of the designed page (docs/design.md §6.3): every string a
 * visitor reads on it, in one module per language over this one type, so
 * that a key missing from a language fails the type check (FR-11). The
 * author supplies and approves the text; it is kept in the modules exactly
 * as approved, and the pages never write or reword any (FR-16).
 */

/** A figure of a project: its value and what it counts. Its date is its section's `asOf`. */
export interface Figure {
  readonly value: string;
  readonly label: string;
}

/**
 * One of the Opening's three facts: the sentence, and the words it opens
 * with, which stand as its heading where the facts are set in columns.
 */
export interface Fact {
  readonly text: string;
  /** The first words of `text`, exactly as it has them. */
  readonly lead: string;
}

/** One stretch of the path: its period, what it was, and a line where there is one. */
export interface PathEntry {
  readonly period: string;
  readonly heading: string;
  readonly line?: string;
}

/** What a project section holds (FR-01, FR-15). */
interface Project {
  readonly title: string;
  /** What it is, in one sentence. */
  readonly sentence: string;
  /** What to look at. */
  readonly look: string;
  readonly figures: readonly Figure[];
  /** The date on which the figures were true, as the page shows it. */
  readonly asOf: string;
  /** The stack, in one line. */
  readonly stack: string;
  /** The visual's alternative text. */
  readonly alt: string;
}

export interface PageCopy {
  readonly site: {
    readonly name: string;
    readonly role: string;
    readonly stack: string;
    /** The document's title, in search results and link previews. */
    readonly title: string;
    /** The meta description, in search results and link previews. */
    readonly description: string;
  };
  readonly header: {
    /** The first Tab stop: the link that skips to the content. */
    readonly skip: string;
    /** The name of the language links, for assistive technology. */
    readonly language: string;
    readonly cv: string;
  };
  readonly opening: {
    /** The page's heading. */
    readonly sentence: string;
    readonly facts: readonly [Fact, Fact, Fact];
    /** The city and the time zone. */
    readonly place: string;
    readonly availability: string;
    /** The date of the availability line, as the page shows it. */
    readonly asOf: string;
    readonly actions: {
      readonly cv: string;
      readonly email: string;
      readonly linkedin: string;
      readonly github: string;
    };
    /** The name of the block of facts and actions, for assistive technology. */
    readonly summary: string;
  };
  readonly balcao: Project & {
    /** That the pharmacy is fictional and the site a demo: the capture's caption. */
    readonly note: string;
    readonly actions: {
      readonly demo: string;
      readonly code: string;
      readonly design: string;
    };
  };
  readonly pendulum: Project & {
    readonly actions: {
      readonly open: string;
      readonly code: string;
      readonly check: string;
    };
    /**
     * The words of the three controls: the one that starts the live piece,
     * the invitation shown on it, which is also its name (decision 34); the
     * one that stops the recording, a name for assistive technology only;
     * and the one that closes the live piece, shown on it.
     */
    readonly play: string;
    readonly stop: string;
    readonly close: string;
  };
  readonly path: {
    readonly title: string;
    readonly sentence: string;
    readonly entries: readonly PathEntry[];
    readonly open: {
      readonly title: string;
      /** One line each; the words that are links are named in `site.ts`. */
      readonly items: readonly string[];
    };
  };
  readonly contact: {
    readonly title: string;
    readonly sentence: string;
    /** The copy control beside the address: its name, and what it says once it has copied. */
    readonly email: {
      readonly copy: string;
      readonly copied: string;
    };
    readonly cv: {
      /** The CV in the page's language, or the one the page offers in its place. */
      readonly own: string;
      readonly other: string;
    };
    /** The languages he speaks. */
    readonly languages: string;
    readonly colophon: string;
    /** The link to this site's repository. */
    readonly source: string;
    readonly privacy: string;
    readonly licence: string;
  };
  /**
   * The page of an unknown address (FR-21): one page in the three languages
   * at once, a line and a link in each. A document has one title, so the
   * page shows the title of the language it declares, Portuguese
   * (decision 39); each language holds its own, as every string here.
   */
  readonly notFound: {
    readonly title: string;
    readonly line: string;
    readonly link: string;
  };
}

/**
 * The character budgets (FR-16, decision 22): only the strings the layout
 * breaks without one. A key is a path into the copy; `*` stands for any
 * one step. A string over its budget, in any language, fails the tests.
 */
export const BUDGETS: Readonly<Record<string, number>> = {
  "opening.sentence": 160,
  "opening.facts.*.lead": 24,
  "header.cv": 10,
  "opening.actions.cv": 24,
  "opening.actions.email": 10,
  "opening.actions.linkedin": 10,
  "opening.actions.github": 10,
  "balcao.figures.*.value": 8,
  "balcao.figures.*.label": 56,
  "balcao.actions.demo": 28,
  "balcao.actions.code": 12,
  "balcao.actions.design": 22,
  "pendulum.figures.*.value": 8,
  "pendulum.figures.*.label": 56,
  "pendulum.actions.open": 28,
  "pendulum.actions.code": 12,
  "pendulum.actions.check": 28,
  "contact.cv.own": 36,
  "contact.cv.other": 36,
};

/** How many figures a project section shows at most (FR-01). */
export const MOST_FIGURES = { balcao: 4, pendulum: 3 } as const;
