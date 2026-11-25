import type { Page } from "@playwright/test";

import { PAGE_COPY } from "../src/content/page/copy.ts";
import {
  designed,
  expect,
  holdElements,
  moved,
  placesOfHeld,
  scrollTo,
  sectionOf,
  settled,
  test,
} from "./designed.ts";
import { collectErrors } from "./errors.ts";

// Pendulum's recording (docs/design.md FR-15, decision 28): the piece's
// first ten seconds, asked for as the section nears, played once over the
// still when the section is in view, paused out of view and on a hidden
// tab, ended on the still with the play control, stopped at once by its
// own control; never asked for with reduced motion or when the browser
// asks to save data. Every file of it comes from this site.

test.use({ viewport: { width: 1280, height: 720 } });

const copy = PAGE_COPY.en;

/** The page's requests for the recording's files and its poster, by file name. */
function recordingRequests(page: Page): { local: string[]; away: string[] } {
  const seen = { local: [] as string[], away: [] as string[] };
  page.on("request", (request) => {
    const url = new URL(request.url());
    if (!/pendulum-start[.-](av1|h264|first)/.test(url.pathname)) return;
    const file = url.pathname.split("/").pop() ?? "";
    (url.origin === new URL(page.url()).origin ? seen.local : seen.away).push(
      file,
    );
  });
  return seen;
}

/** The recording's video element. */
function video(page: Page) {
  return page.locator("figure.facade video");
}

/** The video's state: whether it is paused, and where it is, in seconds. */
async function playback(page: Page): Promise<{ paused: boolean; at: number }> {
  return video(page).evaluate((element: HTMLVideoElement) => ({
    paused: element.paused,
    at: element.currentTime,
  }));
}

/** Waits until the recording is playing: not paused, and its time going on. */
async function playing(page: Page): Promise<void> {
  await expect.poll(async () => (await playback(page)).paused).toBe(false);
  const { at } = await playback(page);
  await expect.poll(async () => (await playback(page)).at).toBeGreaterThan(at);
}

/** Scrolls so that the figure's top is a distance below the viewport's bottom. */
async function figureBelowBy(page: Page, distance: number): Promise<void> {
  const top = await page
    .locator("figure.facade")
    .evaluate(
      (figure, below) =>
        figure.getBoundingClientRect().top +
        window.scrollY -
        window.innerHeight -
        below,
      distance,
    );
  await scrollTo(page, top);
}

/** Waits until the recording is paused. */
async function paused(page: Page): Promise<void> {
  await expect.poll(async () => (await playback(page)).paused).toBe(true);
}

/** The tab hidden or shown again, as the browser tells the page. */
async function tab(page: Page, state: "hidden" | "visible"): Promise<void> {
  await page.evaluate((visibility) => {
    Object.defineProperty(document, "visibilityState", {
      value: visibility,
      configurable: true,
    });
    document.dispatchEvent(new Event("visibilitychange"));
  }, state);
}

/**
 * Plays the video from outside the page's own code, as the browser itself
 * may take playback up again (WebKit was seen to, a moment after the
 * page's pause, as it fetched the file again), and says whether it did.
 */
async function takenUp(page: Page): Promise<boolean> {
  return video(page).evaluate((element: HTMLVideoElement) => {
    element.play().catch(() => undefined);
    return !element.paused;
  });
}

/** What may change while the recording comes and goes: the video and its sources, its controls, and the card, which stays in view as the page scrolls. */
const MOVING = ["video", "source", ".play", ".stop", ".close", ".summary"];

/** Scrolls so that a share of the figure's height is in view, at the viewport's bottom; none, or less, puts it below. */
async function figureShown(page: Page, share: number): Promise<void> {
  const top = await page.locator("figure.facade").evaluate((figure, part) => {
    const box = figure.getBoundingClientRect();
    return box.top + window.scrollY - window.innerHeight + box.height * part;
  }, share);
  await scrollTo(page, top);
}

/** What the recording's media said, from before the page's first frame: its end, with where it was then, and its errors. */
async function recordMedia(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const media: {
      ended: { at: number; duration: number }[];
      errors: string[];
    } = { ended: [], errors: [] };
    Object.assign(window, { media });
    // media events do not bubble; the document hears them on their way down
    document.addEventListener(
      "ended",
      (event) => {
        if (event.target instanceof HTMLVideoElement) {
          media.ended.push({
            at: event.target.currentTime,
            duration: event.target.duration,
          });
        }
      },
      true,
    );
    document.addEventListener(
      "error",
      (event) => {
        if (
          event.target instanceof HTMLVideoElement ||
          event.target instanceof HTMLSourceElement
        ) {
          media.errors.push(event.target.localName);
        }
      },
      true,
    );
  });
}

async function media(
  page: Page,
): Promise<{ ended: { at: number; duration: number }[]; errors: string[] }> {
  return page.evaluate(
    () =>
      (
        window as unknown as {
          media: {
            ended: { at: number; duration: number }[];
            errors: string[];
          };
        }
      ).media,
  );
}

