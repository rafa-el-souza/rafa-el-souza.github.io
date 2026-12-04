import {
  test as base,
  expect,
  type BrowserContext,
  type Locator,
  type Page,
} from "@playwright/test";

import {
  FRAGMENTS,
  LOCALES,
  ORIGIN,
  PIECE,
  PREVIEW_PATH,
  type Language,
  type Section,
} from "../src/content/site.ts";

// What the tests of the designed page share (docs/design.md §3, §4): its
// addresses under the preview path, and a guard that keeps every request on
// this machine. The author's other sites (Pendulum's piece, Balcão's demo)
// are never requested: they count visits, and a test is not a visit.

/** The designed page of a language, under the preview path until launch, relative to the server under test. */
export function designed(language: Language, rest = ""): string {
  return `.${PREVIEW_PATH}${LOCALES[language].path.slice(1)}${rest}`;
}

/** A section's own address in a language (FR-04). */
export function sectionAddress(language: Language, section: Section): string {
  return designed(language, `#${FRAGMENTS[section][language]}`);
}

/** A section of the page as it is in a language. */
export function sectionOf(
  page: Page,
  language: Language,
  section: Section,
): Locator {
  return page.locator(`section#${FRAGMENTS[section][language]}`);
}

/** The origin of the live piece, which the facade frames (FR-15). */
export const PIECE_ORIGIN = new URL(PIECE).origin;

/** The host of the author's domain and of every site under it. */
const OWN_DOMAIN = new URL(ORIGIN).hostname;

/**
 * What a stub answers in place of the author's other sites: an empty page
 * on a dark ground, so that the frame of the piece shows where it is.
 */
export const STUB_PAGE =
  '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>stub</title></head><body style="margin:0;background:#0b0b0b"></body></html>';

/**
 * Keeps every request of a context on this machine, and records each that
 * was meant for another host: a page of the author's domain is answered
 * by the stub, anything else is refused.
 */
export async function stayHere(
  context: BrowserContext,
  local: string,
): Promise<string[]> {
  const away: string[] = [];
  await context.route(
    (url) => url.host !== local,
    async (route) => {
      const url = new URL(route.request().url());
      away.push(url.href);
      const own =
        url.hostname === OWN_DOMAIN || url.hostname.endsWith(`.${OWN_DOMAIN}`);
      await (own
        ? route.fulfill({ contentType: "text/html", body: STUB_PAGE })
        : route.abort("blockedbyclient"));
    },
  );
  return away;
}

/**
 * Playwright's test, with the guard on every context it opens: `away`
 * lists what the page asked of another host. A test that needs the
 * browser's own handling of a navigation, which Chromium gives up while
 * requests are intercepted (its transitions between documents), runs
 * `guarded: false`: nothing is intercepted, and the test fails if the page
 * asked anything of another host.
 */
export const test = base.extend<{ away: string[]; guarded: boolean }>({
  guarded: [true, { option: true }],
  away: [
    async ({ context, baseURL, guarded }, use) => {
      const local = new URL(baseURL ?? "").host;
      if (guarded) {
        await use(await stayHere(context, local));
        return;
      }
      const away: string[] = [];
      context.on("request", (request) => {
        const url = new URL(request.url());
        if (url.host !== local) away.push(url.href);
      });
      await use(away);
      expect(away, "requests to another host").toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };

/**
 * Waits until the fonts have loaded and nothing is animating: the page as
 * it stays. Two frames go by first, so that what the last change started
 * (an observer's report, the transition it sets off) has started.
 */
export async function settled(page: Page): Promise<void> {
  await page.evaluate(() =>
    document.fonts.ready.then(
      () =>
        new Promise<void>((resolve) => {
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              resolve();
            });
          });
        }),
    ),
  );
  await page.waitForFunction(() =>
    document
      .getAnimations()
      .every((animation) => animation.playState !== "running"),
  );
}

/** Scrolls the page to a vertical position at once, and waits a frame for the page to draw it. */
export async function scrollTo(page: Page, top: number): Promise<void> {
  await page.evaluate(
    (y) =>
      new Promise<void>((resolve) => {
        window.scrollTo({ top: y, behavior: "instant" });
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            resolve();
          });
        });
      }),
    top,
  );
}

