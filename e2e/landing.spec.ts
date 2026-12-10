import type { Page } from "@playwright/test";

import { PAGE_COPY } from "../src/content/page/copy.ts";
import {
  FRAGMENTS,
  LANGUAGES,
  LOCALES,
  SECTIONS,
} from "../src/content/site.ts";
import {
  designed,
  expect,
  holdElements,
  inside,
  motionSince,
  moved,
  placesOfHeld,
  recordMotion,
  scrollTo,
  sectionAddress,
  sectionOf,
  settled,
  shownAnimationsAtAddress,
  shownAnimationsSince,
  stayHere,
  test,
  toTheStill,
} from "./designed.ts";
import { collectErrors } from "./errors.ts";

// The designed page in a browser (docs/design.md §4): the header and the
// card, the sections' addresses, the page without a script, what moves and
// what does not, the languages and the themes, the first screen.

const WIDE = { width: 1280, height: 720 };

/** The colour of the page's ground as drawn, as `rgb(…)`. */
async function ground(page: Page): Promise<string> {
  return page.evaluate(() => getComputedStyle(document.body).backgroundColor);
}

/** The ground of each theme (docs/visual.md §2), as the browser writes it. */
const GROUND = {
  light: "rgb(251, 249, 246)",
  dark: "rgb(20, 17, 17)",
} as const;

/**
 * The errors of a change of language that are the page's. Chromium now and
 * then gives up the cross-fade between documents and says so in the
 * console (seen about once in a dozen runs); the navigation is then a plain
 * one, as FR-08 allows, and the message is the browser's, not the page's.
 */
function pageErrors(errors: readonly string[]): string[] {
  return errors.filter(
    (error) =>
      !error.startsWith("Transition was aborted because of invalid state"),
  );
}

/**
 * Scrolls through the whole page in steps a little shorter than the
 * viewport, calling back at each. Each step is let run for a while first
 * (`linger`, in ms), for what a scroll sets off over time: an observer's
 * report, the transition it starts, a rewritten address.
 */
async function walk(
  page: Page,
  each?: () => Promise<void>,
  linger = 60,
): Promise<void> {
  const height = page.viewportSize()?.height ?? 720;
  const end = await page.evaluate(
    () => document.documentElement.scrollHeight - window.innerHeight,
  );
  for (let top = 0; top <= end + height; top += height * 0.8) {
    await scrollTo(page, Math.min(top, end));
    if (linger > 0) await page.waitForTimeout(linger);
    await each?.();
  }
}

test.describe("FR-04 an address for each section", () => {
  test.use({ viewport: WIDE });

  test("FR-04 /en/#path opened directly puts that section's heading at the top, and the entrance does not play", async ({
    page,
  }) => {
    await recordMotion(page);
    await page.goto(sectionAddress("en", "path"));
    await settled(page);
    const heading = sectionOf(page, "en", "path").getByRole("heading", {
      level: 2,
    });
    const box = await heading.boundingBox();
    expect(box?.y).toBeGreaterThanOrEqual(0);
    expect(box?.y).toBeLessThan(60);
    // once the address is matched: WebKit draws the page's top first (decision 43)
    expect(await shownAnimationsAtAddress(page)).toEqual([]);
  });

  test("FR-04 a fragment that names no section opens the page at its top", async ({
    page,
  }) => {
    await page.goto(designed("en", "#no-such-section"));
    await settled(page);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  });

  test("FR-04 the address is not rewritten while the reader scrolls", async ({
    page,
  }) => {
    await page.goto(sectionAddress("pt", "balcao"));
    const address = page.url();
    const entries = await page.evaluate(() => history.length);
    await walk(page);
    expect(page.url()).toBe(address);
    expect(await page.evaluate(() => history.length)).toBe(entries);
  });

  test("FR-04 Back from the Balcão demo returns to the place left: the link followed is in view again", async ({
    page,
    away,
  }) => {
    await page.goto(designed("pt"));
    await settled(page);
    const demo = sectionOf(page, "pt", "balcao").getByRole("link", {
      name: PAGE_COPY.pt.balcao.actions.demo,
    });
    await demo.scrollIntoViewIfNeeded();
    expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(500);
    // a reader stays a moment on a place before following a link from it:
    // WebKit can keep the position from before a scroll that a click
    // follows at once (decision 44)
    await page.waitForTimeout(500);
    await demo.click();
    await page.waitForURL((url) => url.hostname.startsWith("balcao."));
    expect(away).toHaveLength(1);
    await page.goBack();
    // the place, not the pixel: WebKit reloads the page, restores the
    // position before the page's fonts arrive, and their swap moves it by
    // some tens of pixels (decision 44)
    await expect
      .poll(async () => inside(await demo.boundingBox(), page.viewportSize()))
      .toBe(true);
  });
});

/**
 * Walks the page and says, at each step, whether the card stays (is not
 * where the document's flow puts it) and whether it is wholly inside the
 * viewport. Where the card is, is the stylesheet's alone (`position:
 * sticky`), laid out with the frame the scroll waits for: no step needs
 * time beyond it.
 */
async function cardAlong(
  page: Page,
): Promise<{ stays: boolean; whole: boolean }[]> {
  await scrollTo(page, 0);
  const natural = await page.evaluate(
    () =>
      (document.querySelector(".summary")?.getBoundingClientRect().top ?? 0) +
      window.scrollY,
  );
  const steps: { stays: boolean; whole: boolean }[] = [];
  await walk(
    page,
    async () => {
      steps.push(
        await page.evaluate((top) => {
          const box = document
            .querySelector(".summary")
            ?.getBoundingClientRect();
          if (box === undefined) return { stays: false, whole: false };
          return {
            stays: Math.abs(box.top + window.scrollY - top) > 0.5,
            whole: box.top >= -0.5 && box.bottom <= window.innerHeight + 0.5,
          };
        }, natural),
      );
    },
    0,
  );
  return steps;
}