test("FR-15 the recording is asked for only as its section nears, plays once over the still to its last frame, and ends on the still with the play control showing; every request it made was to this site, and nothing moved", async ({
  page,
  away,
}) => {
  test.setTimeout(60_000);
  const errors = collectErrors(page);
  const requests = recordingRequests(page);
  await recordMedia(page);
  await page.goto(designed("en"));
  await settled(page);
  await holdElements(page);
  const before = await placesOfHeld(page, MOVING);
  expect(requests.local).toEqual([]);
  await expect(video(page)).toHaveCount(0);

  // near: the video is over the still, on its first frame, not yet playing
  await figureBelowBy(page, 200);
  await expect(video(page)).toHaveCount(1);
  expect((await playback(page)).paused).toBe(true);
  const play = page.getByRole("button", { name: copy.pendulum.play });
  const stop = page.getByRole("button", { name: copy.pendulum.stop });
  await expect(play).toBeHidden();
  await expect(stop).toBeVisible();
  expect(moved(before, await placesOfHeld(page, MOVING))).toEqual([]);

  // in view: it plays, in the still's own box
  await page.locator("figure.facade").scrollIntoViewIfNeeded();
  await playing(page);
  const still = await page.locator("figure.facade img").boundingBox();
  const box = await video(page).boundingBox();
  for (const key of ["x", "y", "width", "height"] as const) {
    expect(Math.abs((box?.[key] ?? 0) - (still?.[key] ?? 0))).toBeLessThan(0.5);
  }
  await expect(video(page)).toHaveJSProperty("muted", true);
  await expect(video(page)).toHaveJSProperty("controls", false);
  expect(moved(before, await placesOfHeld(page, MOVING))).toEqual([]);

  // to its end, once: the still and the play control
  await expect(video(page)).toHaveCount(0, { timeout: 20_000 });
  await expect(page.locator("figure.facade img")).toBeVisible();
  await expect(play).toBeVisible();
  await expect(stop).toBeHidden();
  expect(moved(before, await placesOfHeld(page, MOVING))).toEqual([]);
  // and it was the end that took it away, at its last frame, about ten
  // seconds in, not a failure on the way (which brings the still back too)
  const { ended, errors: failures } = await media(page);
  expect(failures).toEqual([]);
  expect(ended).toHaveLength(1);
  const [last] = ended;
  expect(last?.duration ?? 0).toBeGreaterThan(9);
  expect(last?.duration ?? 0).toBeLessThan(11);
  expect(last?.at ?? 0).toBeCloseTo(last?.duration ?? -1, 1);
  await scrollTo(page, 0);
  await page.locator("figure.facade").scrollIntoViewIfNeeded();
  await settled(page);
  await page.waitForTimeout(500);
  await expect(video(page)).toHaveCount(0);

  // one poster and one of the two files, all from this site
  expect(requests.away).toEqual([]);
  const files = [...new Set(requests.local)];
  expect(files.filter((file) => file.endsWith(".webp"))).toHaveLength(1);
  expect(files.filter((file) => file.endsWith(".mp4"))).toHaveLength(1);
  expect(away).toEqual([]);
  expect(errors).toEqual([]);
});

test("FR-15 the recording pauses when its section leaves the viewport or the tab is hidden, goes on when both are back, and the stop control shows the still and the play control at once, with the focus on the play control", async ({
  page,
}) => {
  test.setTimeout(60_000);
  await page.goto(designed("en"));
  await settled(page);
  await page.locator("figure.facade").scrollIntoViewIfNeeded();
  await playing(page);

  await scrollTo(page, 0);
  await paused(page);
  await page.locator("figure.facade").scrollIntoViewIfNeeded();
  await playing(page);

  await tab(page, "hidden");
  await paused(page);
  await tab(page, "visible");
  await playing(page);

  await settled(page);
  await holdElements(page);
  const before = await placesOfHeld(page, MOVING);
  await page.getByRole("button", { name: copy.pendulum.stop }).click();
  await expect(video(page)).toHaveCount(0, { timeout: 100 });
  const play = page.getByRole("button", { name: copy.pendulum.play });
  await expect(play).toBeVisible();
  await expect(play).toBeFocused();
  await expect(page.locator("figure.facade img")).toBeVisible();
  expect(moved(before, await placesOfHeld(page, MOVING))).toEqual([]);
});

test("FR-15 out of view or on a hidden tab, the recording stays paused when playback is taken up again by anything but the page, as WebKit itself does now and then after the page's pause; and it goes on when both are back", async ({
  page,
}) => {
  test.setTimeout(60_000);
  await page.goto(designed("en"));
  await settled(page);
  await page.locator("figure.facade").scrollIntoViewIfNeeded();
  await playing(page);

  // out of view
  await scrollTo(page, 0);
  await paused(page);
  expect(await takenUp(page)).toBe(true);
  await paused(page);

  // in view again, and the tab hidden
  await page.locator("figure.facade").scrollIntoViewIfNeeded();
  await playing(page);
  await tab(page, "hidden");
  await paused(page);
  expect(await takenUp(page)).toBe(true);
  await paused(page);

  await tab(page, "visible");
  await playing(page);
});

