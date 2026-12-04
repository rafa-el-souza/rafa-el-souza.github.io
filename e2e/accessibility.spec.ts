import AxeBuilder from "@axe-core/playwright";

import { LANGUAGES } from "../src/content/site.ts";
import { designed, expect, settled, test } from "./designed.ts";
import { UNKNOWN_PATH } from "./pages.ts";

// axe over the built pages (docs/design.md NFR-04, decision 30): the
// designed page in each language, and the page of an unknown path, at 360,
// 1024 and 1280 px wide (the narrow layout twice and the wide one), in both
// themes, with no violation allowed. What axe cannot judge stays with the
// keyboard test, the contrast test and the pass by hand. Run in Chromium
// alone (playwright.config.ts).

/**
 * The rules axe runs, by its tags: those of WCAG 2.0, 2.1 and 2.2 at levels
 * A and AA (axe has no rule for the two A criteria that 2.2 added, and so
 * no tag for them), and its best practices, which hold its rules on
 * landmarks and on the order of headings.
 */
const RULES = [
  "wcag2a",
  "wcag2aa",
  "wcag21a",
  "wcag21aa",
  "wcag22aa",
  "best-practice",
];

/** The widths NFR-04 names, each at the height the other tests give it. */
const VIEWPORTS = [
  { width: 360, height: 560 },
  { width: 1024, height: 768 },
  { width: 1280, height: 720 },
] as const;

const PAGES = [
  ...LANGUAGES.map((language) => ({
    name: `the designed page in ${language}`,
    path: designed(language),
  })),
  { name: "the page of an unknown path", path: UNKNOWN_PATH },
];

for (const { name, path } of PAGES) {
  for (const viewport of VIEWPORTS) {
    for (const scheme of ["light", "dark"] as const) {
      test(`NFR-04 ${name} at ${String(viewport.width)} px in the ${scheme} theme: axe finds no violation of WCAG 2.2 AA or of its best practices`, async ({
        page,
      }) => {
        await page.setViewportSize(viewport);
        await page.emulateMedia({ colorScheme: scheme });
        await page.goto(path);
        await settled(page);
        const { violations } = await new AxeBuilder({ page })
          .withTags(RULES)
          .analyze();
        // each element at fault, by its rule, its selector and its markup, with what axe says would fix it
        const found = violations.flatMap(({ id, nodes }) =>
          nodes.map(
            (node) =>
              `${id} at ${node.target.join(" ")}: ${node.html.slice(0, 160)} (${node.failureSummary ?? ""})`,
          ),
        );
        expect(
          found,
          `axe on ${path} at ${String(viewport.width)} px, ${scheme}`,
        ).toEqual([]);
      });
    }
  }
}