test.describe("FR-05 the header and the card", () => {
  for (const language of LANGUAGES) {
    test(`FR-05 ${language} at 1280 × 720 scrolled to the fourth section, the card is in view, the name and the role show above it, and the CV and e-mail actions are one activation away`, async ({
      page,
    }) => {
      await page.setViewportSize(WIDE);
      await page.goto(sectionAddress(language, "path"));
      await settled(page);
      const copy = PAGE_COPY[language];
      const card = page.locator(".summary");
      expect(inside(await card.boundingBox(), WIDE)).toBe(true);
      const name = card.locator(".summary-name");
      await expect(name).toBeVisible();
      await expect(name).toHaveCSS("opacity", "1");
      await expect(name).toHaveText(`${copy.site.name} ${copy.site.role}`);
      const nameBox = await name.boundingBox();
      const cardBox = await card.boundingBox();
      // above the card, outside its box
      expect((nameBox?.y ?? 0) + (nameBox?.height ?? 0)).toBeLessThanOrEqual(
        cardBox?.y ?? 0,
      );
      expect(inside(nameBox, WIDE)).toBe(true);
      for (const [label, href] of [
        [copy.opening.actions.cv, /\.pdf$/],
        [copy.opening.actions.email, /^mailto:/],
      ] as const) {
        const action = card.getByRole("link", { name: label, exact: true });
        await expect(action).toHaveAttribute("href", href);
        expect(inside(await action.boundingBox(), WIDE)).toBe(true);
      }
    });

    test(`FR-05 ${language} on a wide viewport shorter than the card, the card does not stay: it sits beside the Opening and scrolls away with it, every part of it within reach; where the viewport holds it, it stays, and no part of it is ever cut while it does`, async ({
      page,
    }) => {
      test.setTimeout(60_000);
      // too short for the card, and one just under the line
      for (const viewport of [
        { width: 1920, height: 600 },
        { width: 1200, height: 660 },
      ]) {
        const at = `${String(viewport.width)} × ${String(viewport.height)}`;
        await page.setViewportSize(viewport);
        await page.goto(designed(language));
        await settled(page);
        const card = page.locator(".summary");
        await expect(card, at).not.toHaveCSS("position", "sticky");
        // beside the Opening: to the right of its sentence, level with it
        const sentence = await page.locator("h1").boundingBox();
        const box = await card.boundingBox();
        expect(box?.x ?? 0, at).toBeGreaterThan(
          (sentence?.x ?? 0) + (sentence?.width ?? 0),
        );
        expect(box?.y ?? 0, at).toBeLessThan(
          (sentence?.y ?? 0) + (sentence?.height ?? 0),
        );
        const steps = await cardAlong(page);
        expect(
          steps.filter(({ stays }) => stays),
          at,
        ).toEqual([]);
        // every link of the card can be brought whole into view
        await scrollTo(page, 0);
        for (const link of await card.locator("a:not(.summary-name)").all()) {
          await link.scrollIntoViewIfNeeded();
          expect(inside(await link.boundingBox(), viewport), at).toBe(true);
        }
        // the name above the card belongs to a card that stays
        await scrollTo(page, 900);
        await page.waitForTimeout(300);
        await expect(card.locator(".summary-name"), at).toBeHidden();
      }
      // tall enough: the card stays, and whole
      for (const viewport of [WIDE, { width: 1200, height: 680 }]) {
        const at = `${String(viewport.width)} × ${String(viewport.height)}`;
        await page.setViewportSize(viewport);
        await page.goto(designed(language));
        await settled(page);
        const steps = await cardAlong(page);
        expect(
          steps.some(({ stays }) => stays),
          at,
        ).toBe(true);
        expect(
          steps.filter(({ stays, whole }) => stays && !whole),
          at,
        ).toEqual([]);
      }
    });
  }

  test("FR-05 at 1024 × 768 no card is drawn, and the facts, the availability line and the actions are in the Opening", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1024, height: 768 });
    await page.goto(designed("pt"));
    await settled(page);
    const block = page.locator(".summary");
    await expect(block).toHaveCSS("position", "static");
    await expect(block).toHaveCSS("border-top-width", "0px");
    const role = await page.locator(".role").boundingBox();
    const divider = await page.locator(".divider").first().boundingBox();
    for (const part of [".facts", ".availability", ".actions"]) {
      const box = await block.locator(part).boundingBox();
      expect(box?.y ?? 0, part).toBeGreaterThan(
        (role?.y ?? 0) + (role?.height ?? 0),
      );
      expect((box?.y ?? 0) + (box?.height ?? 0), part).toBeLessThan(
        divider?.y ?? 0,
      );
    }
    await expect(block.locator(".summary-name")).toBeHidden();
  });

  for (const viewport of [
    { width: 360, height: 560 },
    { width: 1024, height: 768 },
    WIDE,
  ]) {
    test(`FR-05 at ${String(viewport.width)} × ${String(viewport.height)} each fact, the availability line and each action occurs once`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      await page.goto(designed("pt"));
      const copy = PAGE_COPY.pt;
      await expect(page.locator(".facts li")).toHaveCount(3);
      await expect(page.locator(".availability")).toHaveCount(1);
      await expect(
        page.getByRole("link", { name: copy.opening.actions.cv, exact: true }),
      ).toHaveCount(1);
      await expect(
        page.getByRole("link", {
          name: copy.opening.actions.email,
          exact: true,
        }),
      ).toHaveCount(1);
      for (const profile of [
        copy.opening.actions.linkedin,
        copy.opening.actions.github,
      ]) {
        // once in the block, once in Contact
        await expect(
          page
            .locator(".summary")
            .getByRole("link", { name: profile, exact: true }),
        ).toHaveCount(1);
      }
    });
  }

  test("FR-05 the first Tab stop skips to the content, and the header's links follow in a fixed order", async ({
    page,
  }) => {
    await page.setViewportSize(WIDE);
    await page.goto(designed("en"));
    const copy = PAGE_COPY.en;
    const expected = [
      copy.header.skip,
      `${copy.site.name} ${copy.site.role}`,
      "PT",
      "EN",
      "ES",
      copy.header.cv,
    ];
    const reached: string[] = [];
    while (reached.length < expected.length) {
      await page.keyboard.press("Tab");
      reached.push(
        await page.evaluate(
          () => document.activeElement?.textContent.trim() ?? "",
        ),
      );
    }
    expect(reached).toEqual(expected);
  });

  test("FR-05 NFR-04 the name above the card, a second link to the top, is no Tab stop and is not in the accessibility tree, so the focus is never lost when it hides", async ({
    page,
  }) => {
    await page.setViewportSize(WIDE);
    await page.goto(designed("pt"));
    await settled(page);
    const copy = PAGE_COPY.pt;
    const name = page.locator(".summary-name");
    // from the header's last link, with the name above the card showing
    await page.locator(".header-links > a").focus();
    await scrollTo(page, 900);
    await expect(name).toBeVisible();
    await page.keyboard.press("Tab");
    await expect(
      page.locator(".summary .actions .button").first(),
    ).toBeFocused();
    await page.keyboard.press("Shift+Tab");
    await expect(page.locator(".header-links > a")).toBeFocused();
    // one link of that name for assistive technology: the header's
    await expect(
      page.getByRole("link", {
        name: `${copy.site.name} ${copy.site.role}`,
        exact: true,
      }),
    ).toHaveCount(1);
  });

  for (const viewport of [
    { width: 360, height: 560 },
    { width: 390, height: 844 },
    { width: 768, height: 1024 },
    { width: 1024, height: 768 },
    { width: 1024, height: 1366 },
    { width: 1180, height: 2000 },
  ]) {
    test(`FR-05 a narrow viewport of ${String(viewport.width)} × ${String(viewport.height)}, loaded at the top, shows no part of the second section`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      await page.goto(designed("es"));
      await settled(page);
      const second = await sectionOf(page, "es", "balcao").boundingBox();
      expect(second?.y ?? 0).toBeGreaterThanOrEqual(viewport.height);
    });
  }

  test("FR-05 FR-08 on a wide viewport the name above the card comes when the header leaves the viewport and goes when it returns", async ({
    page,
  }) => {
    await page.setViewportSize(WIDE);
    await page.goto(designed("pt"));
    await settled(page);
    const name = page.locator(".summary-name");
    await expect(name).toBeHidden();
    const header = await page.locator(".header").boundingBox();
    // the header just inside, then just out
    await scrollTo(page, (header?.height ?? 0) - 4);
    await page.waitForTimeout(300);
    await expect(name).toBeHidden();
    await scrollTo(page, (header?.height ?? 0) + 30);
    await expect(name).toBeVisible();
    await expect(name).toHaveCSS("opacity", "1");
    await scrollTo(page, 0);
    await expect(name).toBeHidden();
  });
});

