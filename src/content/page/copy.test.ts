import { expect, test } from "vitest";

import { linked } from "../../pages/html.ts";
import { LANGUAGES, OPEN_SOURCE_LINKS } from "../site.ts";
import { PAGE_COPY } from "./copy.ts";
import { BUDGETS, MOST_FIGURES } from "./type.ts";

/** A value's shape: its keys, nested and sorted, and the length of its lists. */
function shape(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(shape);
  if (typeof value === "object" && value !== null) {
    return Object.fromEntries(
      Object.entries(value)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([key, item]) => [key, shape(item)]),
    );
  }
  return typeof value;
}

/** Every string of a value, with the path of its key. */
function strings(value: unknown, path = ""): [string, string][] {
  if (typeof value === "string") return [[path, value]];
  if (typeof value === "object" && value !== null) {
    return Object.entries(value).flatMap(([key, item]) =>
      strings(item, path ? `${path}.${key}` : key),
    );
  }
  return [];
}

/** The budget of a key, if it has one: its own path, or the path with a list's index as `*`. */
function budget(path: string): number | undefined {
  return BUDGETS[path] ?? BUDGETS[path.replace(/\.\d+\./, ".*.")];
}

test("FR-11 the three languages hold the same keys, nested, and lists of the same length", () => {
  for (const language of LANGUAGES) {
    expect(shape(PAGE_COPY[language]), language).toEqual(shape(PAGE_COPY.pt));
  }
});

test("FR-11 no string of any language is empty or padded", () => {
  for (const language of LANGUAGES) {
    for (const [key, value] of strings(PAGE_COPY[language])) {
      expect(value, `${language} ${key}`).not.toBe("");
      expect(value, `${language} ${key}`).toBe(value.trim());
    }
  }
});

test("FR-16 no string is over its budget, in any language", () => {
  const over = LANGUAGES.flatMap((language) =>
    strings(PAGE_COPY[language])
      .filter(([key, value]) => value.length > (budget(key) ?? Infinity))
      .map(([key, value]) => `${language} ${key}: ${String(value.length)}`),
  );
  expect(over).toEqual([]);
});

test("FR-16 every budget names a key the copy holds", () => {
  const keys = strings(PAGE_COPY.pt).map(([key]) =>
    key.replace(/\.\d+\./, ".*."),
  );
  for (const key of Object.keys(BUDGETS)) expect(keys).toContain(key);
});

test("FR-01 each of the Opening's facts opens with the words that stand as its heading", () => {
  for (const language of LANGUAGES) {
    for (const { text, lead } of PAGE_COPY[language].opening.facts) {
      expect(text.startsWith(lead), `${language} ${text}`).toBe(true);
      expect(text.length).toBeGreaterThan(lead.length);
    }
  }
});

test("FR-01 a project section shows no more figures than its place holds", () => {
  for (const language of LANGUAGES) {
    const { balcao, pendulum } = PAGE_COPY[language];
    expect(balcao.figures.length).toBeLessThanOrEqual(MOST_FIGURES.balcao);
    expect(pendulum.figures.length).toBeLessThanOrEqual(MOST_FIGURES.pendulum);
  }
});

test("FR-16 each open-source line holds its links, in every language", () => {
  for (const language of LANGUAGES) {
    const { path } = PAGE_COPY[language];
    expect(OPEN_SOURCE_LINKS).toHaveLength(path.open.items.length);
    path.open.items.forEach((line, index) => {
      expect(() => linked(line, OPEN_SOURCE_LINKS[index] ?? [])).not.toThrow();
    });
  }
});

test("FR-17 the privacy note's first colon, where the page cuts it, comes after it has said that the site uses no cookies and who counts the visits, in each language", () => {
  for (const language of LANGUAGES) {
    const [inView = "", ...rest] =
      PAGE_COPY[language].contact.privacy.split(":");
    expect(rest.length, language).toBeGreaterThan(0);
    expect(inView, language).toContain("cookies");
    expect(inView, language).toContain("GoatCounter");
  }
});

test("FR-23 the privacy note names the service that counts visits, and the two settings that turn it off, in each language", () => {
  for (const language of LANGUAGES) {
    const note = PAGE_COPY[language].contact.privacy;
    expect(note).toContain("GoatCounter");
    expect(note).toContain("Global Privacy Control");
    expect(note).toContain("Do Not Track");
  }
});
