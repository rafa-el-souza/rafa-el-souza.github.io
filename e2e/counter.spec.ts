import type { BrowserContext, Page } from "@playwright/test";

import {
  COUNTER,
  LOCALES,
  ORIGIN,
  PREVIEW_PATH,
  type Language,
} from "../src/content/site.ts";
import {
  expect,
  scrollTo,
  sectionOf,
  settled,
  test,
  toTheStill,
} from "./designed.ts";

// The visit counter (docs/design.md FR-23, S-7). It counts at the site's own
// address alone, so these tests load the build under that address: every
// request for it is answered by the server under test, and the counter's
// requests are recorded and answered here, or refused. Nothing reaches the
// network.

/** The counter's host. */
const COUNTER_HOST = new URL(COUNTER).host;

/** The counts that are visits. */
function visits(counted: readonly URL[]): URL[] {
  return counted.filter((count) => !count.searchParams.has("e"));
}

/** The names of the counts that are events, in the order they were sent. */
function events(counted: readonly URL[]): string[] {
  return counted
    .filter((count) => count.searchParams.get("e") === "true")
    .map((count) => count.searchParams.get("p") ?? "");
}

/** Scrolls the page to its end and back to its top, a step at a time. */
async function readDownAndUp(page: Page): Promise<void> {
  const end = await page.evaluate(
    () => document.documentElement.scrollHeight - window.innerHeight,
  );
  for (let top = 0; top <= end + 300; top += 300) {
    await scrollTo(page, Math.min(top, end));
  }
  await scrollTo(page, 0);
  await settled(page);
}

/** The designed page of a language at the site's own address, with what follows its path. */
function atTheSite(language: Language, rest = ""): string {
  return `${ORIGIN}${PREVIEW_PATH}${LOCALES[language].path.slice(1)}${rest}`;
}

/**
 * Serves the site's own address from the server under test, and records
 * every request for the counter: answered as the service answers, with an
 * empty image, or refused, as an unreachable host is.
 */
async function serveTheSite(
  context: BrowserContext,
  baseURL: string | undefined,
  counter: "answers" | "unreachable",
): Promise<URL[]> {
  const local = new URL(baseURL ?? "");
  await context.route(`${ORIGIN}/**`, async (route) => {
    const url = new URL(route.request().url());
    // without the site's host, which Firefox passes on and the server under test refuses
    const headers = Object.fromEntries(
      Object.entries(route.request().headers()).filter(
        ([name]) => name.toLowerCase() !== "host",
      ),
    );
    const response = await route.fetch({
      url: new URL(`${url.pathname}${url.search}`, local).href,
      headers,
    });
    await route.fulfill({ response });
  });
  const counted: URL[] = [];
  await context.route(`${COUNTER}*`, async (route) => {
    counted.push(new URL(route.request().url()));
    await (counter === "answers"
      ? route.fulfill({ status: 200, contentType: "image/gif", body: "" })
      : route.abort("connectionrefused"));
  });
  return counted;
}

test("FR-23 at the site's address, /en/?ref=cv#balcao counts one visit with the source cv, the arrival at Balcão and Balcão seen, and the address shows /en/#balcao", async ({
  page,
  context,
  baseURL,
  away,
}) => {
  const counted = await serveTheSite(context, baseURL, "answers");
  const hosts = new Set<string>();
  page.on("request", (request) => hosts.add(new URL(request.url()).host));
  await page.goto(atTheSite("en", "?ref=cv#balcao"));
  await expect.poll(() => visits(counted).length).toBe(1);
  const [visit] = visits(counted);
  expect(visit?.searchParams.get("p")).toBe(`${PREVIEW_PATH}en/`);
  expect(visit?.searchParams.get("q")).toBe("?ref=cv");
  expect(page.url()).toBe(atTheSite("en", "#balcao"));
  await expect(sectionOf(page, "en", "balcao")).toBeInViewport();
  await expect
    .poll(() => events(counted))
    .toEqual(expect.arrayContaining(["en/arrival/balcao", "en/seen/balcao"]));
  await settled(page);
  expect(visits(counted)).toHaveLength(1);
  expect([...hosts].sort()).toEqual([new URL(ORIGIN).host, COUNTER_HOST]);
  expect(away).toEqual([]);
  expect(await context.cookies()).toEqual([]);
});

