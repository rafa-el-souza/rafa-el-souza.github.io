import type { Page } from "@playwright/test";

import { PAGE_COPY } from "../src/content/page/copy.ts";
import { LANGUAGES, PIECE } from "../src/content/site.ts";
import {
  PIECE_ORIGIN,
  designed,
  expect,
  holdElements,
  inside,
  moved,
  placesOfHeld,
  scrollTo,
  sectionOf,
  settled,
  test,
  toTheStill,
} from "./designed.ts";
import { collectErrors } from "./errors.ts";

// Pendulum's facade (docs/design.md FR-15, decisions 24, 28 and 32): a
// still with a play control, which a click anywhere on the still activates
// while it shows; the live piece, framed from Pendulum's own site, only
// when the reader asks, in the still's place, with a close control; and the
// still again on close, on Escape and out of view. Each test starts where
// the recording has been stopped with its own control, but the one of a
// click while it plays (recording.spec.ts tests the recording). Pendulum's
// site is never requested: the guard
// answers its origin with a stub page (designed.ts).

test.use({ viewport: { width: 1280, height: 720 } });

const copy = PAGE_COPY.en;

/** The English page, scrolled to Pendulum's still, past the recording, settled. */
async function atPendulum(page: Page): Promise<void> {
  await page.goto(designed("en"));
  await settled(page);
  await toTheStill(page);
}

/** Scrolls so that Pendulum's figure is in the middle of the viewport. */
async function centreTheFigure(page: Page): Promise<void> {
  const top = await page.locator("figure.facade").evaluate((figure) => {
    const box = figure.getBoundingClientRect();
    return box.top + window.scrollY - (window.innerHeight - box.height) / 2;
  });
  await scrollTo(page, top);
}

/** The still's box, in the viewport's coordinates. */
async function stillBox(page: Page) {
  const box = await page.locator("figure.facade img").boundingBox();
  if (box === null) throw new Error("the still has no box");
  return box;
}

/**
 * What is under each of a list of points: the play control (its own box or
 * the hit area it lays over the still), or else the element's name.
 */
async function under(
  page: Page,
  points: readonly (readonly [number, number])[],
): Promise<string[]> {
  return page.evaluate(
    (each) =>
      each.map(([x, y]) => {
        const element = document.elementFromPoint(x, y);
        return element?.matches("button.play")
          ? "play"
          : (element?.localName ?? "");
      }),
    points,
  );
}

test("FR-15 the still shows a play control, and nothing is framed or requested before the reader activates it", async ({
  page,
  away,
}) => {
  await atPendulum(page);
  const play = page.getByRole("button", { name: copy.pendulum.play });
  await expect(play).toBeVisible();
  await expect(page.locator("figure.facade img")).toBeVisible();
  await expect(
    page.getByRole("button", { name: copy.pendulum.close }),
  ).toBeHidden();
  await page.waitForTimeout(1500);
  await expect(page.locator("iframe")).toHaveCount(0);
  expect(away).toEqual([]);
});

test("FR-15 activating the play control puts the live piece from Pendulum's own site in the still's place, with the close control, and nothing moves", async ({
  page,
  away,
}) => {
  const errors = collectErrors(page);
  await atPendulum(page);
  await holdElements(page);
  const before = await placesOfHeld(page, [".play", ".close"]);
  const still = await page.locator("figure.facade img").boundingBox();
  await page.getByRole("button", { name: copy.pendulum.play }).click();
  const frame = page.locator("figure.facade iframe");
  await expect(frame).toBeVisible();
  await expect(frame).toHaveAttribute("src", PIECE);
  await expect(frame).toHaveAttribute("title", copy.pendulum.title);
  expect(await frame.boundingBox()).toEqual(still);
  const close = page.getByRole("button", { name: copy.pendulum.close });
  await expect(close).toBeVisible();
  await expect(close).toBeFocused();
  await expect(
    page.getByRole("button", { name: copy.pendulum.play }),
  ).toBeHidden();
  expect(moved(before, await placesOfHeld(page, [".play", ".close"]))).toEqual(
    [],
  );
  await expect
    .poll(() => away.map((address) => new URL(address).origin))
    .toEqual([PIECE_ORIGIN]);
  expect(errors).toEqual([]);
});

