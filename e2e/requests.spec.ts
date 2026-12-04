import type { BrowserContext, Page } from "@playwright/test";

import { LANGUAGES } from "../src/content/site.ts";
import {
  PIECE_ORIGIN,
  designed,
  expect,
  scrollTo,
  settled,
  test,
  toTheStill,
} from "./designed.ts";
import { WALK } from "./pages.ts";

// What a visit costs the visitor (docs/design.md, NFR-05, S-1 and S-3):
// every request a walk through every page makes, what the walk leaves
// stored, and the policy that holds the designed page to it.

/** Every page a visitor can reach before launch: the sober roots, the page of an unknown path, and the designed page in its three languages. */
const EVERY_PAGE = [
  ...WALK,
  ...LANGUAGES.map((language) => designed(language)),
];

/** Reads a page to its end, so that every picture it loads as it approaches is loaded. */
async function readToTheEnd(page: Page): Promise<void> {
  const end = await page.evaluate(
    () => document.documentElement.scrollHeight - window.innerHeight,
  );
  for (let top = 0; top <= end + 400; top += 400) {
    await scrollTo(page, Math.min(top, end));
  }
  await page.waitForFunction(() =>
    [...document.images].every((image) => image.complete),
  );
}

/** Uses each control of the designed page: the recording's, the facade's, started and closed, and the copy control. */
async function useEveryControl(
  page: Page,
  context: BrowserContext,
  browserName: string,
): Promise<void> {
  if (browserName === "chromium") {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  }
  await toTheStill(page);
  await page.locator("button.play").click();
  await expect(page.locator("figure.facade iframe")).toBeVisible();
  await page.locator("button.close").click();
  const copy = page.locator("button.copy");
  await copy.click();
  await expect(copy).toHaveText((await copy.getAttribute("data-copied")) ?? "");
}

test("NFR-05 a walk through every page, each read to its end, asks nothing of another host", async ({
  page,
  baseURL,
  away,
}) => {
  const hosts = new Set<string>();
  page.on("request", (request) => hosts.add(new URL(request.url()).host));
  for (const path of EVERY_PAGE) {
    await page.goto(path);
    await readToTheEnd(page);
  }
  expect([...hosts]).toEqual([new URL(baseURL ?? "").host]);
  expect(away).toEqual([]);
});

test("NFR-05 activating the facade asks Pendulum's own site for the piece, and nothing else of another host", async ({
  page,
  away,
}) => {
  await page.goto(designed("en"));
  await readToTheEnd(page);
  expect(away).toEqual([]);
  await toTheStill(page);
  expect(away).toEqual([]);
  await page.locator("button.play").click();
  await expect(page.locator("figure.facade iframe")).toBeVisible();
  await expect
    .poll(() => away.map((address) => new URL(address).origin))
    .toEqual([PIECE_ORIGIN]);
});

test("S-1 a walk through every page, using every control, leaves no cookie and nothing stored", async ({
  page,
  context,
  browserName,
}) => {
  for (const path of EVERY_PAGE) {
    await page.goto(path);
    if (path.includes("preview")) {
      await settled(page);
      await useEveryControl(page, context, browserName);
    }
  }
  expect(await context.cookies()).toEqual([]);
  expect(
    await page.evaluate(() => ({
      cookie: document.cookie,
      local: Object.keys(localStorage),
      session: Object.keys(sessionStorage),
    })),
  ).toEqual({ cookie: "", local: [], session: [] });
});

test("S-3 the designed page's policy is in force: its own script runs, and an inline script and a frame from another origin are refused", async ({
  page,
  context,
  browserName,
}) => {
  await page.addInitScript(() => {
    const refused: string[] = [];
    Object.assign(window, { refused });
    document.addEventListener("securitypolicyviolation", (event) => {
      refused.push(event.effectiveDirective);
    });
  });
  await page.goto(designed("en"));
  await settled(page);
  // the page's own script ran: it showed the controls the HTML holds hidden
  await expect(page.locator("button.play")).toBeVisible();
  await useEveryControl(page, context, browserName);
  const refused = () =>
    page.evaluate(() => (window as unknown as { refused: string[] }).refused);
  expect(await refused()).toEqual([]);

  // a test's own evaluation is exempt from the policy's ban on eval, in
  // every engine, so that ban is checked in the policy's text (policy.test.ts)
  const inline = await page.evaluate(() => {
    const script = document.createElement("script");
    script.textContent = "window.inlineRan = true;";
    document.body.append(script);
    const frame = document.createElement("iframe");
    frame.src = "https://example.org/";
    document.body.append(frame);
    return (window as unknown as { inlineRan?: boolean }).inlineRan ?? false;
  });
  expect(inline).toBe(false);
  await expect
    .poll(async () => [...new Set(await refused())].sort())
    .toEqual(["frame-src", expect.stringMatching(/^script-src/)]);
});
