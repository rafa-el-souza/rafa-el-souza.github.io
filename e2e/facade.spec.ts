import type { Page } from "@playwright/test";

import { PAGE_COPY } from "../src/content/page/copy.ts";
import { PIECE } from "../src/content/site.ts";
import {
  PIECE_ORIGIN,
  designed,
  expect,
  holdElements,
  moved,
  placesOfHeld,
  scrollTo,
  sectionOf,
  settled,
  test,
  toTheStill,
} from "./designed.ts";
import { collectErrors } from "./errors.ts";

// Pendulum's facade (docs/design.md FR-15, decisions 24 and 28): a still
// with a play control; the live piece, framed from Pendulum's own site, only
// when the reader asks, in the still's place, with a close control; and the
// still again on close, on Escape and out of view. Each test starts where
// the recording has been stopped with its own control (recording.spec.ts
// tests the recording). Pendulum's site is never requested: the guard
// answers its origin with a stub page (designed.ts).

test.use({ viewport: { width: 1280, height: 720 } });

const copy = PAGE_COPY.en;

/** The English page, scrolled to Pendulum's still, past the recording, settled. */
async function atPendulum(page: Page): Promise<void> {
  await page.goto(designed("en"));
  await settled(page);
  await toTheStill(page);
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
    // touch before the reader starts the piece
    await atPendulum(page);
    const still = page.locator("figure.facade img");
    await expect(still).toHaveCSS("touch-action", "auto");
    await expect(page.locator("figure.facade")).toHaveCSS(
      "touch-action",
      "auto",
    );
    test.skip(
      browserName !== "chromium",
      "a touch drag can be synthesised in Chromium only",
    );
    const box = await still.boundingBox();
    const before = await page.evaluate(() => window.scrollY);
    const session = await page.context().newCDPSession(page);
    // a finger put on the still, away from the play control, and drawn upwards
    const x = (box?.x ?? 0) + (box?.width ?? 0) / 4;
    const from = (box?.y ?? 0) + (box?.height ?? 0) * 0.8;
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