// In one language (decision 35): what a click does is the same in each; the
// words of each language are checked with the play control's, below.
test("FR-15 with the play control showing, a click at a corner of the still frames the piece as the control does, and puts the focus on the close control", async ({
  page,
  away,
}) => {
  const errors = collectErrors(page);
  const words = copy.pendulum;
  await atPendulum(page);
  await centreTheFigure(page);
  const play = page.getByRole("button", { name: words.play });
  await expect(play).toBeVisible();
  const still = await stillBox(page);
  // a corner of the still, far from the play control at its centre
  const corner = [still.x + 8, still.y + 8] as const;
  expect(await under(page, [corner])).toEqual(["play"]);
  await page.mouse.click(...corner);
  const frame = page.locator("figure.facade iframe");
  await expect(frame).toBeVisible();
  await expect(frame).toHaveAttribute("src", PIECE);
  await expect(frame).toHaveAttribute("title", words.title);
  expect(await frame.boundingBox()).toEqual(still);
  await expect(page.getByRole("button", { name: words.close })).toBeFocused();
  await expect(play).toBeHidden();
  // with the piece there, the corner is the piece's, as before
  expect(await under(page, [corner])).toEqual(["iframe"]);
  await expect
    .poll(() => away.map((address) => new URL(address).origin))
    .toEqual([PIECE_ORIGIN]);
  expect(errors).toEqual([]);
});

/** The widths at which the play control's words are checked: the narrowest FR-15 names, a phone, and the narrow and wide layouts of NFR-04. */
const WIDTHS = [
  { width: 320, height: 560 },
  { width: 360, height: 560 },
  { width: 1024, height: 768 },
  { width: 1280, height: 720 },
] as const;

for (const language of LANGUAGES) {
  test(`FR-15 NFR-04 ${language}: the play control shows the content file's words, whole and on one line at 320, 360, 1024 and 1280 px wide, in the page's typeface, centred on the still, a target of at least 24 × 24 px; and those words are its name, its only one; the close control and the heading that names the piece's frame carry the content file's words too`, async ({
    page,
  }) => {
    const pendulum = PAGE_COPY[language].pendulum;
    const words = pendulum.play;
    await page.goto(designed(language));
    await settled(page);
    await toTheStill(page);
    const play = page.locator("button.play");
    await expect(play).toHaveText(words);
    await expect(play).toHaveAccessibleName(words);
    await expect(play).not.toHaveAttribute("aria-label");
    await expect(
      page.getByRole("button", { name: words, exact: true }),
    ).toHaveCount(1);
    // what activating it brings, which a click is tested to bring in English:
    // the close control, named by its words, and the frame, named by the heading
    const close = page.locator("figure.facade button.close");
    await expect(close).toHaveText(pendulum.close);
    await expect(close).not.toHaveAttribute("aria-label");
    await expect(
      sectionOf(page, language, "pendulum").getByRole("heading", { level: 2 }),
    ).toHaveText(pendulum.title);
    for (const viewport of WIDTHS) {
      const at = `${String(viewport.width)} px`;
      await page.setViewportSize(viewport);
      await centreTheFigure(page);
      await settled(page);
      const drawn = await play.evaluate((button) => {
        const style = getComputedStyle(button);
        // the words as laid out, which a range holds without the hit area
        // the control lays over the still (its scrolling width counts that)
        const words = document.createRange();
        words.selectNodeContents(button);
        const text = words.getBoundingClientRect();
        const own = button.getBoundingClientRect();
        return {
          // the height of its content, which one line of its words fills
          content:
            button.clientHeight -
            parseFloat(style.paddingTop) -
            parseFloat(style.paddingBottom),
          lines: words.getClientRects().length,
          // how far the words reach past the control's padding, at either side
          past: Math.max(
            own.left + parseFloat(style.paddingLeft) - text.left,
            text.right - (own.right - parseFloat(style.paddingRight)),
          ),
          font: style.fontFamily,
          size: parseFloat(style.fontSize),
          weight: style.fontWeight,
          colour: style.color,
          rem: parseFloat(getComputedStyle(document.documentElement).fontSize),
        };
      });
      // one line of the page's typeface, at the size of the viewport's width (docs/visual.md, Facade)
      expect(drawn.font, at).toMatch(/^"?Fira Sans"?,/);
      expect(drawn.weight, at).toBe("600");
      expect(drawn.colour, at).toBe("rgb(17, 17, 17)");
      expect(drawn.size, at).toBeCloseTo(
        (viewport.width < 640 ? 0.9 : 0.95) * drawn.rem,
        1,
      );
      expect(drawn.content, at).toBeCloseTo(1.3 * drawn.size, 0);
      expect(drawn.lines, at).toBe(1);
      expect(drawn.past, at).toBeLessThanOrEqual(0.5);
      // whole: inside the still and the viewport, at the still's centre
      const box = await play.boundingBox();
      const still = await stillBox(page);
      expect(inside(box, viewport), at).toBe(true);
      expect(box?.x ?? 0, at).toBeGreaterThan(still.x);
      expect((box?.x ?? 0) + (box?.width ?? 0), at).toBeLessThan(
        still.x + still.width,
      );
      expect((box?.x ?? 0) + (box?.width ?? 0) / 2, at).toBeCloseTo(
        still.x + still.width / 2,
        0,
      );
      expect((box?.y ?? 0) + (box?.height ?? 0) / 2, at).toBeCloseTo(
        still.y + still.height / 2,
        0,
      );
      expect(box?.width ?? 0, at).toBeGreaterThanOrEqual(24);
      expect(box?.height ?? 0, at).toBeGreaterThanOrEqual(24);
    }
  });
}

