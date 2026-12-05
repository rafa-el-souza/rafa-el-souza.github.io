import {
  ADDRESSES,
  COUNTER,
  CV_FILES,
  FRAGMENTS,
  LINKS,
  OPEN_SOURCE_LINKS,
  ORIGIN,
  SECTIONS,
  type CvLanguage,
  type Language,
} from "../content/site.ts";
import { languageOf, sectionNamed } from "./languages.ts";

/** The query parameter of a link the author spreads that names its source (`?ref=cv`). */
const SOURCE = "ref";

/**
 * The value GoatCounter takes as the flag of a browser driven by a program
 * (WebDriver), which it then does not count; its own script sends the same.
 */
const DRIVEN = "153";

/**
 * The source tag of an address, if it carries one, and the address as it
 * is to be shown: its path, the rest of its query and its fragment, without
 * the tag. An empty tag is no source, and is taken out too.
 */
export function takeSource(href: string): {
  source: string | undefined;
  shown: string;
} {
  const url = new URL(href);
  const source = url.searchParams.get(SOURCE)?.trim() ?? "";
  url.searchParams.delete(SOURCE);
  return {
    source: source === "" ? undefined : source,
    shown: `${url.pathname}${url.search}${url.hash}`,
  };
}

/** What a count says of a visit (docs/design.md S-7). */
export interface Visit {
  readonly path: string;
  /** The address the reader came from, as the browser gives it; empty when it gives none. */
  readonly referrer: string;
  readonly source?: string;
  /** The screen's width, in CSS pixels. */
  readonly width: number;
  /** Whether the browser is driven by a program. */
  readonly bot: boolean;
}

/**
 * The address that counts a visit: GoatCounter's `/count`, whose parameters
 * its documentation says are stable. The source goes as the query GoatCounter
 * reads a campaign's source from; `random` keeps any cache from answering in
 * the service's place. An empty value is left out.
 */
export function countAddress(visit: Visit, random: string): string {
  const parameters = new URLSearchParams();
  const add = (key: string, value: string) => {
    if (value !== "") parameters.set(key, value);
  };
  add("p", visit.path);
  add("r", visit.referrer);
  add(
    "q",
    visit.source === undefined
      ? ""
      : `?${new URLSearchParams({ [SOURCE]: visit.source }).toString()}`,
  );
  add("s", String(visit.width));
  add("b", visit.bot ? DRIVEN : "");
  add("rnd", random);
  return `${COUNTER}?${parameters.toString()}`;
}

/** Whether the reader's browser asks not to be counted: Global Privacy Control, or Do Not Track. */
export function declined(navigator: {
  readonly globalPrivacyControl?: boolean;
  readonly doNotTrack?: string | null;
}): boolean {
  return (
    navigator.globalPrivacyControl === true || navigator.doNotTrack === "1"
  );
}

/**
 * Whether a page at this origin counts: the site's own address alone, so
 * that the build on a machine, CI's runs, a copy served elsewhere and a
 * file opened from disk count nothing.
 */
export function counts(origin: string): boolean {
  return origin === ORIGIN;
}

/**
 * The kinds of event (FR-23): the section an address named on arrival, a
 * section the first time its heading comes into view, and an action the
 * first time it is used.
 */
export type EventKind = "arrival" | "seen" | "click";

/** An event's name: the page's language, the kind, and what it is of (`en/click/opening-cv-en`). */
export function eventName(
  language: Language,
  kind: EventKind,
  what: string,
): string {
  return `${language}/${kind}/${what}`;
}

/**
 * The address that counts an event: GoatCounter's `/count` with the event's
 * name as its path and the flag that makes it an event, and nothing of the
 * visit.
 */
export function eventAddress(
  name: string,
  bot: boolean,
  random: string,
): string {
  const parameters = new URLSearchParams({ p: name, e: "true" });
  if (bot) parameters.set("b", DRIVEN);
  parameters.set("rnd", random);
  return `${COUNTER}?${parameters.toString()}`;
}