test.describe("FR-07 without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("FR-07 with scripts off, /es/ holds every string of the five sections, each visible by scrolling", async ({
    page,
  }) => {
    const copy = PAGE_COPY.es;
    const response = await page.goto(designed("es"));
    // a word kept on one line is read as the plain word (decision 61)
    const html = ((await response?.text()) ?? "").replaceAll(
      /<span class="whole">([^<]*)<\/span>/g,
      "$1",
    );
    const strings = [
      copy.site.name,
      copy.opening.sentence,
      copy.site.role,
      ...copy.opening.facts.map(({ lead }) => lead),
      copy.opening.availability,
      copy.opening.actions.cv,
      copy.opening.actions.email,
      copy.balcao.title,
      copy.balcao.sentence,
      copy.balcao.note,
      copy.balcao.look,
      ...copy.balcao.figures.flatMap(({ value, label }) => [value, label]),
      copy.balcao.asOf,
      copy.balcao.actions.demo,
      copy.balcao.actions.code,
      copy.balcao.actions.design,
      copy.pendulum.title,
      copy.pendulum.sentence,
      copy.pendulum.look,
      ...copy.pendulum.figures.flatMap(({ value, label }) => [value, label]),
      copy.pendulum.asOf,
      copy.pendulum.actions.open,
      copy.pendulum.actions.code,
      copy.pendulum.actions.check,
      copy.path.title,
      copy.path.sentence,
      ...copy.path.entries.flatMap(({ period, line }) =>
        line === undefined ? [period] : [period, line],
      ),
      copy.path.open.title,
      copy.contact.title,
      copy.contact.sentence,
      copy.contact.cv.own,
      copy.contact.cv.other,
      copy.contact.colophon,
      copy.contact.source,
      copy.contact.licence,
    ];
    const drawn = () =>
      page.evaluate(() => document.body.innerText.replaceAll(/\s+/g, " "));
    const shown = await drawn();
    for (const each of strings) {
      // in the response as sent, and drawn
      expect(html.replaceAll("\u00a0", " "), each).toContain(
        each.replaceAll("&", "&amp;").replaceAll('"', "&quot;"),
      );
      expect(shown, each).toContain(each);
    }
    // the privacy note is the browser's own disclosure (FR-17): whole in the
    // response, its opening drawn, and the rest drawn once the reader opens
    // it, which needs no script
    const note = copy.contact.privacy;
    expect(html.replaceAll(/<[^>]+>/g, "")).toContain(
      note.replaceAll("&", "&amp;").replaceAll('"', "&quot;"),
    );
    expect(shown).toContain(note.slice(0, note.indexOf(":") + 1));
    expect(shown).not.toContain(note);
    await page.locator("details.privacy summary").click();
    expect(await drawn()).toContain(note);
    const ids = await page
      .locator("main section")
      .evaluateAll((sections) => sections.map((section) => section.id));
    expect(ids).toEqual(SECTIONS.map((each) => FRAGMENTS[each].es));
    for (const id of ids) {
      const box = await page.locator(`section#${id}`).boundingBox();
      expect(box?.height ?? 0, id).toBeGreaterThan(100);
    }
  });

  test("FR-07 without a script the controls that need one stay hidden, the name above the card is absent, the card stays, and the language links lead to the top", async ({
    page,
  }) => {
    await page.setViewportSize(WIDE);
    await page.goto(sectionAddress("es", "path"));
    for (const control of [
      "button.play",
      "button.stop",
      "button.close",
      "button.copy",
    ]) {
      await expect(page.locator(control)).toBeHidden();
    }
    // and Pendulum's still alone: its recording is never asked for
    await page.locator("figure.facade").scrollIntoViewIfNeeded();
    await expect(page.locator("figure.facade img")).toBeVisible();
    await expect(page.locator("video")).toHaveCount(0);
    await expect(page.locator(".summary")).toHaveCSS("position", "sticky");
    expect(inside(await page.locator(".summary").boundingBox(), WIDE)).toBe(
      true,
    );
    await expect(page.locator(".summary-name")).toBeHidden();
    await expect(page.locator("iframe")).toHaveCount(0);
    const hrefs = await page
      .locator("nav.languages a")
      .evaluateAll((links) => links.map((link) => link.getAttribute("href")));
    expect(hrefs).toEqual(["../", "../en/", "./"]);
  });
});