test("FR-15 NFR-04 the keyboard reaches the stop control while the recording plays, its focus drawn, and stopping the recording from it puts the focus on the play control", async ({
  page,
}) => {
  test.setTimeout(60_000);
  await page.goto(designed("en"));
  await settled(page);
  await page.locator("figure.facade").scrollIntoViewIfNeeded();
  await playing(page);
  // the control before it in the document: the last link of Balcão's section
  await sectionOf(page, "en", "balcao")
    .getByRole("link", { name: copy.balcao.actions.design })
    .evaluate((link: HTMLElement) => {
      link.focus({ preventScroll: true });
    });
  await page.keyboard.press("Tab");
  const stop = page.getByRole("button", { name: copy.pendulum.stop });
  await expect(stop).toBeFocused();
  const outline = await stop.evaluate((element) => {
    const style = getComputedStyle(element);
    return [style.outlineStyle, parseFloat(style.outlineWidth)] as const;
  });
  expect(outline[0]).not.toBe("none");
  expect(outline[1]).toBeGreaterThanOrEqual(2);
  await page.keyboard.press("Enter");
  await expect(video(page)).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: copy.pendulum.play }),
  ).toBeFocused();
});

for (const ask of ["reduced motion", "to save data"] as const) {
  test.describe(`a browser that asks for ${ask}`, () => {
    if (ask === "reduced motion") test.use({ reducedMotion: "reduce" });

    test(`FR-15 FR-10 a browser that asks for ${ask} is asked for no video file and no poster, and shows the still and the play control`, async ({
      page,
    }) => {
      if (ask === "to save data") {
        await page.addInitScript(() => {
          Object.defineProperty(navigator, "connection", {
            value: { saveData: true },
            configurable: true,
          });
        });
      }
      const requests = recordingRequests(page);
      await page.goto(designed("en"));
      const end = await page.evaluate(
        () => document.documentElement.scrollHeight,
      );
      for (let top = 0; top < end; top += 400) await scrollTo(page, top);
      await page.locator("figure.facade").scrollIntoViewIfNeeded();
      await settled(page);
      await page.waitForTimeout(1000);
      expect(requests).toEqual({ local: [], away: [] });
      await expect(video(page)).toHaveCount(0);
      await expect(page.locator("figure.facade img")).toBeVisible();
      await expect(
        page.getByRole("button", { name: copy.pendulum.play }),
      ).toBeVisible();
      await expect(
        page.getByRole("button", { name: copy.pendulum.stop }),
      ).toBeHidden();
    });
  });
}

test("FR-15 the recording starts only once 60 % of its box is in view, and goes on while its box is only partly out of view, until the box has wholly left", async ({
  page,
}) => {
  test.setTimeout(60_000);
  await page.goto(designed("en"));
  await settled(page);
  // half of the box in view: the video is there, on its first frame, waiting
  await figureShown(page, 0.5);
  await expect(video(page)).toHaveCount(1);
  await page.waitForTimeout(800);
  expect(await playback(page)).toEqual({ paused: true, at: 0 });
  // seven tenths: it plays
  await figureShown(page, 0.7);
  await playing(page);
  // three tenths, as it leaves: it goes on
  await figureShown(page, 0.3);
  await page.waitForTimeout(300);
  await playing(page);
  // wholly out: it waits
  await figureShown(page, -0.05);
  await expect.poll(async () => (await playback(page)).paused).toBe(true);
});

test("FR-15 a recording that cannot be played gives its place to the still and the play control, with no error on the page", async ({
  page,
}) => {
  const thrown: string[] = [];
  page.on("pageerror", (error) => thrown.push(error.message));
  await recordMedia(page);
  // whether a video was made, as the section neared
  await page.addInitScript(() => {
    Object.assign(window, { madeVideo: false });
    new MutationObserver((records) => {
      if (
        records.some((record) =>
          [...record.addedNodes].some(
            (node) => node instanceof HTMLVideoElement,
          ),
        )
      ) {
        Object.assign(window, { madeVideo: true });
      }
    }).observe(document, { childList: true, subtree: true });
  });
  // neither file can be had: the first source fails, then the last
  await page.route(/pendulum-start\.(av1|h264)-[\w-]+\.mp4$/, (route) =>
    route.abort(),
  );
  await page.goto(designed("en"));
  await settled(page);
  // made as the section neared, and taken away when it could not play
  await page.locator("figure.facade").scrollIntoViewIfNeeded();
  await expect
    .poll(() =>
      page.evaluate(
        () => (window as unknown as { madeVideo: boolean }).madeVideo,
      ),
    )
    .toBe(true);
  await expect(video(page)).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: copy.pendulum.play }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: copy.pendulum.stop }),
  ).toBeHidden();
  await expect(page.locator("figure.facade img")).toBeVisible();
  const { ended, errors } = await media(page);
  expect(ended).toEqual([]);
  expect(errors).toContain("source");
  expect(thrown).toEqual([]);
});
