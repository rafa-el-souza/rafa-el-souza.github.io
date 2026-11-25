import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

import { expect, test } from "vitest";

import { PAGE_COPY } from "../src/content/page/copy.ts";
import { CV_FILES } from "../src/content/site.ts";
import { SITE, rootPage, texts } from "./built.ts";

// The CV files (docs/design.md FR-18) and their placeholders (§9). Until
// the author's files arrive, each address holds the same blank page: one
// A4 page that draws nothing and holds no text, so that the journey of
// thirty seconds (J1) can open a PDF. A placeholder must not reach the
// root: the launch, when the designed page takes it, fails while one is
// left in the build.

/** The SHA-256 of the blank page that stands in for each CV file. */
const PLACEHOLDER =
  "aa1c38ee9119785fce8d015e6d3c3167d0563b9b631decfdb37a5610065598cb";

function sha256(path: string): string {
  return createHash("sha256").update(readFileSync(path)).digest("hex");
}

test("FR-18 each CV address of the build holds a PDF", () => {
  for (const path of Object.values(CV_FILES)) {
    const file = readFileSync(join(SITE, path));
    expect(file.subarray(0, 5).toString("latin1"), path).toBe("%PDF-");
  }
});

test("FR-18 no placeholder CV is left in the build once the designed page is at the root (§9)", () => {
  const launched = texts(rootPage("pt"), "h1").includes(
    PAGE_COPY.pt.opening.sentence,
  );
  const placeholders = readdirSync(SITE, { recursive: true })
    .map(String)
    .filter((path) => path.endsWith(".pdf"))
    .filter((path) => sha256(join(SITE, path)) === PLACEHOLDER);
  if (launched) {
    expect(placeholders).toEqual([]);
  } else {
    // before launch a placeholder may stand in, at a CV address and nowhere else
    for (const path of placeholders) {
      expect(Object.values(CV_FILES)).toContain(`/${path}`);
    }
  }
});