test.describe("FR-08 what moves", () => {
  test.use({ viewport: WIDE });

  test("FR-08 walked from top to bottom without touching a control, after the entrance nothing moves but the name above the card and the capture's fade-in, and the recording within its own box", async ({
    page,
  }) => {
    await recordMotion(page);
    await page.goto(designed("pt"));
    await settled(page);
    const after = await page.evaluate(() => performance.now());
    // the recording, while it is there, keeps to the still's own box
    let recording = false;
    await walk(page, async () => {
      const offsets = await page.evaluate(() => {
        const figure = document.querySelector("figure.facade");
        const video = figure?.querySelector("video")?.getBoundingClientRect();
        const still = figure?.querySelector("img")?.getBoundingClientRect();
        if (video === undefined || still === undefined) return null;
        return [
          video.x - still.x,
          video.y - still.y,
          video.width - still.width,
          video.height - still.height,
        ];
      });
      if (offsets === null) return;
      recording = true;
      for (const offset of offsets) {
        expect(Math.abs(offset)).toBeLessThanOrEqual(0.5);
      }
    });
    expect(recording).toBe(true);
    await page.waitForTimeout(400);
    const changes = new Set(
      (await motionSince(page, after)).map(
        ({ target, property }) => `${target} ${property}`,
      ),
    );
    for (const each of changes) {
      expect(each).toMatch(
        /^(a\.summary-name (opacity|translate|visibility)|figure\.wide\.capture > img opacity)$/,
      );
    }
    await expect(page.locator("iframe")).toHaveCount(0);
  });

  test("FR-08 the capture fades in once decoded, in 200 ms at most, inside the box its size reserved", async ({
    page,
  }) => {
    await recordMotion(page);
    await page.goto(designed("pt"));
    const capture = page.locator("figure.capture img");
    const before = await capture.evaluate((image) => {
      const box = image.getBoundingClientRect();
      return [box.width, box.height];
    });
    await capture.scrollIntoViewIfNeeded();
    await expect(capture).toHaveJSProperty("complete", true);
    await expect(capture).not.toHaveAttribute("data-pending");
    await expect(capture).toHaveCSS("opacity", "1");
    const box = await capture.boundingBox();
    expect(box?.width).toBeCloseTo(before[0] ?? 0, 1);
    expect(box?.height).toBeCloseTo(before[1] ?? 0, 1);
    const fades = (await page.evaluate(() =>
      (
        window as unknown as {
          motion: { target: string; property: string; duration: number }[];
        }
      ).motion.filter((each) => each.property === "opacity"),
    )) as { target: string; duration: number }[];
    for (const fade of fades) expect(fade.duration).toBeLessThanOrEqual(200);
  });

  test("FR-08 the name above the card, the copy control and the facade move nothing else on the page", async ({
    page,
  }) => {
    await page.goto(designed("pt"));
    await settled(page);
    await scrollTo(page, 1600);
    await settled(page);
    await holdElements(page);
    // the name above the card: its state undone and redone by hand, the page held still
    const withName = await placesOfHeld(page, [".summary-name"]);
    await page.evaluate(() => {
      delete document.documentElement.dataset.header;
    });
    await settled(page);
    expect(
      moved(withName, await placesOfHeld(page, [".summary-name"])),
    ).toEqual([]);
    await page.evaluate(() => {
      document.documentElement.dataset.header = "away";
    });
    await settled(page);

    // the facade, past the recording, started and closed
    await toTheStill(page);
    const controls = [".play", ".stop", ".close"];
    const still = await placesOfHeld(page, controls);
    await page.locator("button.play").click();
    await expect(page.locator("figure.facade iframe")).toBeVisible();
    expect(moved(still, await placesOfHeld(page, controls))).toEqual([]);
    await page.locator("button.close").click();
    expect(moved(still, await placesOfHeld(page, controls))).toEqual([]);
    // the pointer, left on the still where the close control was, grows the
    // play control (decision 32); it is taken off before the next measure
    await page.mouse.move(0, 0);

    // the copy control, saying that it has copied
    const copy = page.locator("button.copy");
    await copy.scrollIntoViewIfNeeded();
    await settled(page);
    await page.evaluate(() => {
      Object.defineProperty(navigator.clipboard, "writeText", {
        value: () => Promise.resolve(),
      });
    });
    const plain = await placesOfHeld(page);
    await copy.click();
    await expect(copy).toHaveText(PAGE_COPY.pt.contact.email.copied);
    expect(moved(plain, await placesOfHeld(page))).toEqual([]);
  });

  test("FR-08 a link and a button change state on hover, focus and press within 150 ms, and move nothing", async ({
    page,
  }) => {
    await page.goto(designed("pt"));
    await settled(page);
    await holdElements(page);
    const plain = await placesOfHeld(page);
    for (const selector of [".summary .button", ".header-links a"]) {
      const control = page.locator(selector).first();
      const durations = await control.evaluate((element) =>
        getComputedStyle(element)
          .transitionDuration.split(",")
          .map(
            (each) =>
              parseFloat(each) * (each.trim().endsWith("ms") ? 1 : 1000),
          ),
      );
      for (const duration of durations)
        expect(duration).toBeLessThanOrEqual(150);
      // pressed and released where it is, without leaving the page
      await control.evaluate((element) => {
        element.addEventListener("click", (event) => {
          event.preventDefault();
        });
      });
      await control.hover();
      await control.focus();
      await page.mouse.down();
      await page.mouse.up();
      await settled(page);
    }
    expect(moved(plain, await placesOfHeld(page))).toEqual([]);
  });

  test.describe("the browser's own navigation", () => {
    test.use({ guarded: false });

    test("FR-08 a change of language opts into the browser's cross-fade where the browser has transitions between documents, and is a plain navigation elsewhere", async ({
      page,
    }) => {
      const errors = collectErrors(page);
      await page.addInitScript(() => {
        window.addEventListener("pagereveal", (event) => {
          Object.assign(window, {
            revealed:
              (event as Event & { viewTransition: unknown }).viewTransition !==
              null,
          });
        });
      });
      await page.goto(designed("pt"));
      await settled(page);
      await page.locator("nav.languages a[hreflang=en]").click();
      await expect(page.locator("html")).toHaveAttribute("lang", "en");
      // the new page's opt-in, as the engine read it: in force where the
      // engine knows the rule, absent where it does not
      const { known, optedIn, revealed } = await page.evaluate(() => {
        const rules = [...document.styleSheets].flatMap((sheet) =>
          [...sheet.cssRules].flatMap((rule) =>
            rule instanceof CSSMediaRule &&
            matchMedia(rule.conditionText).matches
              ? [...rule.cssRules]
              : [rule],
          ),
        );
        return {
          known: "CSSViewTransitionRule" in window,
          optedIn: rules.some(
            (rule) =>
              rule.constructor.name === "CSSViewTransitionRule" &&
              (rule as CSSRule & { navigation?: string }).navigation === "auto",
          ),
          revealed:
            (window as unknown as { revealed?: boolean }).revealed ?? false,
        };
      });
      expect(optedIn).toBe(known);
      // the browser decides whether a transition runs; none where it has no opt-in
      if (!known) expect(revealed).toBe(false);
      expect(pageErrors(errors)).toEqual([]);
    });

    test("FR-08 FR-10 with reduced motion a change of language is a plain navigation", async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.addInitScript(() => {
        window.addEventListener("pagereveal", (event) => {
          Object.assign(window, {
            revealed:
              (event as Event & { viewTransition: unknown }).viewTransition !==
              null,
          });
        });
      });
      await page.goto(designed("pt"));
      await page.locator("nav.languages a[hreflang=es]").click();
      await expect(page.locator("html")).toHaveAttribute("lang", "es");
      expect(
        await page.evaluate(
          () => (window as unknown as { revealed?: boolean }).revealed ?? false,
        ),
      ).toBe(false);
    });
  });
});

