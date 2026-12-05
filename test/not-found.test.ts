import { expect, test } from "vitest";

import { PAGE_COPY } from "../src/content/page/copy.ts";
import { LANGUAGES, LOCALES } from "../src/content/site.ts";
import { NOT_FOUND_FILE, built, landingFile, tags, text } from "./built.ts";

// The page the host serves at any unknown path (docs/design.md FR-21), read
// as the build writes it. The browser test opens it a few directories deep.

const html = built(NOT_FOUND_FILE);

test("FR-21 the page of an unknown path has a title of its own, in the language it declares, and its heading names the site", () => {
  expect(tags(html, "html")[0]?.lang).toBe(LOCALES.pt.lang);
  expect(text(html, "title")).toBe(PAGE_COPY.pt.notFound.title);
  expect(PAGE_COPY.pt.notFound.title).not.toBe(PAGE_COPY.pt.site.name);
  expect(text(html, "h1")).toBe(PAGE_COPY.pt.site.name);
});

test("FR-21 a line in each language, in that language, with a link to its root from the root", () => {
  const items = [...html.matchAll(/<li lang="([^"]+)">([\s\S]*?)<\/li>/g)];
  expect(items.map(([, lang]) => lang)).toEqual(
    LANGUAGES.map((language) => LOCALES[language].lang),
  );
  LANGUAGES.forEach((language, index) => {
    const item = items[index]?.[2] ?? "";
    const { line, link } = PAGE_COPY[language].notFound;
    expect(text(item, "p")).toBe(line);
    expect(text(item, "a")).toBe(link);
    expect(tags(item, "a")[0]?.href).toBe(LOCALES[language].path);
  });
});

test("FR-21 drawn with the designed page's stylesheet, linked from the root, so that any depth finds it", () => {
  const sheets = tags(html, "link").filter((link) => link.rel === "stylesheet");
  expect(sheets).toHaveLength(1);
  const href = sheets[0]?.href ?? "";
  expect(href).toMatch(/^\/assets\/[\w-]+\.css$/);
  const designed = tags(built(landingFile("pt")), "link").find(
    (link) => link.rel === "stylesheet",
  );
  expect(designed?.href?.replace(/^(?:\.{1,2}\/)+/, "/")).toBe(href);
  const icons = tags(html, "link")
    .filter((link) => /icon/.test(link.rel ?? ""))
    .map((link) => link.href);
  expect(icons).toEqual([
    "/favicon.ico",
    "/favicon.svg",
    "/apple-touch-icon.png",
  ]);
});

test("FR-21 the page of an unknown path needs no script", () => {
  expect(tags(html, "script")).toEqual([]);
});
