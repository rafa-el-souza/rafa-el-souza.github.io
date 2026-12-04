import type { Page } from "@playwright/test";

import { PAGE_COPY } from "../src/content/page/copy.ts";
import {
  FRAGMENTS,
  LANGUAGES,
  LINKS,
  LOCALES,
  ORIGIN,
  SECTIONS,
  SHARE_IMAGE,
  shareImageUrl,
} from "../src/content/site.ts";
import {
  designed,
  expect,
  inside,
  sectionAddress,
  sectionOf,
  settled,
  test,
} from "./designed.ts";
import { collectErrors } from "./errors.ts";

// The five journeys of docs/design.md §3, each one test, in the three
// engines, against the designed page under the preview path. The demo and
// the piece are the author's other sites and answer from a stub
// (designed.ts).

/** Waits until the page has stopped scrolling. */
async function stillScroll(page: Page): Promise<number> {
  let last = -1;
  for (;;) {
    const now = await page.evaluate(
      () =>
        new Promise<number>((resolve) => {
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              resolve(window.scrollY);
            });
          });
        }),
    );
    if (now === last) return now;
    last = now;
    await page.waitForTimeout(50);
  }
}

test.describe("J1", () => {
  test.use({ viewport: { width: 360, height: 560 } });

  test("J1 thirty seconds: a phone arriving from a CV finds the name, the sentence, the role and stack, and the CV and e-mail actions on the first screen, and the CV is a PDF", async ({
    page,
  }) => {
    const errors = collectErrors(page);
    const copy = PAGE_COPY.pt;
    const viewport = { width: 360, height: 560 };
    await page.goto(designed("pt", "?ref=cv"));
    await settled(page);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    await expect(page.locator(".header .wordmark")).toContainText(
      copy.site.name,
    );
    await expect(page.locator("h1")).toHaveText(copy.opening.sentence);
    await expect(page.locator(".role")).toContainText(copy.site.role);
    const cv = page.getByRole("link", {
      name: copy.opening.actions.cv,
      exact: true,
    });
    const email = page.getByRole("link", {
      name: copy.opening.actions.email,
      exact: true,
    });
    for (const part of [
      page.locator(".header .wordmark"),
      page.locator("h1"),
      page.locator(".role"),
      cv,
      email,
    ]) {
      expect(inside(await part.boundingBox(), viewport)).toBe(true);
    }
    await expect(email).toHaveAttribute("href", /^mailto:/);
    const href = (await cv.getAttribute("href")) ?? "";
    const answer = await page.request.get(new URL(href, page.url()).href);
    expect(answer.status()).toBe(200);
    expect(answer.headers()["content-type"]).toMatch(/^application\/pdf/);
    expect((await answer.body()).subarray(0, 5).toString("latin1")).toBe(
      "%PDF-",
    );
    expect(errors).toEqual([]);
  });
});

test.describe("J2", () => {
  test.use({ viewport: { width: 1280, height: 720 } });

  test("J2 three minutes: a desktop reads the five sections by scrolling and by keyboard with the card always in view, opens the Balcão demo, and Back returns to the place left", async ({
    page,
    away,
  }) => {
    const errors = collectErrors(page);
    const viewport = { width: 1280, height: 720 };
    await page.goto(designed("en"));
    await settled(page);
    const card = page.locator(".summary");
    const headings = page.locator("main section").getByRole("heading", {
      level: 2,
    });
    const seen = new Set<string>();
    // the headings' boxes read in one call, where a call each took most of the journey's time
    const look = async () => {
      expect(inside(await card.boundingBox(), viewport)).toBe(true);
      const boxes = await headings.evaluateAll((elements) =>
        elements.map((element) => {
          const { x, y, width, height } = element.getBoundingClientRect();
          return { box: { x, y, width, height }, text: element.textContent };
        }),
      );
      for (const { box, text } of boxes) {
        if (inside(box, viewport)) seen.add(text);
      }
    };

    // by scrolling, with the wheel, down to the end
    await page.mouse.move(640, 400);
    await look();
    let last = -1;
    for (;;) {
      await page.mouse.wheel(0, 450);
      const now = await stillScroll(page);
      await look();
      if (now === last) break;
      last = now;
    }
    const copy = PAGE_COPY.en;
    const titles = [
      copy.balcao.title,
      copy.pendulum.title,
      copy.path.title,
      copy.contact.title,
    ];
    expect([...seen].sort()).toEqual([...titles].sort());

    // with the keyboard, from the top to the end
    seen.clear();
    await page.keyboard.press("Home");
    expect(await stillScroll(page)).toBe(0);
    await look();
    last = -1;
    for (;;) {
      await page.keyboard.press("PageDown");
      const now = await stillScroll(page);
      await look();
      if (now === last) break;
      last = now;
    }
    expect([...seen].sort()).toEqual([...titles].sort());

    // the demo, and back to the place left
    const demo = sectionOf(page, "en", "balcao").getByRole("link", {
      name: copy.balcao.actions.demo,
    });
    await demo.scrollIntoViewIfNeeded();
    await stillScroll(page);
    // a reader stays a moment before following the link (decision 44)
    await page.waitForTimeout(500);
    await demo.click();
    await page.waitForURL((url) => url.hostname.startsWith("balcao."));
    expect(away.map((address) => new URL(address).origin)).toEqual([
      new URL(LINKS.balcao.demo).origin,
    ]);
    await page.goBack();
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    // the place, not the pixel: the link followed is in view again (decision 44)
    await expect
      .poll(async () => inside(await demo.boundingBox(), viewport))
      .toBe(true);
    expect(errors).toEqual([]);
  });
});