test.describe("FR-09 the entrance", () => {
  test.use({ viewport: WIDE });

  test("FR-09 on a load at the top the Opening arrives in three steps of at most 300 ms, at most 70 ms apart, all in CSS", async ({
    page,
  }) => {
    await recordMotion(page);
    await page.route(/\/assets\/main-[\w-]+\.js$/, (route) => route.abort());
    await page.goto(designed("pt"));
    await settled(page);
    const steps = await page.evaluate(() =>
      (
        window as unknown as {
          motion: {
            kind: string;
            target: string;
            duration: number;
            delay: number;
          }[];
        }
      ).motion.filter((each) => each.kind === "animation"),
    );
    expect(steps.map((step) => step.target)).toEqual([
      "h1.enter.enter-1",
      "p.role.enter.enter-2",
      "div.summary.wrap.enter.enter-3",
    ]);
    const delays = steps.map((step) => step.delay);
    expect(delays[0]).toBe(0);
    delays.slice(1).forEach((delay, index) => {
      expect(delay - (delays[index] ?? 0)).toBeLessThanOrEqual(70);
    });
    for (const step of steps) expect(step.duration).toBeLessThanOrEqual(300);
  });

  test("FR-09 500 ms after the first paint the sentence, the role line and the actions are at full contrast in their final place", async ({
    page,
  }) => {
    // Where the engine reports no paint time, the first frame it prepares
    // stands for the first paint: it comes no later, so the 500 ms counted
    // from it are no longer than the requirement's.
    await page.addInitScript(() => {
      requestAnimationFrame(() => {
        (window as { firstFrame?: number }).firstFrame = performance.now();
      });
    });
    await page.goto(designed("pt"));
    await page.waitForFunction(() => {
      const paint = performance.getEntriesByName("first-contentful-paint")[0];
      const from =
        paint?.startTime ?? (window as { firstFrame?: number }).firstFrame;
      return from !== undefined && performance.now() >= from + 500;
    });
    const parts = ["h1", ".role", ".summary .actions"];
    const read = () =>
      page.evaluate(
        (selectors) =>
          selectors.map((selector) => {
            let element = document.querySelector(selector);
            const box = element?.getBoundingClientRect();
            let opacity = 1;
            while (element !== null) {
              opacity *= Number(getComputedStyle(element).opacity);
              element = element.parentElement;
            }
            return [opacity, box?.x, box?.y];
          }),
        parts,
      );
    const early = await read();
    await page.waitForTimeout(1000);
    expect(early).toEqual(await read());
    for (const [opacity] of early) expect(opacity).toBe(1);
  });

  test("FR-09 links and controls work from the first frame: while the entrance plays, each link of the header and of the Opening's block is the element under its own middle", async ({
    page,
  }) => {
    // the first frame drawn with the page's stylesheet: what a pointer
    // there would reach, and how far the entrance is
    await page.addInitScript(() => {
      const sample = () => {
        // the block is parsed, so the body is there, and its ground drawn
        const block = document.querySelector(".summary");
        if (
          block === null ||
          getComputedStyle(document.body).backgroundColor === "rgba(0, 0, 0, 0)"
        ) {
          requestAnimationFrame(sample);
          return;
        }
        const links = [
          ...document.querySelectorAll<HTMLElement>(
            ".header a, .summary a:not(.summary-name)",
          ),
        ];
        Object.assign(window, {
          first: {
            opacity: Number(getComputedStyle(block).opacity),
            links: links.length,
            missed: links
              .filter((link) => {
                const box = link.getBoundingClientRect();
                const hit = document.elementFromPoint(
                  box.left + box.width / 2,
                  box.top + box.height / 2,
                );
                return (
                  hit?.closest("a") !== link ||
                  getComputedStyle(link).pointerEvents === "none"
                );
              })
              .map((link) => link.outerHTML),
          },
        });
      };
      requestAnimationFrame(sample);
    });
    await page.goto(designed("pt"));
    await settled(page);
    const first = await page.evaluate(
      () =>
        (
          window as unknown as {
            first: { opacity: number; links: number; missed: string[] };
          }
        ).first,
    );
    // the block was still arriving, and every link was already there to take a pointer
    expect(first.opacity).toBeLessThan(1);
    expect(first.links).toBeGreaterThanOrEqual(8);
    expect(first.missed).toEqual([]);
  });

  test("FR-09 /#balcao: no element of the Opening is animated, in any frame that is shown", async ({
    page,
  }) => {
    await recordMotion(page);
    // the Opening's opacity just before each of the first frames, with the
    // frame's time and whether the address was matched to its section yet
    await page.addInitScript(() => {
      const frames: { at: number; matched: boolean; opacities: number[] }[] =
        [];
      Object.assign(window, { frames });
      const sample = (at: number) => {
        frames.push({
          at,
          matched: document.querySelector(":target") !== null,
          opacities: [...document.querySelectorAll(".enter")].map((element) =>
            Number(getComputedStyle(element).opacity),
          ),
        });
        if (frames.length < 30) requestAnimationFrame(sample);
      };
      requestAnimationFrame(sample);
    });
    await page.goto(sectionAddress("pt", "balcao"));
    await settled(page);
    await page.waitForTimeout(600);
    // the entrance is applied there with no length, so it is over before it
    // shows, from the first frame drawn at the address (decision 43)
    expect(await shownAnimationsAtAddress(page)).toEqual([]);
    const { frames, painted } = await page.evaluate(() => ({
      frames: (
        window as unknown as {
          frames: { at: number; matched: boolean; opacities: number[] }[];
        }
      ).frames,
      painted:
        performance.getEntriesByName("first-paint")[0]?.startTime ??
        performance.getEntriesByName("first-contentful-paint")[0]?.startTime ??
        0,
    }));
    // a frame laid out before the first paint is not shown: Chromium holds
    // a new page back until it has something to show, and sets the address's
    // target meanwhile; where an engine gives no paint time, every frame
    // counts. WebKit draws its first frames at the page's top, before it
    // matches the address, and the entrance starts there (decision 43): the
    // frames that count are those drawn at the address
    const shown = frames.filter(
      ({ at, matched }) => matched && at >= painted - 17,
    );
    expect(shown.length).toBeGreaterThan(5);
    for (const { opacities } of shown) expect(opacities).toEqual([1, 1, 1]);
  });

  test("FR-09 going back from a section's address to the bare one does not play the entrance again", async ({
    page,
  }) => {
    await recordMotion(page);
    await page.goto(designed("pt"));
    await settled(page);
    expect(await shownAnimationsSince(page)).toHaveLength(3);
    const played = await page.evaluate(() => performance.now());
    await page.goto(sectionAddress("pt", "balcao"));
    await settled(page);
    await page.goBack();
    expect(new URL(page.url()).hash).toBe("");
    await settled(page);
    await page.waitForTimeout(400);
    expect(await shownAnimationsSince(page, played)).toEqual([]);
  });
});

