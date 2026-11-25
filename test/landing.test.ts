import { describe, expect, test } from "vitest";

import { PAGE_COPY } from "../src/content/page/copy.ts";
import {
  FRAGMENTS,
  LANGUAGES,
  LOCALES,
  PREVIEW_PATH,
  SECTIONS,
  rootUrl,
} from "../src/content/site.ts";
import {
  built,
  landingPage,
  meta,
  occurrences,
  tags,
  text,
  texts,
} from "./built.ts";

// The designed page as the build writes it, read without a browser: what
// each language's document holds and in which order. How it looks is judged
// by looking, and how it behaves by the journeys (docs/design.md §3).

describe.each(LANGUAGES)("the designed page in %s", (language) => {
  const html = landingPage(language);
  const copy = PAGE_COPY[language];

  test("FR-11 the page declares its own language, and its title", () => {
    expect(tags(html, "html")[0]?.lang).toBe(LOCALES[language].lang);
    expect(text(html, "title")).toBe(copy.site.title);
  });

  test("FR-01 the six sections, in order, each with its own address (FR-04)", () => {
    const ids = tags(html, "section").map((section) => section.id);
    expect(ids).toEqual(SECTIONS.map((each) => FRAGMENTS[each][language]));
  });

  test("FR-01 exactly one h1, the Opening's sentence, and a heading for every other section", () => {
    expect(texts(html, "h1")).toEqual([copy.opening.sentence]);
    expect(texts(html, "h2")).toEqual([
      copy.balcao.title,
      copy.pendulum.title,
      copy.method.title,
      copy.path.title,
      copy.contact.title,
    ]);
  });

  test("FR-05 the block of facts and actions exists once: each fact, the availability line and each action", () => {
    // a fact's words are in three elements; read as text they are the sentence
    const read = html.replaceAll(/<[^>]+>/g, "");
    for (const once of [
      ...copy.opening.facts.map(({ text }) => text),
      copy.opening.availability,
      copy.opening.actions.cv,
    ]) {
      expect(occurrences(read, once), once).toBe(1);
    }
    expect(tags(html, "aside")).toHaveLength(1);
  });

  test("FR-05 the first link skips to the content, and the current language is marked", () => {
    const [first] = tags(html, "a");
    expect(first?.href).toBe(`#${FRAGMENTS.opening[language]}`);
    const current = tags(html, "a").filter(
      (link) => link["aria-current"] === "page",
    );
    expect(current.map((link) => link.hreflang)).toEqual([
      LOCALES[language].lang,
    ]);
  });

  test("FR-07 the document is complete without a script: every string of the copy that is shown is in it", () => {
    const shown = [
      copy.site.name,
      copy.site.role,
      copy.site.stack,
      copy.opening.sentence,
      copy.opening.place,
      copy.balcao.sentence,
      copy.balcao.look,
      copy.balcao.note,
      copy.balcao.asOf,
      copy.balcao.stack,
      ...copy.balcao.figures.flatMap(({ value, label }) => [value, label]),
      copy.pendulum.sentence,
      copy.pendulum.look,
      copy.pendulum.asOf,
      copy.pendulum.stack,
      ...copy.pendulum.figures.flatMap(({ value, label }) => [value, label]),
      copy.method.sentence,
      ...copy.method.practices.flatMap(({ name, line }) => [name, line]),
      copy.path.sentence,
      ...copy.path.entries.flatMap(({ period, heading, line }) =>
        line === undefined ? [period, heading] : [period, heading, line],
      ),
      copy.path.open.title,
      copy.contact.sentence,
      copy.contact.languages,
      copy.contact.colophon,
      copy.contact.privacy,
      copy.contact.licence,
    ];
    for (const each of shown) {
      expect(occurrences(html, each), each).toBeGreaterThanOrEqual(1);
    }
  });

  test("FR-07 the controls that need a script are in the HTML hidden, and the one script is the site's own bundle", () => {
    const buttons = tags(html, "button");
    expect(buttons.map((button) => button.class)).toEqual([
      "play",
      "stop",
      "close",
      "copy",
    ]);
    for (const button of buttons) expect(button).toHaveProperty("hidden");
    const scripts = tags(html, "script").map(({ type, src }) => [
      type,
      src !== undefined,
    ]);
    expect(scripts).toHaveLength(2);
    expect(scripts).toEqual(
      expect.arrayContaining([
        ["module", true],
        ["application/ld+json", false],
      ]),
    );
  });

  test("FR-07 FR-15 the HTML names neither Pendulum's recording nor its poster: without a script neither is asked for, and the still is the recording's last frame", () => {
    expect(html).not.toMatch(/<video|<source|\.mp4/);
    expect(html).not.toContain("pendulum-start-first");
    const still = tags(html, "img").find(
      (image) => image.alt === copy.pendulum.alt,
    );
    expect(still?.src).toMatch(/pendulum-start-last-960-[\w-]+\.webp$/);
    expect(still?.srcset).toMatch(
      /pendulum-start-last-1280-[\w-]+\.webp 1280w$/,
    );
  });

  test("FR-22 every link to the site's own files carries its whole address, for paper", () => {
    const relative = tags(html, "a").filter(
      (link) => !/^(?:[a-z][a-z0-9+.-]*:|#)/i.test(link.href ?? ""),
    );
    expect(relative.length).toBeGreaterThan(0);
    for (const link of relative) {
      expect(link["data-address"], link.href).toMatch(/^https:\/\//);
    }
  });

  test("FR-15 each project's figures carry their date, and each picture its size and its text", () => {
    const dates = [...html.matchAll(/<p class="small as-of">([^<]*)<\/p>/g)];
    expect(dates.map(([, date]) => date)).toEqual([
      copy.balcao.asOf,
      copy.pendulum.asOf,
    ]);
    const images = tags(html, "img");
    expect(images.map((image) => image.alt)).toEqual([
      copy.balcao.alt,
      copy.pendulum.alt,
    ]);
    for (const image of images) {
      expect(Number(image.width)).toBeGreaterThan(0);
      expect(Number(image.height)).toBeGreaterThan(0);
      expect(image.loading).toBe("lazy");
    }
  });

  test("FR-16 every link out is https, and the only other schemes are the page's own and mailto", () => {
    const outside = tags(html, "a")
      .map((link) => link.href ?? "")
      .filter((href) => /^[a-z][a-z0-9+.-]*:/i.test(href));
    expect(outside.length).toBeGreaterThan(10);
    for (const href of outside) expect(href).toMatch(/^(https:\/\/|mailto:)/);
  });

  test("FR-20 before launch the designed page is kept out of search, and names the final addresses", () => {
    expect(meta(html, "name", "robots")).toEqual(["noindex"]);
    const canonical = tags(html, "link").filter(
      (link) => link.rel === "canonical",
    );
    expect(canonical.map((link) => link.href)).toEqual([rootUrl(language)]);
  });
});

test("the favicon follows the browser's theme, inverted against it, and has its two fallbacks", () => {
  const svg = built("favicon.svg");
  expect(svg).toMatch(/prefers-color-scheme:\s*dark/);
  // the tile is the page's ink and the letters its ground, in each theme
  expect(svg).toContain(".tile{fill:#231f1e}.letters{fill:#fbf9f6}");
  expect(svg).toContain(".tile{fill:#f3eeea}.letters{fill:#141111}");
  for (const language of LANGUAGES) {
    const icons = tags(landingPage(language), "link")
      .filter((link) => /icon/.test(link.rel ?? ""))
      .map((link) => (link.href ?? "").replace(/^(?:\.\.\/)+/, ""));
    expect(icons).toEqual([
      "favicon.ico",
      "favicon.svg",
      "apple-touch-icon.png",
    ]);
  }
});

test("FR-20 the preview is not in the sitemap", () => {
  expect(built("sitemap.xml")).not.toContain(PREVIEW_PATH);
});