/** The links out that the page counts, by the address they lead to, each with its action's name. */
const LINK_ACTIONS: ReadonlyMap<string, string> = new Map(
  [
    [ADDRESSES.linkedin, "linkedin"],
    [ADDRESSES.github, "github"],
    [LINKS.balcao.demo, "demo"],
    [LINKS.balcao.code, "code"],
    [LINKS.balcao.design, "design"],
    [LINKS.pendulum.open, "open"],
    [LINKS.pendulum.code, "code"],
    [LINKS.pendulum.check, "check"],
    [LINKS.source, "source"],
    ...OPEN_SOURCE_LINKS.flat().map(
      ({ text, href }) => [href, text.replace(/^#/, "pr-")] as const,
    ),
  ].map(([href, name]) => [new URL(href).href, name] as const),
);

/**
 * The action a link is, by where it leads: a CV file of this site (`cv-en`),
 * the e-mail, or one of the links out the page names. Any other link is no
 * action, and is not counted.
 */
export function linkAction(href: string): string | undefined {
  const url = new URL(href);
  if (url.protocol === "mailto:") return "email";
  if (url.origin === ORIGIN) {
    const languages = Object.keys(CV_FILES) as CvLanguage[];
    const cv = languages.find(
      (language) => CV_FILES[language] === url.pathname,
    );
    return cv === undefined ? undefined : `cv-${cv}`;
  }
  return LINK_ACTIONS.get(url.href);
}

/**
 * The action a click is, named with where it is (`opening-cv-en`): the
 * header, or the section that holds it, the card counting as the
 * Opening's. It is a counted link, a language link, Pendulum's play
 * control or the e-mail's copy control. The picture of Balcão, which leads
 * to the demo, is told from the demo's button.
 */
function clickAction(
  target: EventTarget | null,
  language: Language,
): string | undefined {
  if (!(target instanceof Element)) return undefined;
  const control = target.closest("a[href], button");
  if (control === null) return undefined;
  // the card beside the Opening holds its actions, outside its section
  const section = (
    control.closest("section[id]") ??
    control.closest(".first")?.querySelector("section[id]")
  )?.id;
  const place =
    control.closest("header") === null
      ? SECTIONS.find((each) => FRAGMENTS[each][language] === section)
      : "header";
  if (place === undefined) return undefined;
  let action: string | undefined;
  if (control instanceof HTMLButtonElement) {
    if (control.classList.contains("play")) action = "play";
    else if (control.classList.contains("copy")) action = "email-copy";
  } else if (control instanceof HTMLAnchorElement) {
    const language =
      control.closest("nav.languages") === null
        ? undefined
        : languageOf(control.hreflang);
    action =
      language === undefined
        ? linkAction(control.href)
        : `language-${language}`;
    if (action === "demo" && control.querySelector("img") !== null) {
      action = "demo-picture";
    }
  }
  return action === undefined ? undefined : `${place}-${action}`;
}

/** Runs once the page has loaded and is shown: not while it is prerendered or in a tab never opened. */
function whenUsable(document: Document, run: () => void): void {
  const whenShown = () => {
    if (document.visibilityState === "visible") {
      run();
      return;
    }
    const onChange = () => {
      if (document.visibilityState !== "visible") return;
      document.removeEventListener("visibilitychange", onChange);
      run();
    };
    document.addEventListener("visibilitychange", onChange);
  };
  if (document.readyState === "complete") whenShown();
  else window.addEventListener("load", whenShown, { once: true });
}

/** Five letters that mean nothing, so that no cache answers in the counter's place. */
function random(): string {
  return Math.random().toString(36).slice(2, 7);
}

/**
 * Sends one count. Its answer is not read; it goes without cookies, and is
 * kept alive when the page is left, as a link out leaves it. A request that
 * fails or is blocked changes nothing.
 */
function send(address: string): void {
  fetch(address, {
    mode: "no-cors",
    credentials: "omit",
    cache: "no-store",
    keepalive: true,
  }).catch(() => undefined);
}

/** Calls `seen` with each section the first time its heading comes into the upper four fifths of the viewport. */
function watchSections(
  document: Document,
  language: Language,
  seen: (section: string) => void,
): void {
  if (!("IntersectionObserver" in window)) return;
  const headings = new Map<Element, string>();
  for (const section of SECTIONS) {
    const heading = document.querySelector(
      `section#${CSS.escape(FRAGMENTS[section][language])} :is(h1, h2)`,
    );
    if (heading !== null) headings.set(heading, section);
  }
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        const section = headings.get(entry.target);
        if (section !== undefined) seen(section);
      }
    },
    { rootMargin: "0px 0px -20% 0px" },
  );
  for (const heading of headings.keys()) observer.observe(heading);
}

/**
 * The visit counter (FR-23, S-7). A link the author spreads carries its
 * source as `?ref=<tag>`; the tag is taken out of the address shown at
 * once, counted or not. At the site's own address, unless the browser
 * sends Global Privacy Control or Do Not Track: once the page has loaded
 * and is shown, one request counts the visit, with the path, the referrer,
 * the tag and the screen's width; then one counts the section the address
 * named, if it named one; and one counts each section the first time its
 * heading comes into view. Each action, the first time it is used, is
 * counted by one request too. An event carries its name alone; each name
 * is sent once in a page's life. Nothing is stored.
 */
export function countVisit(document: Document): void {
  const { source, shown } = takeSource(window.location.href);
  const { pathname, search, hash } = window.location;
  if (shown !== `${pathname}${search}${hash}`) {
    window.history.replaceState(window.history.state, "", shown);
  }
  if (!counts(window.location.origin) || declined(navigator)) return;
  const language = languageOf(document.documentElement.lang);
  const arrival =
    language === undefined ? undefined : sectionNamed(hash, language);
  const sent = new Set<string>();
  const event = (kind: EventKind, what: string) => {
    if (language === undefined) return;
    const name = eventName(language, kind, what);
    if (sent.has(name)) return;
    sent.add(name);
    send(eventAddress(name, navigator.webdriver, random()));
  };
  const onUse = (use: MouseEvent) => {
    if (language === undefined) return;
    if (use.type === "auxclick" && use.button !== 1) return;
    const action = clickAction(use.target, language);
    if (action !== undefined) event("click", action);
  };
  document.addEventListener("click", onUse, { capture: true });
  document.addEventListener("auxclick", onUse, { capture: true });
  whenUsable(document, () => {
    send(
      countAddress(
        {
          path: window.location.pathname,
          referrer: document.referrer,
          ...(source === undefined ? {} : { source }),
          width: window.screen.width,
          bot: navigator.webdriver,
        },
        random(),
      ),
    );
    if (arrival !== undefined) event("arrival", arrival);
    if (language !== undefined) {
      watchSections(document, language, (section) => {
        event("seen", section);
      });
    }
  });
}