test.describe("FR-10 reduced motion", () => {
  test.use({ viewport: WIDE, reducedMotion: "reduce" });

  test("FR-10 with reduced motion, walking the page from top to bottom changes no element's transform or opacity over time", async ({
    page,
  }) => {
    await recordMotion(page);
    await page.goto(designed("pt"));
    await walk(page);
    await scrollTo(page, 0);
    await page.waitForTimeout(300);
    expect(await motionSince(page)).toEqual([]);
    await expect(page.locator("video")).toHaveCount(0);
  });

  test("FR-10 with reduced motion the name above the card appears at once, and the capture is simply shown", async ({
    page,
  }) => {
    await page.goto(designed("pt"));
    const name = page.locator(".summary-name");
    await expect(name).toHaveCSS("transition-duration", "0s");
    await scrollTo(page, 900);
    await expect(name).toBeVisible();
    await expect(name).toHaveCSS("opacity", "1");
    const capture = page.locator("figure.capture img");
    await capture.scrollIntoViewIfNeeded();
    await expect(capture).toHaveCSS("opacity", "1");
    await expect(capture).toHaveCSS("transition-duration", "0s");
  });
});

test.describe("FR-12 choosing the language", () => {
  // a change of language as the browser makes it, transition included,
  // which Chromium gives up while requests are intercepted (designed.ts)
  test.describe("the browser's own navigation", () => {
    test.use({ guarded: false });

    test("FR-12 /#trajetoria: choosing Spanish opens /es/#trayectoria at that section", async ({
      page,
    }) => {
      await page.setViewportSize(WIDE);
      const errors = collectErrors(page);
      await page.goto(sectionAddress("pt", "path"));
      await settled(page);
      await page.getByRole("link", { name: "ES", exact: true }).click();
      await expect(page.locator("html")).toHaveAttribute("lang", "es");
      expect(new URL(page.url()).hash).toBe(`#${FRAGMENTS.path.es}`);
      expect(new URL(page.url()).pathname).toMatch(/\/es\/$/);
      await settled(page);
      const heading = await sectionOf(page, "es", "path")
        .getByRole("heading", { level: 2 })
        .boundingBox();
      expect(heading?.y ?? -1).toBeGreaterThanOrEqual(0);
      expect(heading?.y ?? 999).toBeLessThan(60);
      expect(pageErrors(errors)).toEqual([]);
    });
  });

  test("FR-12 the language links follow the address when its fragment changes, and lead to the top when it names no section", async ({
    page,
  }) => {
    await page.goto(designed("en"));
    const links = page.locator("nav.languages a");
    const hrefs = () =>
      links.evaluateAll((all) => all.map((link) => link.getAttribute("href")));
    expect(await hrefs()).toEqual(["../", "./", "../es/"]);
    // the skip link names the Opening
    await page.keyboard.press("Tab");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#opening$/);
    expect(await hrefs()).toEqual([
      "../#abertura",
      "./#opening",
      "../es/#apertura",
    ]);
    await page.evaluate(() => {
      window.location.hash = "#nothing-here";
    });
    await expect.poll(hrefs).toEqual(["../", "./", "../es/"]);
  });

  test.describe("a browser in British English", () => {
    test.use({ locale: "en-GB" });

    test("FR-12 a browser whose first language is en-GB gets Portuguese at /, and no line offering another language", async ({
      page,
      browser,
      baseURL,
    }) => {
      const response = await page.goto(designed("pt"));
      expect(response?.request().redirectedFrom()).toBeNull();
      expect(new URL(page.url()).pathname).toBe("/");
      await expect(page.locator("html")).toHaveAttribute(
        "lang",
        LOCALES.pt.lang,
      );
      const text = await page.evaluate(() => document.body.innerText);
      const portuguese = await browser.newContext({
        locale: "pt-BR",
        baseURL: baseURL ?? "",
      });
      await stayHere(portuguese, new URL(baseURL ?? "").host);
      const other = await portuguese.newPage();
      await other.goto(designed("pt"));
      expect(text).toBe(await other.evaluate(() => document.body.innerText));
      await portuguese.close();
    });
  });
});

