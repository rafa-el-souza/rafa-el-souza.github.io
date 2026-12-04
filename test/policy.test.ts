import { readdirSync } from "node:fs";

import { describe, expect, test } from "vitest";

import { NOT_FOUND_POLICY, PAGE_POLICY, POLICY } from "../src/pages/head.ts";
import {
  LANDING_FILES,
  NOT_FOUND_FILE,
  PAGE_FILES,
  SITE,
  SOBER_FILES,
  built,
  tags,
} from "./built.ts";

const DESIGNED: readonly string[] = LANDING_FILES;

/**
 * The policy each page carries: the designed page's allows the site's own
 * fonts and script and Pendulum's frame; the page of an unknown path, the
 * fonts alone.
 */
function policyOf(file: string): string {
  if (DESIGNED.includes(file)) return PAGE_POLICY;
  return file === NOT_FOUND_FILE ? NOT_FOUND_POLICY : POLICY;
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

  test("S-3 no inline style, no handler attribute, no inline script: the structured data and, on the designed page, its one bundle from this site", () => {
    expect(html).not.toMatch(/\sstyle=/i);
    expect(html).not.toMatch(/<style/i);
    expect(html).not.toMatch(/\son[a-z]+=/i);
    const scripts = tags(html, "script");
    const data = scripts.filter(
      (script) => script.type === "application/ld+json",
    );
    const code = scripts.filter((script) => !data.includes(script));
    for (const script of data) {
      expect(script).toEqual({ type: "application/ld+json" });
    }
    if (DESIGNED.includes(file)) {
      expect(code).toHaveLength(1);
      expect(code[0]?.type).toBe("module");
      expect(code[0]?.src).toMatch(/^(?:\.\.\/)+assets\/[\w-]+\.js$/);
      // a module script with a source runs deferred, and holds nothing inline
      expect(html).toMatch(
        /<script type="module"[^>]*src="[^"]+"[^>]*><\/script>/,
      );
    } else {
      expect(code).toEqual([]);
    }
  });
});

test("S-3 the policy forbids by default and allows the site's own styles and images only", () => {
  expect(POLICY).toBe(
    "default-src 'none'; style-src 'self'; img-src 'self'; base-uri 'none'; form-action 'none'",
  );
});

test("S-3 the designed page's policy adds the site's own fonts, script and video, connections to the site's own origin and the counter's alone, and frames from Pendulum's origin alone", () => {
  expect(PAGE_POLICY).toBe(
    "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; media-src 'self'; connect-src 'self' https://rafasouza.goatcounter.com; frame-src https://pendulum.rafasouza.dev.br; base-uri 'none'; form-action 'none'",
  );
});

test("S-3 the policy of the page of an unknown path adds the site's own fonts, and nothing else", () => {
  expect(NOT_FOUND_POLICY).toBe(
    "default-src 'none'; style-src 'self'; img-src 'self'; font-src 'self'; base-uri 'none'; form-action 'none'",
  );
});

test("NFR-05 the build holds what this site serves: HTML, stylesheets, its own script, fonts, images, Pendulum's recording and the CV files", () => {
  const files = readdirSync(SITE, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => entry.name);
  const kinds = new Set(files.map((name) => name.split(".").pop()));
  expect([...kinds].sort()).toEqual([
    "css",
    "html",
    "ico",
    "js",
    "mp4",
    "pdf",
    "png",
    "svg",
    "txt",
    "webp",
    "woff2",
    "xml",
  ]);
});

test("NFR-05 the designed pages share one script, which the other pages do not load", () => {
  const scripts = (file: string) =>
    tags(built(file), "script")
      .map((script) => script.src)
      .filter((src) => src !== undefined)
      .map((src) => src.replace(/^(?:\.{0,2}\/)+/, ""));
  expect(new Set(LANDING_FILES.flatMap(scripts)).size).toBe(1);
  expect([...SOBER_FILES, NOT_FOUND_FILE].flatMap(scripts)).toEqual([]);
  const files = readdirSync(SITE, { recursive: true })
    .map(String)
    .filter((path) => path.endsWith(".js"));
  expect(files).toHaveLength(1);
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
