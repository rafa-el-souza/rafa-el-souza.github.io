import type { BrowserContext } from "@playwright/test";

import {
  COUNTER,
  LOCALES,
  ORIGIN,
  PREVIEW_PATH,
  type Language,
} from "../src/content/site.ts";
import { expect, sectionOf, settled, test } from "./designed.ts";

// The visit counter (docs/design.md FR-23, S-7). It counts at the site's own
// address alone, so these tests load the build under that address: every
// request for it is answered by the server under test, and the counter's
// requests are recorded and answered here, or refused. Nothing reaches the
// network.

/** The counter's host. */
const COUNTER_HOST = new URL(COUNTER).host;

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

test("FR-23 at the site's address, /en/?ref=cv#balcao counts one visit with the source cv, and the address shows /en/#balcao", async ({
  page,
  context,
  baseURL,
  away,
}) => {
  const counted = await serveTheSite(context, baseURL, "answers");
  const hosts = new Set<string>();
  page.on("request", (request) => hosts.add(new URL(request.url()).host));
  await page.goto(atTheSite("en", "?ref=cv#balcao"));
  await expect.poll(() => counted.length).toBe(1);
  const [count] = counted;
  expect(count?.searchParams.get("p")).toBe(`${PREVIEW_PATH}en/`);
  expect(count?.searchParams.get("q")).toBe("?ref=cv");
  expect(page.url()).toBe(atTheSite("en", "#balcao"));
  await expect(sectionOf(page, "en", "balcao")).toBeInViewport();
  await settled(page);
  expect(counted).toHaveLength(1);
  expect([...hosts].sort()).toEqual([new URL(ORIGIN).host, COUNTER_HOST]);
  expect(away).toEqual([]);
  expect(await context.cookies()).toEqual([]);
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
  await expect.poll(() => counted.length).toBe(1);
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
