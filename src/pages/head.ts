import {
  COUNTER,
  DEFAULT_LANGUAGE,
  LANGUAGES,
  LOCALES,
  ORIGIN,
  PIECE,
  PLACE,
  SAME_AS,
  SHARE_IMAGE,
  rootUrl,
  shareImageUrl,
  type Language,
} from "../content/site.ts";
import { escape } from "./html.ts";

/**
 * The Content Security Policy (S-3), by meta tag, because the host sends no
 * headers of ours. Nothing is allowed by default; the site's own stylesheet
 * and images are, images because the browser asks for `/favicon.ico` by
 * itself. The sober page has no script and calls no other origin, so there
 * is nothing for `script-src` or `connect-src` to allow. A meta policy
 * cannot set `frame-ancestors`; the page holds nothing worth framing.
 */
export const POLICY = [
  "default-src 'none'",
  "style-src 'self'",
  "img-src 'self'",
  "base-uri 'none'",
  "form-action 'none'",
].join("; ");

/**
 * The stylesheet, as the build's source names it; the build bundles it and
 * writes its final address into each page.
 */
export const STYLESHEET = "/src/styles/sober.css";

/**
 * The start of every page's head: the encoding, then the policy before
 * anything it governs, then the viewport and the two colour schemes, so
 * that the first frame is drawn in the browser's own.
 */
export function headStart(policy: string = POLICY): string {
  return `<meta charset="utf-8" />
    <meta http-equiv="Content-Security-Policy" content="${escape(policy)}" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="color-scheme" content="light dark" />`;
}

/**
 * The designed page's policy (S-3): the sober page's, the site's own fonts,
 * the site's own script (the modules of §6.5, one file, no inline script and
 * no `eval`), the site's own video (Pendulum's recording, whose poster is an
 * image), connections to the site's own origin and the counter's alone,
 * and frames from Pendulum's origin alone, for the live piece the facade
 * puts in the still's place when the reader asks (FR-15). The counter's is
 * for the calls that count a visit and its events (FR-23); the site's own
 * makes no call of the page's, and lets a tool that reads `robots.txt` from
 * the page, as Lighthouse does, read it (decision 47).
 */
export const PAGE_POLICY = [
  "default-src 'none'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self'",
  "font-src 'self'",
  "media-src 'self'",
  `connect-src 'self' ${new URL(COUNTER).origin}`,
  `frame-src ${new URL(PIECE).origin}`,
  "base-uri 'none'",
  "form-action 'none'",
].join("; ");

/**
 * The policy of the page of an unknown path (FR-21): drawn with the
 * designed page's stylesheet and fonts, it has no script and frames
 * nothing.
 */
export const NOT_FOUND_POLICY = [
  "default-src 'none'",
  "style-src 'self'",
  "img-src 'self'",
  "font-src 'self'",
  "base-uri 'none'",
  "form-action 'none'",
].join("; ");

/**
 * The designed page's script, as the build's source names it: the modules
 * of §6.5 in one deferred bundle, which the build hashes and links from
 * each page.
 */
export const PAGE_SCRIPT = "/src/behaviour/main.ts";

/**
 * The favicon (docs/visual.md §7), as the build's source names its files:
 * the SVG, which follows the browser's theme by itself; an .ico for the
 * browsers that take no SVG; and the icon a phone's home screen uses.
 */
export const FAVICON_TAGS = [
  `<link rel="icon" href="/favicon.ico" sizes="48x48" />`,
  `<link rel="icon" href="/favicon.svg" type="image/svg+xml" />`,
  `<link rel="apple-touch-icon" href="/apple-touch-icon.png" />`,
].join("\n    ");

/** The designed page's stylesheet, as the build's source names it. */
export const PAGE_STYLESHEET = "/src/styles/page.css";

/** The structured data (FR-20): one Person, with the copy's name and role and the codes and addresses of `site.ts`. */
export function person(copy: {
  readonly name: string;
  readonly role: string;
}): string {
  const data = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: copy.name,
    jobTitle: copy.role,
    url: `${ORIGIN}/`,
    sameAs: SAME_AS,
    knowsLanguage: LANGUAGES.map((each) => LOCALES[each].lang),
    address: {
      "@type": "PostalAddress",
      addressLocality: PLACE.city,
      addressCountry: PLACE.country,
    },
  };
  // written with "<" escaped, so that nothing in the data can end the script element
  return JSON.stringify(data).replaceAll("<", "\\u003c");
}

/** The tags of search and of link previews (FR-19, FR-20). */
export function findingTags(
  language: Language,
  copy: { readonly title: string; readonly description: string },
): string {
  const others = LANGUAGES.filter((each) => each !== language);
  return [
    `<meta name="description" content="${escape(copy.description)}" />`,
    `<link rel="canonical" href="${escape(rootUrl(language))}" />`,
    ...LANGUAGES.map(
      (each) =>
        `<link rel="alternate" hreflang="${LOCALES[each].lang}" href="${escape(rootUrl(each))}" />`,
    ),
    `<link rel="alternate" hreflang="x-default" href="${escape(rootUrl(DEFAULT_LANGUAGE))}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:title" content="${escape(copy.title)}" />`,
    `<meta property="og:description" content="${escape(copy.description)}" />`,
    `<meta property="og:url" content="${escape(rootUrl(language))}" />`,
    `<meta property="og:locale" content="${LOCALES[language].ogLocale}" />`,
    ...others.map(
      (each) =>
        `<meta property="og:locale:alternate" content="${LOCALES[each].ogLocale}" />`,
    ),
    `<meta property="og:image" content="${escape(shareImageUrl(language))}" />`,
    `<meta property="og:image:type" content="image/png" />`,
    `<meta property="og:image:width" content="${String(SHARE_IMAGE.width)}" />`,
    `<meta property="og:image:height" content="${String(SHARE_IMAGE.height)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
  ].join("\n    ");
}