test("J3 a link to one thing: /en/#balcao opens at the Balcão section, and choosing Spanish lands on /es/#balcao", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  const top = async (language: "en" | "es") => {
    await settled(page);
    const box = await sectionOf(page, language, "balcao")
      .getByRole("heading", { level: 2 })
      .boundingBox();
    return box?.y ?? -1;
  };
  await page.goto(sectionAddress("en", "balcao"));
  expect(await top("en")).toBeGreaterThanOrEqual(0);
  expect(await top("en")).toBeLessThan(60);
  await page.getByRole("link", { name: "ES", exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "es");
  const address = new URL(page.url());
  expect(address.pathname).toBe(designed("es").slice(1));
  expect(address.hash).toBe(`#${FRAGMENTS.balcao.es}`);
  expect(await top("es")).toBeGreaterThanOrEqual(0);
  expect(await top("es")).toBeLessThan(60);
});

test.describe("J4", () => {
  test.use({ javaScriptEnabled: false, colorScheme: "dark" });

  test("J4 without JavaScript: / is a complete document with the five sections in order, the language links work, and the theme follows the browser", async ({
    page,
  }) => {
    await page.goto(designed("pt"));
    const ids = await page
      .locator("main section")
      .evaluateAll((sections) => sections.map((section) => section.id));
    expect(ids).toEqual(SECTIONS.map((each) => FRAGMENTS[each].pt));
    const text = await page.evaluate(() => document.body.innerText);
    const copy = PAGE_COPY.pt;
    for (const line of [
      copy.opening.sentence,
      copy.balcao.sentence,
      copy.pendulum.sentence,
      copy.path.sentence,
      copy.contact.sentence,
    ]) {
      expect(text).toContain(line);
    }
    expect(
      await page.evaluate(
        () => getComputedStyle(document.body).backgroundColor,
      ),
    ).toBe("rgb(20, 17, 17)");
    await page.getByRole("link", { name: "EN", exact: true }).click();
    await expect(page.locator("html")).toHaveAttribute("lang", LOCALES.en.lang);
    expect(new URL(page.url()).pathname).toBe(designed("en").slice(1));
  });
});

test("J5 sharing: each language's page carries its own title, description and preview image, and the image answers with the right size", async ({
  page,
}) => {
  for (const language of LANGUAGES) {
    const copy = PAGE_COPY[language];
    await page.goto(designed(language));
    await expect(page).toHaveTitle(copy.site.title);
    const meta = (selector: string) =>
      page.locator(selector).getAttribute("content");
    expect(await meta('meta[name="description"]')).toBe(copy.site.description);
    expect(await meta('meta[property="og:title"]')).toBe(copy.site.title);
    expect(await meta('meta[property="og:description"]')).toBe(
      copy.site.description,
    );
    const image = (await meta('meta[property="og:image"]')) ?? "";
    expect(image).toBe(shareImageUrl(language));
    // the image's final address names a file of this build; it is asked of the server under test
    const answer = await page.request.get(`.${image.slice(ORIGIN.length)}`);
    expect(answer.status()).toBe(200);
    expect(answer.headers()["content-type"]).toMatch(/^image\/png/);
    const file = await answer.body();
    expect([file.readUInt32BE(16), file.readUInt32BE(20)]).toEqual([
      SHARE_IMAGE.width,
      SHARE_IMAGE.height,
    ]);
    expect(await meta('meta[property="og:image:width"]')).toBe(
      String(SHARE_IMAGE.width),
    );
  }
});