test.describe("FR-13 light and dark", () => {
  test("FR-13 a browser set to dark gets the dark theme from the first frame", async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await page.addInitScript(() => {
      document.addEventListener("DOMContentLoaded", () => {
        Object.assign(window, {
          first: getComputedStyle(document.body).backgroundColor,
        });
      });
    });
    await page.goto(designed("pt"));
    // the browser draws its canvas dark before any stylesheet, and the stylesheet is in the head
    await expect(page.locator('meta[name="color-scheme"]')).toHaveAttribute(
      "content",
      "light dark",
    );
    expect(
      await page.evaluate(() => (window as unknown as { first: string }).first),
    ).toBe(GROUND.dark);
  });

  test("FR-13 when the system changes to dark, the page follows without a reload", async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto(designed("pt"));
    expect(await ground(page)).toBe(GROUND.light);
    await page.evaluate(() => {
      Object.assign(window, { sameDocument: true });
    });
    await page.emulateMedia({ colorScheme: "dark" });
    await expect.poll(() => ground(page)).toBe(GROUND.dark);
    expect(
      await page.evaluate(
        () => (window as unknown as { sameDocument?: boolean }).sameDocument,
      ),
    ).toBe(true);
  });
});

/** The first screen's parts that FR-14 names, from the smallest viewport up. */
const FIRST_SCREEN = [
  {
    viewport: { width: 360, height: 560 },
    parts: [
      ".header .wordmark",
      "h1",
      ".role",
      ".summary .actions .button:not(.quiet)",
      ".summary .actions .button.quiet",
    ],
  },
  {
    viewport: { width: 390, height: 844 },
    parts: [
      ".header .wordmark",
      "h1",
      ".role",
      ".summary .actions .button:not(.quiet)",
      ".summary .actions .button.quiet",
      ".summary .availability",
    ],
  },
  {
    viewport: WIDE,
    parts: [
      ".header .wordmark",
      "h1",
      ".role",
      ".summary .actions .button:not(.quiet)",
      ".summary .actions .button.quiet",
      ".summary .availability",
      ".facts li:nth-child(1)",
      ".facts li:nth-child(2)",
      ".facts li:nth-child(3)",
    ],
  },
];

for (const language of LANGUAGES) {
  for (const { viewport, parts } of FIRST_SCREEN) {
    test(`FR-14 ${language} at ${String(viewport.width)} × ${String(viewport.height)}: the first screen holds ${String(parts.length)} parts whole, none clipped`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      await page.goto(designed(language));
      await settled(page);
      expect(await page.evaluate(() => window.scrollY)).toBe(0);
      for (const part of parts) {
        const element = page.locator(part);
        await expect(element, part).toBeVisible();
        expect(inside(await element.boundingBox(), viewport), part).toBe(true);
        // nothing of its text runs out of its box
        const overflow = await element.evaluate(
          (each) => each.scrollWidth - each.clientWidth,
        );
        expect(overflow, part).toBeLessThanOrEqual(0);
      }
    });
  }
}

