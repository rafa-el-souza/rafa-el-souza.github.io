import { expect, test } from "vitest";

import {
  ADDRESSES,
  COUNTER,
  CV_FILES,
  EMAIL,
  LINKS,
  OPEN_SOURCE_LINKS,
  ORIGIN,
} from "../content/site.ts";
import {
  countAddress,
  counts,
  declined,
  eventAddress,
  eventName,
  linkAction,
  takeSource,
} from "./count.ts";

test("FR-23 the source tag is read from the address and taken out of it, the fragment and any other query kept", () => {
  expect(takeSource(`${ORIGIN}/en/?ref=cv#balcao`)).toEqual({
    source: "cv",
    shown: "/en/#balcao",
  });
  expect(takeSource(`${ORIGIN}/?a=1&ref=li&b=2`)).toEqual({
    source: "li",
    shown: "/?a=1&b=2",
  });
  expect(takeSource(`${ORIGIN}/es/#contacto`)).toEqual({
    source: undefined,
    shown: "/es/#contacto",
  });
  // an empty tag is no source, and still leaves the address
  expect(takeSource(`${ORIGIN}/?ref=#pendulum`)).toEqual({
    source: undefined,
    shown: "/#pendulum",
  });
  expect(takeSource(`${ORIGIN}/?ref=%20gh%20`).source).toBe("gh");
});

test("FR-23 a count names the path, the referrer, the source and the screen's width, and nothing else of the visit", () => {
  const sent = new URL(
    countAddress(
      { path: "/en/", referrer: "", source: "cv", width: 390, bot: false },
      "k3x9a",
    ),
  );
  expect(`${sent.origin}${sent.pathname}`).toBe(COUNTER);
  expect(Object.fromEntries(sent.searchParams)).toEqual({
    p: "/en/",
    q: "?ref=cv",
    s: "390",
    rnd: "k3x9a",
  });
  const plain = new URL(
    countAddress(
      {
        path: "/",
        referrer: "https://www.linkedin.com/",
        width: 1280,
        bot: true,
      },
      "a",
    ),
  );
  expect(Object.fromEntries(plain.searchParams)).toEqual({
    p: "/",
    r: "https://www.linkedin.com/",
    s: "1280",
    b: "153",
    rnd: "a",
  });
});

test("FR-23 Global Privacy Control and Do Not Track each turn the count off", () => {
  expect(declined({})).toBe(false);
  expect(declined({ globalPrivacyControl: false, doNotTrack: null })).toBe(
    false,
  );
  expect(declined({ doNotTrack: "0" })).toBe(false);
  expect(declined({ doNotTrack: "unspecified" })).toBe(false);
  expect(declined({ globalPrivacyControl: true })).toBe(true);
  expect(declined({ doNotTrack: "1" })).toBe(true);
});

test("FR-23 only the site's own address counts: not the build on a machine, a copy elsewhere or a file", () => {
  expect(counts(ORIGIN)).toBe(true);
  expect(counts("http://rafasouza.dev.br")).toBe(false);
  expect(counts("https://www.rafasouza.dev.br")).toBe(false);
  expect(counts("https://rafa-el-souza.github.io")).toBe(false);
  expect(counts("http://127.0.0.1:4173")).toBe(false);
  expect(counts("null")).toBe(false);
});

test("FR-23 an event is named by the page's language, its kind and what it is of", () => {
  expect(eventName("en", "arrival", "balcao")).toBe("en/arrival/balcao");
  expect(eventName("pt", "seen", "path")).toBe("pt/seen/path");
  expect(eventName("es", "click", "opening-cv-en")).toBe(
    "es/click/opening-cv-en",
  );
});

test("FR-23 an event's count names the event alone, flagged as one", () => {
  const sent = new URL(eventAddress("en/click/opening-cv-en", false, "x1"));
  expect(`${sent.origin}${sent.pathname}`).toBe(COUNTER);
  expect(Object.fromEntries(sent.searchParams)).toEqual({
    p: "en/click/opening-cv-en",
    e: "true",
    rnd: "x1",
  });
  expect(
    new URL(eventAddress("pt/seen/path", true, "x2")).searchParams.get("b"),
  ).toBe("153");
});

test("FR-23 a link is counted by what it leads to: the CV in its language, the e-mail, a profile, a project's demo, code or document, this site's code, an open-source link", () => {
  const at = `${ORIGIN}/preview/en/`;
  const action = (href: string) => linkAction(new URL(href, at).href);
  expect(action("../../cv/rafa-souza-cv-en.pdf")).toBe("cv-en");
  expect(action(CV_FILES.pt)).toBe("cv-pt");
  expect(action(`mailto:${EMAIL}`)).toBe("email");
  expect(action(ADDRESSES.linkedin)).toBe("linkedin");
  expect(action(ADDRESSES.github)).toBe("github");
  expect(action(LINKS.balcao.demo)).toBe("demo");
  expect(action(LINKS.balcao.code)).toBe("code");
  expect(action(LINKS.balcao.design)).toBe("design");
  expect(action(LINKS.pendulum.open)).toBe("open");
  expect(action(LINKS.pendulum.code)).toBe("code");
  expect(action(LINKS.pendulum.check)).toBe("check");
  expect(action(LINKS.source)).toBe("source");
  expect(OPEN_SOURCE_LINKS.flat().map((link) => action(link.href))).toEqual([
    "pr-15451",
    "sandbox-ai",
    "vmlease",
    "vmseed",
  ]);
  // a link the page does not name as an action is not counted
  expect(action("./")).toBeUndefined();
  expect(action("#opening")).toBeUndefined();
  expect(action("https://example.org/")).toBeUndefined();
});