test("FR-23 each section is counted the first time its heading comes into view, and not again", async ({
  page,
  context,
  baseURL,
}) => {
  const counted = await serveTheSite(context, baseURL, "answers");
  await page.goto(atTheSite("pt"));
  await settled(page);
  await readDownAndUp(page);
  await readDownAndUp(page);
  await expect
    .poll(() => events(counted).sort())
    .toEqual(
      ["balcao", "contact", "opening", "path", "pendulum"].map(
        (section) => `pt/seen/${section}`,
      ),
    );
  expect(visits(counted)).toHaveLength(1);
});

test("FR-23 each action is counted the first time it is used, named by its place and the page's language", async ({
  page,
  context,
  baseURL,
}) => {
  const counted = await serveTheSite(context, baseURL, "answers");
  await page.goto(atTheSite("en"));
  await settled(page);
  await toTheStill(page);
  for (let time = 0; time < 2; time++) {
    await page.locator("button.play").click();
    await expect(page.locator("figure.facade iframe")).toBeVisible();
    await page.locator("button.close").click();
  }
  const copy = page.locator("button.copy");
  await copy.click();
  await copy.click();
  await expect
    .poll(() => events(counted).filter((name) => name.includes("/click/")))
    .toEqual(["en/click/pendulum-play", "en/click/contact-email-copy"]);
  await settled(page);
  expect(
    events(counted).filter((name) => name.includes("/click/")),
  ).toHaveLength(2);
});

test("FR-23 following a link out of the page still counts its click", async ({
  page,
  context,
  baseURL,
}) => {
  const counted = await serveTheSite(context, baseURL, "answers");
  await page.goto(atTheSite("es"));
  await settled(page);
  // the card beside the Opening, which holds its actions
  await page
    .locator(".summary")
    .getByRole("link", { name: "GitHub" })
    .click({ noWaitAfter: true });
  await expect.poll(() => events(counted)).toContain("es/click/opening-github");
});

const REFUSALS = {
  "Global Privacy Control": () => {
    Object.defineProperty(Navigator.prototype, "globalPrivacyControl", {
      get: () => true,
    });
  },
  "Do Not Track": () => {
    Object.defineProperty(Navigator.prototype, "doNotTrack", {
      get: () => "1",
    });
  },
};

for (const [signal, sendIt] of Object.entries(REFUSALS)) {
  test(`FR-23 with ${signal} on, no request leaves the site's own origin, and the source still leaves the address`, async ({
    page,
    context,
    baseURL,
    away,
  }) => {
    const counted = await serveTheSite(context, baseURL, "answers");
    await page.addInitScript(sendIt);
    const hosts = new Set<string>();
    page.on("request", (request) => hosts.add(new URL(request.url()).host));
    await page.goto(atTheSite("pt", "?ref=li#contato"));
    await settled(page);
    expect(page.url()).toBe(atTheSite("pt", "#contato"));
    await page.locator("button.copy").click();
    await readDownAndUp(page);
    expect(counted).toEqual([]);
    expect([...hosts]).toEqual([new URL(ORIGIN).host]);
    expect(away).toEqual([]);
  });
}

test("FR-23 with the counter's host unreachable, the page throws no error and its script does the rest of its work", async ({
  page,
  context,
  baseURL,
}) => {
  const counted = await serveTheSite(context, baseURL, "unreachable");
  const thrown: string[] = [];
  page.on("pageerror", (error) => thrown.push(error.message));
  await page.goto(atTheSite("es", "?ref=gh#balcao"));
  await expect.poll(() => visits(counted).length).toBe(1);
  await settled(page);
  expect(page.url()).toBe(atTheSite("es", "#balcao"));
  // the other modules ran: the copy control is shown, and the language links carry the section
  await expect(page.locator("button.copy")).toBeVisible();
  await expect(page.locator('nav.languages a[hreflang="en"]')).toHaveAttribute(
    "href",
    /#balcao$/,
  );
  expect(thrown).toEqual([]);
});

test("FR-23 at any other address, as on this machine, nothing is counted and the source still leaves the address", async ({
  page,
  baseURL,
  away,
}) => {
  const hosts = new Set<string>();
  page.on("request", (request) => hosts.add(new URL(request.url()).host));
  await page.goto(`.${PREVIEW_PATH}en/?ref=cv#balcao`);
  await settled(page);
  expect(new URL(page.url()).search).toBe("");
  expect(new URL(page.url()).hash).toBe("#balcao");
  expect([...hosts]).toEqual([new URL(baseURL ?? "").host]);
  expect(away).toEqual([]);
});