/** A box in the viewport's coordinates. */
export interface Box {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

/** Whether a box lies wholly inside the viewport. */
export function inside(
  box: Box | null,
  viewport: { width: number; height: number } | null,
): boolean {
  if (box === null || viewport === null) return false;
  return (
    box.width > 0 &&
    box.height > 0 &&
    box.x >= -0.5 &&
    box.y >= -0.5 &&
    box.x + box.width <= viewport.width + 0.5 &&
    box.y + box.height <= viewport.height + 0.5
  );
}

/**
 * Keeps the elements of the page as they are now, to measure the same
 * elements again later: an element added since is not among them.
 */
export async function holdElements(page: Page): Promise<void> {
  await page.evaluate(() => {
    Object.assign(window, {
      held: [...document.body.querySelectorAll("*")],
    });
  });
}

/**
 * Where each held element is in the document (its box plus the scroll),
 * leaving out those inside any of the selectors: the elements whose change
 * is the point. Rounded to a tenth of a pixel; an element with no box has
 * no place.
 */
export async function placesOfHeld(
  page: Page,
  except: readonly string[] = [],
): Promise<number[][]> {
  return page.evaluate((skip) => {
    const held = (window as unknown as { held: Element[] }).held;
    const round = (value: number) => Math.round(value * 10) / 10;
    return held
      .filter((element) => !skip.some((selector) => element.closest(selector)))
      .map((element) => {
        // an element drawn as no box (hidden, or its box given to its children) has no place
        if (element.getClientRects().length === 0) return [];
        const box = element.getBoundingClientRect();
        return [
          round(box.left + window.scrollX),
          round(box.top + window.scrollY),
          round(box.width),
          round(box.height),
        ];
      });
  }, except);
}

/**
 * The held elements that are not where they were, to half a pixel (an
 * engine that scrolls by fractions of a pixel reads the same place a tenth
 * apart), each with its place before and after.
 */
export function moved(
  before: readonly (readonly number[])[],
  after: readonly (readonly number[])[],
): string[] {
  if (before.length !== after.length) {
    return [`${String(before.length)} elements, then ${String(after.length)}`];
  }
  return before.flatMap((place, index) => {
    const now = after[index] ?? [];
    const same =
      place.length === now.length &&
      place.every((value, at) => Math.abs(value - (now[at] ?? NaN)) <= 0.5);
    return same
      ? []
      : [`#${String(index)}: ${place.join(",")} then ${now.join(",")}`];
  });
}

/**
 * Records, from before the page's first frame, every transition and
 * animation that starts in it: what moved, and how.
 */
export async function recordMotion(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const motion: {
      kind: string;
      target: string;
      property: string;
      at: number;
      // whether the address's fragment was matched to its section yet
      matched: boolean;
      duration: number;
      delay: number;
    }[] = [];
    Object.assign(window, { motion });
    // an element by its name and classes, and one without classes by its parent's too
    const describe = (target: EventTarget | null): string => {
      if (!(target instanceof Element)) return "";
      const classes = [...target.classList].join(".");
      if (classes !== "") return `${target.localName}.${classes}`;
      const parent = target.parentElement;
      return parent === null
        ? target.localName
        : `${describe(parent)} > ${target.localName}`;
    };
    // a time as a computed style writes it, in milliseconds
    const ms = (time: string) =>
      parseFloat(time) * (time.trim().endsWith("ms") ? 1 : 1000);
    const timing = (
      target: EventTarget | null,
      kind: "animation" | "transition",
      name: string,
    ) => {
      if (!(target instanceof Element)) return { duration: 0, delay: 0 };
      const found = target
        .getAnimations()
        .find((animation) =>
          animation instanceof CSSAnimation
            ? animation.animationName === name
            : animation instanceof CSSTransition &&
              animation.transitionProperty === name,
        );
      if (found !== undefined) {
        const { duration = 0, delay = 0 } = found.effect?.getTiming() ?? {};
        return { duration: Number(duration), delay };
      }
      // one already over when its start is heard (WebKit can report a short
      // animation's start after its end): its timing as the style gives it
      const style = getComputedStyle(target);
      const [names, durations, delays] =
        kind === "animation"
          ? [style.animationName, style.animationDuration, style.animationDelay]
          : [
              style.transitionProperty,
              style.transitionDuration,
              style.transitionDelay,
            ];
      const at = names
        .split(",")
        .map((each) => each.trim())
        .indexOf(name);
      if (at < 0) return { duration: 0, delay: 0 };
      // a shorter list of times repeats, as CSS repeats it
      const pick = (list: string) => {
        const times = list.split(",");
        return ms(times[at % times.length] ?? "0s");
      };
      return { duration: pick(durations), delay: pick(delays) };
    };
    document.addEventListener(
      "animationstart",
      (event) => {
        motion.push({
          kind: "animation",
          target: describe(event.target),
          property: event.animationName,
          at: performance.now(),
          matched: document.querySelector(":target") !== null,
          ...timing(event.target, "animation", event.animationName),
        });
      },
      true,
    );
    document.addEventListener(
      "transitionrun",
      (event) => {
        motion.push({
          kind: "transition",
          target: describe(event.target),
          property: event.propertyName,
          at: performance.now(),
          matched: document.querySelector(":target") !== null,
          ...timing(event.target, "transition", event.propertyName),
        });
      },
      true,
    );
  });
}