for (const motion of ["no-preference", "reduce"] as const) {
  test.describe(`with ${motion === "reduce" ? "reduced motion" : "motion"}`, () => {
    test.use({ reducedMotion: motion });

    test(`FR-15 with ${motion === "reduce" ? "reduced motion" : "motion"}, the still answers a click on the whole of its box and nowhere beyond, at rest and while the pointer on it grows the play control, which keeps its own box at the still's centre; the pointer there is a hand`, async ({
      page,
    }) => {
      await atPendulum(page);
      await centreTheFigure(page);
      await page.mouse.move(0, 0);
      await settled(page);
      const play = page.locator("button.play");
      const still = await stillBox(page);
      const right = still.x + still.width;
      const bottom = still.y + still.height;
      const middle = [still.x + still.width / 2, still.y + still.height / 2];
      const [across = 0, down = 0] = middle;
      // the four corners, just inside; and just beyond each edge
      const corners = [
        [still.x + 1.5, still.y + 1.5],
        [right - 1.5, still.y + 1.5],
        [still.x + 1.5, bottom - 1.5],
        [right - 1.5, bottom - 1.5],
      ] as const;
      const beyond = [
        [still.x - 3, down],
        [right + 3, down],
        [across, still.y - 3],
        [across, bottom + 3],
      ] as const;
      // the control's own box is its words' button, not the still's, and
      // it is at the still's centre
      const own = await play.boundingBox();
      expect(own?.width ?? Infinity).toBeLessThan(still.width / 2);
      expect(own?.height ?? Infinity).toBeLessThan(still.height / 2);
      expect((own?.x ?? 0) + (own?.width ?? 0) / 2).toBeCloseTo(across, 0);
      expect((own?.y ?? 0) + (own?.height ?? 0) / 2).toBeCloseTo(down, 0);
      expect(await under(page, corners)).toEqual([
        "play",
        "play",
        "play",
        "play",
      ]);
      expect(await under(page, beyond)).not.toContain("play");

      // the pointer on the still, at a corner: the play control grows, and
      // what answers a click is still the still's box
      await page.mouse.move(still.x + 8, still.y + 8);
      await settled(page);
      await expect(play).toHaveCSS("scale", "1.06");
      const grown = await play.boundingBox();
      expect((grown?.x ?? 0) + (grown?.width ?? 0) / 2).toBeCloseTo(across, 0);
      expect((grown?.y ?? 0) + (grown?.height ?? 0) / 2).toBeCloseTo(down, 0);
      expect(await under(page, corners)).toEqual([
        "play",
        "play",
        "play",
        "play",
      ]);
      expect(await under(page, beyond)).not.toContain("play");
      expect(
        await play.evaluate(
          (button) => getComputedStyle(button, "::after").cursor,
        ),
      ).toBe("pointer");
      await expect(play).toHaveCSS("cursor", "pointer");
    });
  });
}

