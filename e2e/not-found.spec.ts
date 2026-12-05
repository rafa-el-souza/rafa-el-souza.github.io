import { expect, test } from "@playwright/test";

import { PAGE_COPY } from "../src/content/page/copy.ts";
import { LANGUAGES, LOCALES } from "../src/content/site.ts";
import { collectErrors } from "./errors.ts";
import { UNKNOWN_PATH } from "./pages.ts";

// The page the host serves at any unknown path (docs/design.md FR-21): one
// static page in the three languages, a line and a link in each, styled
// like the site in both themes, with no script. The server under test
// answers an unknown path as GitHub Pages does (vite.config.ts).

/** The ground and the text of each theme (docs/visual.md §2), as the browser writes them. */
const THEME = {
  light: { ground: "rgb(251, 249, 246)", ink: "rgb(35, 31, 30)" },
  dark: { ground: "rgb(20, 17, 17)", ink: "rgb(243, 238, 234)" },
} as const;

for (const scheme of ["light", "dark"] as const) {
  test(`FR-21 an unknown path, however deep, answers 404 with its own title, the site's ${scheme} theme, a line and a link in each language, and no script`, async ({
    page,
  }) => {
    const errors = collectErrors(page);
    await page.emulateMedia({ colorScheme: scheme });
    const response = await page.goto(UNKNOWN_PATH);
    expect(response?.status()).toBe(404);
    await expect(page).toHaveTitle(PAGE_COPY.pt.notFound.title);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      PAGE_COPY.pt.site.name,
    );
    // the stylesheet came, from the root: the site's colours and its typeface
    const drawn = await page.evaluate(async () => {
      await document.fonts.ready;
      const body = getComputedStyle(document.body);
      return {
        ground: body.backgroundColor,
        ink: body.color,
        font: body.fontFamily,
        loaded: [...document.fonts]
          .filter((face) => face.status === "loaded")
          .map((face) => face.family.replaceAll('"', "")),
        scripts: document.scripts.length,
      };
    });
    expect(drawn.ground).toBe(THEME[scheme].ground);
    expect(drawn.ink).toBe(THEME[scheme].ink);
    expect(drawn.font).toMatch(/^"?Fira Sans"?,/);
    expect(drawn.loaded).toContain("Fira Sans");
    expect(drawn.scripts).toBe(0);
    for (const language of LANGUAGES) {
      const { line, link } = PAGE_COPY[language].notFound;
      const item = page.locator(`li[lang="${LOCALES[language].lang}"]`);
      await expect(item.getByText(line, { exact: true })).toBeVisible();
      await expect(
        item.getByRole("link", { name: link, exact: true }),
      ).toHaveAttribute("href", LOCALES[language].path);
    }
    // the page itself is answered with 404, which some engines log; nothing else may be
    expect(errors.filter((error) => !/status of 404/.test(error))).toEqual([]);
  });
}

test("FR-21 each language's link leads to that language's root", async ({
  page,
}) => {
  for (const language of LANGUAGES) {
    await page.goto(UNKNOWN_PATH);
    await page
      .getByRole("link", { name: PAGE_COPY[language].notFound.link })
      .click();
    expect(new URL(page.url()).pathname).toBe(LOCALES[language].path);
    await expect(page.locator("html")).toHaveAttribute(
      "lang",
      LOCALES[language].lang,
    );
  }
});

test("FR-21 the preview's old addresses answer 404 with this page, and its link leads to the designed page at the root (decision 55)", async ({
  page,
}) => {
  for (const path of ["./preview/", "./preview/en/", "./preview/es/"]) {
    const response = await page.goto(path);
    expect(response?.status(), path).toBe(404);
    await expect(page).toHaveTitle(PAGE_COPY.pt.notFound.title);
  }
  await page
    .locator(`li[lang="${LOCALES.es.lang}"]`)
    .getByRole("link", { name: PAGE_COPY.es.notFound.link, exact: true })
    .click();
  await expect(page).toHaveURL(/\/es\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    PAGE_COPY.es.opening.sentence,
  );
});
