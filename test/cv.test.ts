import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

import { expect, test } from "vitest";

import {
  CV_FILES,
  FRAGMENTS,
  LANGUAGES,
  SECTIONS,
  type Language,
} from "../src/content/site.ts";
import { soberPage } from "../src/pages/sober.ts";
import { SITE, landingPage, rootPage, tags } from "./built.ts";
import { placeholderCv } from "./placeholder-cv.ts";

// The CV files (docs/design.md FR-18) and their placeholders (§9). Until
// the author's files arrive, each address holds the same blank page
// (placeholder-cv.ts), so that the journey of thirty seconds (J1) can open
// a PDF. A placeholder must not reach the root: the launch, when the
// designed page takes it, fails while one is left in the build.

/** Whether a page holds the designed page: its five sections, by their addresses in the page's language. */
function holdsDesignedPage(html: string, language: Language): boolean {
  const ids = tags(html, "section").map((section) => section.id);
  return SECTIONS.every((section) =>
    ids.includes(FRAGMENTS[section][language]),
  );
}

test("FR-18 each CV address of the build holds a PDF", () => {
  for (const path of Object.values(CV_FILES)) {
    const file = readFileSync(join(SITE, path));
    expect(file.subarray(0, 5).toString("latin1"), path).toBe("%PDF-");
  }
});

test("FR-18 no placeholder CV is left in the build once the designed page is at the root (§9)", () => {
  const launched = LANGUAGES.some((language) =>
    holdsDesignedPage(rootPage(language), language),
  );
  const blank = placeholderCv();
  const placeholders = readdirSync(SITE, { recursive: true })
    .map(String)
    .filter((path) => path.endsWith(".pdf"))
    .filter((path) => readFileSync(join(SITE, path)).equals(blank));
  if (launched) {
    expect(placeholders).toEqual([]);
  } else {
    // before launch a placeholder may stand in, at a CV address and nowhere else
    for (const path of placeholders) {
      expect(Object.values(CV_FILES)).toContain(`/${path}`);
    }
  }
});

test("FR-18 the launch guard tells the designed page from the sober one", () => {
  for (const language of LANGUAGES) {
    expect(holdsDesignedPage(landingPage(language), language)).toBe(true);
    expect(holdsDesignedPage(soberPage(language), language)).toBe(false);
  }
});