test.describe("NFR-04 the keyboard", () => {
  // the recording's stop control comes and goes as the page scrolls; it is
  // walked to in its own test (recording.spec.ts), and here the recording
  // is not asked for
  test.use({ viewport: WIDE, reducedMotion: "reduce" });

  test("NFR-04 a keyboard walk reaches every control in the document's order, each with its focus drawn", async ({
    page,
  }) => {
    await page.goto(designed("pt"));
    await settled(page);
    const controls = await page.evaluate(() =>
      [...document.querySelectorAll("a[href], button")]
        .filter((element) => {
          const style = getComputedStyle(element);
          return (
            element.getClientRects().length > 0 &&
            style.visibility === "visible" &&
            element.getAttribute("tabindex") !== "-1"
          );
        })
        .map((element) => element.outerHTML),
    );
    expect(controls.length).toBeGreaterThan(26);
    const reached: string[] = [];
    for (let step = 0; step < controls.length + 5; step += 1) {
      await page.keyboard.press("Tab");
      const focus = await page.evaluate(() => {
        const element = document.activeElement;
        if (element === null || element === document.body) return null;
        const style = getComputedStyle(element);
        return {
          html: element.outerHTML,
          // the skip link is drawn into view when it has the focus; every other control is outlined
          drawn:
            element.classList.contains("skip") ||
            (style.outlineStyle !== "none" &&
              parseFloat(style.outlineWidth) >= 2),
        };
      });
      if (focus === null) break;
      expect(focus.drawn, focus.html).toBe(true);
      // the name above the card shows as the walk goes down, and is never a stop
      expect(focus.html).not.toContain("summary-name");
      reached.push(focus.html);
      if (reached.length === controls.length) break;
    }
    expect(reached).toEqual(controls);
  });
});

/** Every string of a language's copy, wherever it sits in the content module. */
function strings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(strings);
  if (typeof value === "object" && value !== null) {
    return Object.values(value).flatMap(strings);
  }
  return [];
}

test.describe("FR-11 three languages, three addresses", () => {
  test.use({ viewport: WIDE });

  for (const language of LANGUAGES) {
    test(`FR-11 ${language}: the document's lang is its own, and no string of another language appears outside the language links`, async ({
      page,
    }) => {
      await page.goto(designed(language));
      await settled(page);
      await expect(page.locator("html")).toHaveAttribute(
        "lang",
        LOCALES[language].lang,
      );
      // what a visitor reads or hears: the title, the description, the
      // text, and the names and alternatives in attributes, all but the
      // language links, which name each language in its own words
      const { text, units } = await page.evaluate(() => {
        document.querySelector("nav.languages")?.remove();
        const said = [...document.querySelectorAll("*")].flatMap((element) =>
          ["alt", "aria-label", "title", "data-copied"].flatMap(
            (name) => element.getAttribute(name) ?? [],
          ),
        );
        const heard = [
          document.title,
          document
            .querySelector('meta[name="description"]')
            ?.getAttribute("content") ?? "",
          ...said,
        ];
        // the spaces that tie a separator to the word before it, read as the copy's plain ones
        const plain = (each: string) => each.replaceAll("\u00a0", " ").trim();
        return {
          text: [document.body.innerText, ...heard].map(plain).join("\n"),
          // each element's whole text, and each name or alternative
          units: [
            // of HTML elements: the marks' SVG has no text of its own
            ...[...document.body.querySelectorAll("*")].flatMap((element) =>
              element instanceof HTMLElement ? [element.innerText] : [],
            ),
            ...heard,
          ].map(plain),
        };
      });
      // a string of several words is looked for as it is, between word
      // boundaries; a single word only as a whole text, so that one
      // language's word inside another's (English "Contact" in Spanish
      // "Contacto", "Code" in the product name "Claude Code") is not taken
      // for its string
      const appears = (string: string) =>
        /\s/.test(string.trim())
          ? new RegExp(
              `(?<![\\p{L}\\p{N}])${string.replaceAll(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}\\p{N}])`,
              "u",
            ).test(text)
          : units.includes(string);
      // the page's own strings are found so: a sentence, a heading of one word
      expect(appears(PAGE_COPY[language].opening.sentence)).toBe(true);
      expect(appears(PAGE_COPY[language].contact.title)).toBe(true);
      const own = new Set(strings(PAGE_COPY[language]));
      for (const other of LANGUAGES.filter((each) => each !== language)) {
        const foreign = strings(PAGE_COPY[other]).filter(
          (each) => !own.has(each),
        );
        expect(foreign.length, other).toBeGreaterThan(50);
        const found = foreign.filter(appears);
        expect(found, `${other} in ${language}`).toEqual([]);
      }
    });
  }
});

for (const language of LANGUAGES) {
  for (const viewport of [{ width: 360, height: 560 }, WIDE]) {
    test(`NFR-04 ${language} at ${String(viewport.width)} px: every link and control of the designed page is a target of at least 24 × 24 px, but the links inside a sentence`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      await page.goto(designed(language));
      await settled(page);
      const { measured, small } = await page.evaluate(() => {
        // a link inside a sentence: its parent holds text of its own beside
        // it; WCAG's rule on target size leaves such links out, as their
        // size is the line's
        const inSentence = (link: Element) =>
          [...(link.parentElement?.childNodes ?? [])].some(
            (node) =>
              node.nodeType === Node.TEXT_NODE &&
              (node.textContent ?? "").trim() !== "",
          );
        // the controls a script shows only at times are measured shown
        const shown = [
          ...document.querySelectorAll<HTMLElement>("button[hidden]"),
        ];
        for (const button of shown) button.hidden = false;
        const targets = [...document.querySelectorAll("a[href], button")]
          .filter((element) => element.getClientRects().length > 0)
          .filter(
            (element) => element.localName !== "a" || !inSentence(element),
          );
        const found = targets
          .map((element) => {
            const box = element.getBoundingClientRect();
            return {
              html: element.outerHTML.slice(0, 80),
              width: Math.round(box.width * 10) / 10,
              height: Math.round(box.height * 10) / 10,
            };
          })
          .filter(({ width, height }) => width < 24 || height < 24);
        for (const button of shown) button.hidden = true;
        return { measured: targets.length, small: found };
      });
      expect(measured).toBeGreaterThan(25);
      expect(small).toEqual([]);
    });
  }
}