test("FR-15 while the recording plays, a click on the still meets the recording, not the play control, and frames nothing", async ({
  page,
}) => {
  await page.goto(designed("en"));
  await settled(page);
  await centreTheFigure(page);
  await expect(
    page.getByRole("button", { name: copy.pendulum.stop }),
  ).toBeVisible();
  await expect(page.locator("button.play")).toBeHidden();
  const still = await stillBox(page);
  const corner = [still.x + 8, still.y + 8] as const;
  expect(await under(page, [corner])).toEqual(["video"]);
  await page.mouse.click(...corner);
  await page.waitForTimeout(300);
  await expect(page.locator("iframe")).toHaveCount(0);
});

test("FR-15 the close control brings the still back, and puts the focus on the play control", async ({
  page,
}) => {
  await atPendulum(page);
  const play = page.getByRole("button", { name: copy.pendulum.play });
  await play.click();
  await page.getByRole("button", { name: copy.pendulum.close }).click();
  await expect(page.locator("iframe")).toHaveCount(0);
  await expect(page.locator("figure.facade img")).toBeVisible();
  await expect(play).toBeVisible();
  await expect(play).toBeFocused();
});

test("FR-15 Escape pressed with the focus outside the piece brings the still back", async ({
  page,
}) => {
  await atPendulum(page);
  const play = page.getByRole("button", { name: copy.pendulum.play });
  await play.click();
  // the focus on this page, on the close control the piece came with
  await page.keyboard.press("Escape");
  await expect(page.locator("iframe")).toHaveCount(0);
  await expect(play).toBeFocused();
  // and with the focus elsewhere on the page, which stays where it was
  await play.click();
  const code = sectionOf(page, "en", "pendulum").getByRole("link", {
    name: copy.pendulum.actions.code,
    exact: true,
  });
  await code.focus();
  await page.keyboard.press("Escape");
  await expect(page.locator("iframe")).toHaveCount(0);
  await expect(code).toBeFocused();
});

test("FR-15 the piece scrolled out of view gives its place back to the still", async ({
  page,
}) => {
  await atPendulum(page);
  await page.getByRole("button", { name: copy.pendulum.play }).click();
  await expect(page.locator("iframe")).toHaveCount(1);
  await scrollTo(page, 0);
  await expect(page.locator("iframe")).toHaveCount(0);
  await page.locator("figure.facade").scrollIntoViewIfNeeded();
  await expect(
    page.getByRole("button", { name: copy.pendulum.play }),
  ).toBeVisible();
});

test("FR-15 the piece scrolled out of view with the focus inside it gives the focus to the play control, and with the focus elsewhere leaves it there", async ({
  page,
}) => {
  await atPendulum(page);
  const play = page.getByRole("button", { name: copy.pendulum.play });
  const frame = page.locator("figure.facade iframe");
  await play.click();
  // into the piece, from the close control
  await page.keyboard.press("Tab");
  await expect(frame).toBeFocused();
  await scrollTo(page, 0);
  await expect(page.locator("iframe")).toHaveCount(0);
  await expect(play).toBeFocused();
  // the focus put elsewhere by the reader, then the piece scrolled away
  await page.locator("figure.facade").scrollIntoViewIfNeeded();
  await settled(page);
  await play.click();
  const code = sectionOf(page, "en", "pendulum").getByRole("link", {
    name: copy.pendulum.actions.code,
    exact: true,
  });
  await code.evaluate((link: HTMLElement) => {
    link.focus({ preventScroll: true });
  });
  await scrollTo(page, 0);
  await expect(page.locator("iframe")).toHaveCount(0);
  await expect(code).toBeFocused();
});

