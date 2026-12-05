import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

import { expect, test } from "vitest";

import { CV_FILES } from "../src/content/site.ts";
import { SITE } from "./built.ts";
import { placeholderCv } from "./placeholder-cv.ts";

// The CV files (docs/design.md FR-18) and their placeholders (§9). Until
// the author's files arrived, each address held the same blank page
// (placeholder-cv.ts), so that the journey of thirty seconds (J1) could
// open a PDF. The designed page is at the root, so none may be left.

test("FR-18 each CV address of the build holds a PDF", () => {
  for (const path of Object.values(CV_FILES)) {
    const file = readFileSync(join(SITE, path));
    expect(file.subarray(0, 5).toString("latin1"), path).toBe("%PDF-");
  }
});

test("FR-18 no placeholder CV is left in the build (§9)", () => {
  const blank = placeholderCv();
  const placeholders = readdirSync(SITE, { recursive: true })
    .map(String)
    .filter((path) => path.endsWith(".pdf"))
    .filter((path) => readFileSync(join(SITE, path)).equals(blank));
  expect(placeholders).toEqual([]);
});