/** What moved in the page since it was recorded, from a time on. */
export async function motionSince(
  page: Page,
  from = 0,
): Promise<{ kind: string; target: string; property: string }[]> {
  return (await timedMotionSince(page, from)).map(
    ({ kind, target, property }) => ({ kind, target, property }),
  );
}

/** What moved in the page since it was recorded, from a time on, with each motion's duration and delay. */
export async function timedMotionSince(
  page: Page,
  from = 0,
): Promise<
  {
    kind: string;
    target: string;
    property: string;
    duration: number;
    delay: number;
  }[]
> {
  return page.evaluate(
    (since) =>
      (
        window as unknown as {
          motion: {
            kind: string;
            target: string;
            property: string;
            at: number;
            duration: number;
            delay: number;
          }[];
        }
      ).motion
        .filter((each) => each.at >= since)
        .map(({ kind, target, property, duration, delay }) => ({
          kind,
          target,
          property,
          duration,
          delay,
        })),
    from,
  );
}

/**
 * The animations that showed something since a time: those of no duration
 * and no delay are left out, as an entrance applied with no length is
 * finished before its first frame.
 */
export async function shownAnimationsSince(
  page: Page,
  from = 0,
): Promise<{ target: string; property: string }[]> {
  return (await timedMotionSince(page, from))
    .filter(
      (each) =>
        each.kind === "animation" && (each.duration > 0 || each.delay > 0),
    )
    .map(({ target, property }) => ({ target, property }));
}

/**
 * The animations that showed something and started once the address's
 * fragment was matched to its section (`:target`). Chromium and Firefox
 * match it before their first frame; WebKit draws its first frames at the
 * page's top and matches it after the load, and the entrance starts in
 * those frames (decision 43).
 */
export async function shownAnimationsAtAddress(
  page: Page,
): Promise<{ target: string; property: string }[]> {
  await page.waitForFunction(() => document.querySelector(":target") !== null);
  return page.evaluate(() =>
    (
      window as unknown as {
        motion: {
          kind: string;
          target: string;
          property: string;
          matched: boolean;
          duration: number;
          delay: number;
        }[];
      }
    ).motion
      .filter(
        (each) =>
          each.kind === "animation" &&
          each.matched &&
          (each.duration > 0 || each.delay > 0),
      )
      .map(({ target, property }) => ({ target, property })),
  );
}

/** Whether the page will play Pendulum's recording: neither less motion nor saving data is asked for. */
async function recordingExpected(page: Page): Promise<boolean> {
  return page.evaluate(
    () =>
      !matchMedia("(prefers-reduced-motion: reduce)").matches &&
      (navigator as Navigator & { connection?: { saveData?: boolean } })
        .connection?.saveData !== true,
  );
}

/**
 * Scrolls Pendulum's figure into view and, where its recording comes, stops
 * it with its own control: the still and the play control, as they are
 * after the recording. The pointer is then taken off the still, where the
 * stop control left it: anywhere on the still it grows the play control
 * (decision 32), and the tests start from the control at rest.
 */
export async function toTheStill(page: Page): Promise<void> {
  const figure = page.locator("figure.facade");
  await figure.scrollIntoViewIfNeeded();
  await settled(page);
  if (await recordingExpected(page)) {
    const stop = figure.locator("button.stop");
    await expect(stop).toBeVisible();
    await stop.click();
    await page.mouse.move(0, 0);
  }
  await expect(figure.locator("video")).toHaveCount(0);
  await expect(figure.locator("button.play")).toBeVisible();
  await settled(page);
}