for (const by of ["pointer", "keyboard"] as const) {
  test(`FR-15 the play control used by ${by} moves the focus to the close control without scrolling the page`, async ({
    page,
  }) => {
    await atPendulum(page);
    // the figure's top just above the viewport: the play control in view,
    // the close control, at the top, out of it
    const top = await page
      .locator("figure.facade")
      .evaluate(
        (figure) => figure.getBoundingClientRect().top + window.scrollY,
      );
    await scrollTo(page, top + 60);
    const before = await page.evaluate(() => window.scrollY);
    const play = page.getByRole("button", { name: copy.pendulum.play });
    if (by === "pointer") {
      await play.click();
    } else {
      await play.evaluate((button: HTMLElement) => {
        button.focus({ preventScroll: true });
      });
      await page.keyboard.press("Enter");
    }
    const close = page.getByRole("button", { name: copy.pendulum.close });
    await expect(close).toBeFocused();
    expect((await close.boundingBox())?.y ?? 0).toBeLessThan(0);
    await page.waitForTimeout(200);
    expect(await page.evaluate(() => window.scrollY)).toBe(before);
  });
}

test("FR-15 the keyboard starts the piece, enters it with Tab, and closes it from the close control", async ({
  page,
}) => {
  await atPendulum(page);
  const play = page.getByRole("button", { name: copy.pendulum.play });
  await play.focus();
  await page.keyboard.press("Enter");
  const close = page.getByRole("button", { name: copy.pendulum.close });
  await expect(close).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.locator("figure.facade iframe")).toBeFocused();
  await close.focus();
  await page.keyboard.press("Space");
  await expect(page.locator("iframe")).toHaveCount(0);
  await expect(play).toBeFocused();
});

test("FR-15 the piece never starts by itself", async ({ page, away }) => {
  await page.goto(designed("en"));
  for (let top = 0; top < 8000; top += 400) {
    await scrollTo(page, top);
    await page.waitForTimeout(50);
  }
  await page.locator("figure.facade").scrollIntoViewIfNeeded();
  await page.waitForTimeout(2000);
  await expect(page.locator("iframe")).toHaveCount(0);
  expect(away).toEqual([]);
});

test.describe("on a touch screen", () => {
  test.use({ hasTouch: true });

  test("FR-15 a drag across the still that was not activated scrolls the page", async ({
    page,
    browserName,
  }) => {
    // only Chromium lets a test drag a finger across the page; the others
    // are checked for what makes this hold: nothing on the still takes the
    // touch before the reader starts the piece, the play control's hit area
    // over it included (decision 32)
    await atPendulum(page);
    const still = page.locator("figure.facade img");
    await expect(still).toHaveCSS("touch-action", "auto");
    await expect(page.locator("figure.facade")).toHaveCSS(
      "touch-action",
      "auto",
    );
    await expect(page.locator("button.play")).toHaveCSS("touch-action", "auto");
    test.skip(
      browserName !== "chromium",
      "a touch drag can be synthesised in Chromium only",
    );
    const box = await still.boundingBox();
    const before = await page.evaluate(() => window.scrollY);
    const session = await page.context().newCDPSession(page);
    // a finger put on the still, away from the play control but on the
    // hit area it lays over the still, and drawn upwards
    const x = (box?.x ?? 0) + (box?.width ?? 0) / 4;
    const from = (box?.y ?? 0) + (box?.height ?? 0) * 0.8;
    expect(await under(page, [[x, from]])).toEqual(["play"]);
    const touch = (type: "touchStart" | "touchMove" | "touchEnd", y: number) =>
      session.send("Input.dispatchTouchEvent", {
        type,
        touchPoints: type === "touchEnd" ? [] : [{ x, y }],
      });
    await touch("touchStart", from);
    for (let step = 1; step <= 10; step += 1) {
      await touch("touchMove", from - step * 25);
    }
    await touch("touchEnd", from - 250);
    await expect
      .poll(() => page.evaluate(() => window.scrollY))
      .toBeGreaterThan(before + 100);
    await expect(page.locator("iframe")).toHaveCount(0);
  });
});

test("FR-15 each project's figures show the date the content file gives them", async ({
  page,
}) => {
  await page.goto(designed("en"));
  for (const project of ["balcao", "pendulum"] as const) {
    await expect(sectionOf(page, "en", project).locator(".as-of")).toHaveText(
      copy[project].asOf,
    );
  }
});
