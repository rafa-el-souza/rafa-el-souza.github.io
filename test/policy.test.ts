import { readdirSync } from "node:fs";

import { describe, expect, test } from "vitest";

import { COPY } from "../src/content/copy.ts";
import { LANGUAGES, LOCALES } from "../src/content/site.ts";
import { PAGE_POLICY, POLICY } from "../src/pages/head.ts";
import {
  LANDING_FILES,
  PAGE_FILES,
  SITE,
  SOBER_FILES,
  built,
  tags,
  text,
} from "./built.ts";

/** The policy each page carries: the designed page's allows the site's own fonts as well. */
function policyOf(file: string): string {
  return (LANDING_FILES as readonly string[]).includes(file)
    ? PAGE_POLICY
    : POLICY;
}

/** The stylesheets a page links, as files of the build. */
function stylesheets(file: string): string[] {
  return tags(built(file), "link")
    .filter((link) => link.rel === "stylesheet")
    .map((link) => (link.href ?? "").replace(/^(?:\.{0,2}\/)+/, ""));
}

describe.each(PAGE_FILES)("%s", (file) => {
  const html = built(file);

  test("S-3 the Content Security Policy comes first, before anything it governs", () => {
    const policies = tags(html, "meta").filter(
      (tag) => tag["http-equiv"] === "Content-Security-Policy",
    );
    expect(policies.map((tag) => tag.content)).toEqual([policyOf(file)]);
    const head =
      /<head>\s*<meta charset="utf-8"\s*\/?>\s*<meta http-equiv="Content-Security-Policy"/;
    expect(html).toMatch(head);
  });

  test("S-3 no inline style, no handler attribute, no script but the structured data", () => {
    expect(html).not.toMatch(/\sstyle=/i);
    expect(html).not.toMatch(/<style/i);
    expect(html).not.toMatch(/\son[a-z]+=/i);
    for (const script of tags(html, "script")) {
      expect(script).toEqual({ type: "application/ld+json" });
    }
  });
});

test("S-3 the policy forbids by default and allows the site's own styles and images only", () => {
  expect(POLICY).toBe(
    "default-src 'none'; style-src 'self'; img-src 'self'; base-uri 'none'; form-action 'none'",
  );
});

test("S-3 the designed page's policy adds the site's own fonts, and nothing else", () => {
  expect(PAGE_POLICY).toBe(
    "default-src 'none'; style-src 'self'; img-src 'self'; font-src 'self'; base-uri 'none'; form-action 'none'",
  );
});

test("NFR-05 the build holds no script: HTML, stylesheets, fonts and images", () => {
  const files = readdirSync(SITE, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => entry.name);
  const kinds = new Set(files.map((name) => name.split(".").pop()));
  expect([...kinds].sort()).toEqual([
    "css",
    "html",
    "ico",
    "png",
    "svg",
    "txt",
    "webp",
    "woff2",
    "xml",
  ]);
});

test("FR-24 no web font: the sober pages share one stylesheet, which is not the designed page's", () => {
  const sober = new Set(SOBER_FILES.flatMap(stylesheets));
  const designed = new Set(LANDING_FILES.flatMap(stylesheets));
  expect(sober.size).toBe(1);
  expect(designed.size).toBe(1);
  expect([...sober]).not.toEqual([...designed]);
});

test("FR-24 the sober pages' stylesheet uses the browser's own fonts and colours", () => {
  const css = stylesheets("index.html")
    .map((path) => built(path))
    .join("");
  expect(css).toMatch(/color-scheme:\s*light dark/);
  expect(css).not.toMatch(/@font-face|url\(/);
  expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|rgb|hsl|oklch|lab\(/i);
});

test("FR-21 the 404 page names the site and leads to the three roots, from any depth", () => {
  const html = built("404.html");
  expect(text(html, "title")).toBe(COPY.pt.name);
  const roots = tags(html, "a")
    .map((link) => link.href)
    .filter((href) => href !== undefined);
  expect(roots).toEqual(
    expect.arrayContaining(LANGUAGES.map((language) => LOCALES[language].path)),
  );
  const stylesheets = tags(html, "link").filter(
    (link) => link.rel === "stylesheet",
  );
  expect(stylesheets).toHaveLength(1);
  expect(stylesheets[0]?.href).toMatch(/^\/assets\/[\w-]+\.css$/);
});
