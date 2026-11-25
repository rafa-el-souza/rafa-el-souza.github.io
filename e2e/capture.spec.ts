import type { Page } from "@playwright/test";

import { PAGE_COPY } from "../src/content/page/copy.ts";
import { FRAGMENTS, LANGUAGES, LINKS } from "../src/content/site.ts";
import { designed, expect, sectionOf, settled, test } from "./designed.ts";

// Balcão's capture (docs/design.md FR-15, decision 32): a click or a tap on
// the picture opens the demo, at the address and in the way of the
// section's first action, through an empty link laid over the picture; the
// keyboard and assistive technology meet the action alone, and the picture
// keeps its text. The demo is the author's other site, and the guard
// answers it with a stub page (designed.ts).

test.use({ viewport: { width: 1280, height: 720 } });

/** The middle of Balcão's capture, in view, in the viewport's coordinates. */
async function middleOfTheCapture(page: Page): Promise<[number, number]> {
  const picture = page.locator("figure.capture img");
  await picture.scrollIntoViewIfNeeded();
  const box = await picture.boundingBox();
  if (box === null) throw new Error("the capture has no box");
  return [box.x + box.width / 2, box.y + box.height / 2];
}

// In one language (decision 35): what a click and the keyboard do is the
// same in each; the words of each language are checked on their own, below.
test("FR-15 a click on Balcão's capture asks for the demo's address, the one of the section's first action, in the same tab; and Tab meets one link to the demo in the section", async ({
  page,
  context,
  away,
}) => {
  const language = "en";
  const words = PAGE_COPY[language].balcao;
  await page.goto(designed(language));
  await settled(page);
  const section = sectionOf(page, language, "balcao");
  const demo = await section
    .getByRole("link", { name: words.actions.demo, exact: true })
    .getAttribute("href");
  expect(demo).toBe(LINKS.balcao.demo);

  // the keyboard, from the last stop before the section to the first after it
  await page.locator(".summary .profiles a").last().focus();
  const stops: string[] = [];
  for (let step = 0; step < 20; step += 1) {
    await page.keyboard.press("Tab");
    const stop = await page.evaluate((id) => {
      const element = document.activeElement;
      return element?.closest("section")?.id === id
        ? (element.getAttribute("href") ?? element.localName)
        : null;
    }, FRAGMENTS.balcao[language]);
    if (stop === null) break;
    stops.push(stop);
  }
  expect(stops).toEqual([
    LINKS.balcao.demo,
    LINKS.balcao.code,
    LINKS.balcao.design,
  ]);

  // assistive technology: the section's three links, and the picture with its text
  expect(
    await section
      .getByRole("link")
      .evaluateAll((links) => links.map((link) => link.getAttribute("href"))),
  ).toEqual([LINKS.balcao.demo, LINKS.balcao.code, LINKS.balcao.design]);
  await expect(
    section.getByRole("img", { name: words.alt, exact: true }),
  ).toBeVisible();

  // a click on the picture: the link over it, under a hand, and the demo in this tab
  const middle = await middleOfTheCapture(page);
  await settled(page);
  expect(
    await page.evaluate(([x, y]) => {
      const element = document.elementFromPoint(x, y);
      return element === null
        ? []
        : [
            element.localName,
            element.getAttribute("href"),
            getComputedStyle(element).cursor,
          ];
    }, middle),
  ).toEqual(["a", demo, "pointer"]);
  await page.mouse.click(...middle);
  await page.waitForURL((url) => url.hostname.startsWith("balcao."));
  expect(away.map((address) => new URL(address).href)).toEqual([
    new URL(demo ?? "").href,
  ]);
  expect(context.pages()).toEqual([page]);
});

for (const language of LANGUAGES) {
  test(`FR-15 ${language}: Balcão's section names the demo in the content file's words, at the demo's address, and the capture keeps its alternative text`, async ({
    page,
  }) => {
    const words = PAGE_COPY[language].balcao;
    await page.goto(designed(language));
    const section = sectionOf(page, language, "balcao");
    await expect(
      section.getByRole("link", { name: words.actions.demo, exact: true }),
    ).toHaveAttribute("href", LINKS.balcao.demo);
    await expect(
      section.getByRole("img", { name: words.alt, exact: true }),
    ).toBeVisible();
  });
}

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("FR-15 FR-07 without a script, a click on Balcão's capture opens the demo all the same", async ({
    page,
    away,
  }) => {
    await page.goto(designed("pt"));
    await page.mouse.click(...(await middleOfTheCapture(page)));
    await page.waitForURL((url) => url.hostname.startsWith("balcao."));
    expect(away.map((address) => new URL(address).href)).toEqual([
      new URL(LINKS.balcao.demo).href,
    ]);
  });
});
