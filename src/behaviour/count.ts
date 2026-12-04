import { COUNTER, ORIGIN } from "../content/site.ts";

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

/**
 * The visit counter (FR-23, S-7). A link the author spreads carries its
 * source as `?ref=<tag>`; the tag is taken out of the address shown at
 * once, counted or not. At the site's own address, unless the browser
 * sends Global Privacy Control or Do Not Track, one request goes to the
 * counter once the page has loaded and is shown, with the path, the
 * referrer, the tag and the screen's width; without cookies, and nothing
 * is stored. Its answer is not read, and a request that fails or is
 * blocked changes nothing on the page.
 */
export function countVisit(document: Document): void {
  const { source, shown } = takeSource(window.location.href);
  const { pathname, search, hash } = window.location;
  if (shown !== `${pathname}${search}${hash}`) {
    window.history.replaceState(window.history.state, "", shown);
  }
  if (!counts(window.location.origin) || declined(navigator)) return;
  whenUsable(document, () => {
    const address = countAddress(
      {
        path: window.location.pathname,
        referrer: document.referrer,
        ...(source === undefined ? {} : { source }),
        width: window.screen.width,
        bot: navigator.webdriver,
      },
      Math.random().toString(36).slice(2, 7),
    );
    fetch(address, {
      mode: "no-cors",
      credentials: "omit",
      cache: "no-store",
    }).catch(() => undefined);
  });
}
