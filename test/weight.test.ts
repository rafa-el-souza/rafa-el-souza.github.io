import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, posix } from "node:path";
import { gzipSync } from "node:zlib";

import { describe, expect, test } from "vitest";

import { LANGUAGES, LOCALES } from "../src/content/site.ts";
import { SITE, built, landingFile, tags } from "./built.ts";

/**
 * NFR-01's budgets, in bytes (1 kB = 1000 bytes), compressed with gzip but
 * for Pendulum's recording, which is video and is counted as it is served.
 */
const BUDGET = {
  html: 20_000,
  css: 30_000,
  js: 30_000,
  fonts: 120_000,
  firstView: 200_000,
  everything: 600_000,
  recording: 900_000,
};

function gzipped(path: string): number {
  return gzipSync(readFileSync(join(SITE, path))).length;
}

/** Every file of the build whose name ends so, as paths inside the build. */
function every(extension: string): string[] {
  return readdirSync(SITE, { recursive: true })
    .map(String)
    .filter((path) => path.endsWith(extension));
}

function sum(paths: readonly string[]): number {
  return paths.reduce((total, path) => total + gzipped(path), 0);
}

/** The size of a file of the build, as it is. */
function size(path: string): number {
  return statSync(join(SITE, path)).size;
}

/**
 * The files of the build a page loads by itself: its stylesheets, scripts
 * and images, what its stylesheets load, and what its scripts name (their
 * pictures among the images; their video apart, as the recording). Of a
 * picture, the largest of the files its `srcset` offers, which a wide
 * screen of high density takes; of the icons, every file the page links,
 * or the `.ico` the browser asks for by itself when it links none.
 */
function loads(
  page: string,
  html: string,
): { first: string[]; later: string[]; recording: string[] } {
  const from = (href: string) =>
    posix.normalize(posix.join(posix.dirname(page), href));
  const stylesheets = tags(html, "link")
    .filter((link) => link.rel === "stylesheet")
    .map((link) => from(link.href ?? ""));
  const scripts = tags(html, "script")
    .filter((script) => script.src !== undefined)
    .map((script) => from(script.src ?? ""));
  const fonts = stylesheets.flatMap((sheet) =>
    [
      ...readFileSync(join(SITE, sheet), "utf8").matchAll(/url\(([^)]+)\)/g),
    ].map(([, url = ""]) =>
      posix.join(posix.dirname(sheet), url.replaceAll(/["']/g, "")),
    ),
  );
  const named = scripts.flatMap((script) =>
    [
      ...readFileSync(join(SITE, script), "utf8").matchAll(
        /new URL\(`([^`]+)`,\s*import\.meta\.url\)/g,
      ),
    ].map(([, file = ""]) => posix.join(posix.dirname(script), file)),
  );
  const images = tags(html, "img").map((image) => {
    const offered = [
      image.src ?? "",
      ...(image.srcset ?? "")
        .split(",")
        .map((candidate) => candidate.trim().split(/\s+/)[0] ?? "")
        .filter((file) => file !== ""),
    ].map(from);
    return offered.reduce((largest, file) =>
      size(file) > size(largest) ? file : largest,
    );
  });
  const linkedIcons = tags(html, "link")
    .filter((link) =>
      /(^|\s)(icon|apple-touch-icon)(\s|$)/.test(link.rel ?? ""),
    )
    .map((link) => from(link.href ?? ""));
  const icons = linkedIcons.length > 0 ? linkedIcons : ["favicon.ico"];
  return {
    first: [page, ...stylesheets, ...scripts, ...fonts],
    later: [
      ...images,
      ...icons,
      ...named.filter((file) => !file.endsWith(".mp4")),
    ],
    recording: named.filter((file) => file.endsWith(".mp4")),
  };
}

test("NFR-01 all the CSS and all the JavaScript, each within its budget", () => {
  expect(sum(every(".css"))).toBeLessThanOrEqual(BUDGET.css);
  expect(sum(every(".js"))).toBeLessThanOrEqual(BUDGET.js);
  expect(sum([...every(".woff2"), ...every(".woff")])).toBeLessThanOrEqual(
    BUDGET.fonts,
  );
});

/** Each language's two pages: the sober one at the root, and the designed one. */
const PAGES = LANGUAGES.flatMap((language) => [
  `${LOCALES[language].path.slice(1)}index.html`,
  landingFile(language),
]);

describe.each(PAGES)("%s", (page) => {
  const { first, later } = loads(page, built(page));

  test("NFR-01 the HTML within 20 kB, the first view within 200 kB, everything but Pendulum's recording within 600 kB", () => {
    expect(gzipped(page)).toBeLessThanOrEqual(BUDGET.html);
    expect(sum(first)).toBeLessThanOrEqual(BUDGET.firstView);
    expect(sum([...first, ...later])).toBeLessThanOrEqual(BUDGET.everything);
  });
});

test("NFR-01 Pendulum's recording: the designed page names its files and its poster, and the larger file is within 900 kB as served", () => {
  for (const language of LANGUAGES) {
    const page = landingFile(language);
    const { later, recording } = loads(page, built(page));
    expect(recording.map((file) => posix.basename(file))).toEqual([
      expect.stringMatching(/^pendulum-start\.av1-[\w-]+\.mp4$/),
      expect.stringMatching(/^pendulum-start\.h264-[\w-]+\.mp4$/),
    ]);
    expect(later).toContainEqual(
      expect.stringMatching(/pendulum-start-first-[\w-]+\.webp$/),
    );
    const largest = Math.max(...recording.map(size));
    expect(largest).toBeLessThanOrEqual(BUDGET.recording);
  }
});

test("NFR-01 the designed page's everything counts each picture as the largest file it offers, and the favicon's three files", () => {
  for (const language of LANGUAGES) {
    const page = landingFile(language);
    const names = loads(page, built(page)).later.map((file) =>
      posix.basename(file),
    );
    for (const expected of [
      /^balcao-chat@2x-[\w-]+\.webp$/,
      /^pendulum-start-last-1280-[\w-]+\.webp$/,
      /^favicon\.ico$/,
      /^favicon\.svg$/,
      /^apple-touch-icon\.png$/,
    ]) {
      expect(names).toContainEqual(expect.stringMatching(expected));
    }
    expect(names).not.toContainEqual(
      expect.stringMatching(
        /^(balcao-chat|pendulum-start-last-960)-[\w-]+\.webp$/,
      ),
    );
  }
});
