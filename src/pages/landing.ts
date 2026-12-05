import { PAGE_COPY } from "../content/page/copy.ts";
import type { Fact, Figure, PageCopy } from "../content/page/type.ts";
import {
  ADDRESSES,
  CV_FILES,
  CV_OFFER,
  CV_TYPE,
  EMAIL,
  FRAGMENTS,
  LANGUAGES,
  LANGUAGE_NAMES,
  LINKS,
  LOCALES,
  OPEN_SOURCE_LINKS,
  ORIGIN,
  SHORT_NAMES,
  rootUrl,
  type Language,
  type Section,
} from "../content/site.ts";
import {
  FAVICON_TAGS,
  PAGE_POLICY,
  PAGE_SCRIPT,
  PAGE_STYLESHEET,
  findingTags,
  headStart,
  person,
} from "./head.ts";
import { escape, linked, relativeHref } from "./html.ts";
import { GITHUB_ICON, LINKEDIN_ICON, iconLink } from "./icons.ts";

/** How the parts of one line are separated: the role and the stack, a date and a place. */
const SEPARATOR = " · ";

/**
 * A line of parts as HTML, each separator tied to the part before it, so
 * that a line breaks after a separator and never starts with one. The words
 * stay the copy's.
 */
function parts(line: string): string {
  return escape(line).replaceAll(SEPARATOR, `\u00a0${SEPARATOR.trimStart()}`);
}

/** A picture, as the build's source names its files: the smaller and the larger, each with its width in pixels. */
interface Picture {
  readonly src: string;
  readonly large: string;
  readonly width: number;
  readonly height: number;
  readonly largeWidth: number;
}

/**
 * The pictures, as the build's source names them; the build hashes them and
 * writes their final addresses. Each has its size, so that its box is
 * reserved before it loads (FR-08). Pendulum's still is the last frame of
 * its recording (FR-15), which the behaviour module plays over it.
 */
const CAPTURE: Picture = {
  src: "/src/media/balcao-chat.webp",
  large: "/src/media/balcao-chat@2x.webp",
  width: 1280,
  height: 800,
  largeWidth: 2560,
};
const STILL: Picture = {
  src: "/src/media/pendulum-start-last-960.webp",
  large: "/src/media/pendulum-start-last-1280.webp",
  width: 960,
  height: 540,
  largeWidth: 1280,
};

/** The width a picture is drawn at: the text's column beside the card, or nearly the viewport's. */
const PICTURE_SIZES = "(min-width: 75rem) 56rem, 95vw";

function picture(image: Picture, alt: string): string {
  const srcset = `${image.src} ${String(image.width)}w, ${image.large} ${String(image.largeWidth)}w`;
  return `<img src="${image.src}" srcset="${srcset}" sizes="${PICTURE_SIZES}" width="${String(image.width)}" height="${String(image.height)}" alt="${escape(alt)}" loading="lazy" decoding="async" />`;
}

/**
 * One fact: its first words, the colon or comma that may follow them, and
 * the rest, each in an element of its own. Read in a row they are the
 * sentence as written; where the facts are columns the first words are the
 * column's heading and the mark after them is not drawn.
 */
function fact({ text, lead }: Fact): string {
  if (!text.startsWith(lead)) {
    throw new Error(`the fact "${text}" does not open with "${lead}"`);
  }
  const after = text.slice(lead.length);
  const joint = /^[:,]/.exec(after)?.[0] ?? "";
  const rest = after.slice(joint.length).trimStart();
  return `<li><b class="fact-lead">${escape(lead)}</b><span class="fact-joint">${joint}</span> <span class="fact-rest">${escape(rest)}</span></li>`;
}

function figures(rows: readonly Figure[], asOf: string): string {
  const body = rows
    .map(
      ({ value, label }) =>
        `<tr><td class="value">${escape(value)}</td><td class="label">${escape(label)}</td></tr>`,
    )
    .join("\n            ");
  return `<table class="figures">
          <tbody>
            ${body}
          </tbody>
        </table>
        <p class="small as-of">${escape(asOf)}</p>`;
}

/**
 * The privacy note behind the browser's own disclosure (FR-17, decision
 * 52): in view, the note up to its first colon, which says that the site
 * uses no cookies and who counts the visits; behind it the rest, which the
 * stylesheet runs on in the same paragraph once opened, and prints whole
 * (FR-22). The words and their order are the note's own; no script takes
 * part (FR-07).
 */
function disclosure(note: string): string {
  const cut = note.indexOf(":") + 1;
  if (cut === 0) {
    throw new Error(`the privacy note "${note}" has no colon to be cut at`);
  }
  return `<details class="privacy"><summary>${escape(note.slice(0, cut))}</summary>${escape(note.slice(cut))}</details>`;
}

/**
 * The designed page in one language (docs/design.md FR-01): one scrolling
 * document of five sections, a header that scrolls away and, on a wide
 * viewport tall enough to hold it, a card that stays. The card's block is a
 * named group that follows the Opening's section (FR-05); the name above
 * the card repeats the header's link, so it is neither a stop of the
 * keyboard's nor read a second time. So is the empty link laid over
 * Balcão's capture, which repeats the section's first action for a click on
 * the picture, while the picture keeps its alternative text (FR-15,
 * decision 32). It is a complete document without any
 * script (FR-07): its one script, deferred, only shows the controls the
 * HTML holds hidden and sets states the stylesheet knows (§6.5). Every
 * relative link also carries its whole final address, which the page
 * prints after the link's text (FR-22). `base` is the path it is published
 * under: the preview's until launch, when it takes the root; a page under
 * any base but the root is kept out of search.
 */
export function landingPage(language: Language, base = "/"): string {
  const copy: PageCopy = PAGE_COPY[language];
  const { lang } = LOCALES[language];
  const pathOf = (each: Language) => `${base}${LOCALES[each].path.slice(1)}`;
  const here = pathOf(language);
  const fragment = (section: Section) => FRAGMENTS[section][language];
  const cv = (which: "own" | "other") =>
    relativeHref(here, CV_FILES[CV_OFFER[language][which]]);
  const cvAddress = (which: "own" | "other") =>
    `${ORIGIN}${CV_FILES[CV_OFFER[language][which]]}`;
  // each link to a CV says the file's language and kind, whatever its text
  const cvLink = (which: "own" | "other") =>
    `href="${escape(cv(which))}" hreflang="${LOCALES[CV_OFFER[language][which]].lang}" type="${CV_TYPE}" data-address="${escape(cvAddress(which))}"`;
  const mailto = `mailto:${EMAIL}`;
  const robots =
    base === "/" ? "" : `\n    <meta name="robots" content="noindex" />`;

  const languages = LANGUAGES.map((each) => {
    const code = LOCALES[each].lang;
    const marked = each === language ? ' aria-current="page"' : "";
    return `<a href="${escape(relativeHref(here, pathOf(each)))}" data-address="${escape(rootUrl(each))}" hreflang="${code}" lang="${code}" title="${escape(LANGUAGE_NAMES[each])}"${marked}>${SHORT_NAMES[each]}</a>`;
  }).join("\n          ");

  const identity = `${escape(copy.site.name)} <span>${escape(copy.site.role)}</span>`;
  const profiles = `${iconLink(ADDRESSES.linkedin, escape(copy.opening.actions.linkedin), LINKEDIN_ICON)}
          ${iconLink(ADDRESSES.github, escape(copy.opening.actions.github), GITHUB_ICON)}`;

  const entries = copy.path.entries
    .map(
      ({ period, heading, line }) => `<li>
            <h3><span class="period">${escape(period)}</span> ${parts(heading)}</h3>${line === undefined ? "" : `\n            <p>${escape(line)}</p>`}
          </li>`,
    )
    .join("\n          ");

  const openSource = copy.path.open.items
    .map(
      (line, index) => `<p>${linked(line, OPEN_SOURCE_LINKS[index] ?? [])}</p>`,
    )
    .join("\n          ");

  return `<!doctype html>
<html lang="${lang}">
  <head>
    ${headStart(PAGE_POLICY)}${robots}
    <title>${escape(copy.site.title)}</title>
    ${findingTags(language, copy.site)}
    ${FAVICON_TAGS}
    <link rel="stylesheet" href="${PAGE_STYLESHEET}" />
    <script type="module" src="${PAGE_SCRIPT}"></script>
    <script type="application/ld+json">${person({ name: copy.site.name, role: `${copy.site.role}${SEPARATOR}${copy.site.stack}` })}</script>
  </head>
  <body>
    <a class="skip" href="#${fragment("opening")}">${escape(copy.header.skip)}</a>
    <header class="header">
      <a class="wordmark" href="./" data-address="${escape(rootUrl(language))}">${identity}</a>
      <div class="header-links">
        <nav class="languages" aria-label="${escape(copy.header.language)}">
          ${languages}
        </nav>
        <a ${cvLink("own")}>${escape(copy.header.cv)}</a>
      </div>
    </header>
    <main class="shell">
      <div class="first">
      <section class="opening wrap" id="${fragment("opening")}">
        <h1 class="enter enter-1">${escape(copy.opening.sentence)}</h1>
        <p class="role enter enter-2"><span class="role-name">${escape(copy.site.role)}</span>${parts(SEPARATOR + copy.site.stack)}</p>
      </section>
      <div class="summary wrap enter enter-3" role="group" aria-label="${escape(copy.opening.summary)}">
        <a class="summary-name" href="./" data-address="${escape(rootUrl(language))}" tabindex="-1" aria-hidden="true">${identity}</a>
        <ul class="facts" role="list">
          ${copy.opening.facts.map(fact).join("\n          ")}
        </ul>
        <p class="availability">${escape(copy.opening.availability)} <span class="small">${parts(copy.opening.asOf + SEPARATOR + copy.opening.place)}</span></p>
        <div class="actions">
          <a class="button" ${cvLink("own")}>${escape(copy.opening.actions.cv)}</a>
          <a class="button quiet" href="${mailto}">${escape(copy.opening.actions.email)}</a>
        </div>
        <p class="profiles">
          ${profiles}
        </p>
      </div>
      </div>
      <hr class="divider" />
      <section class="section" id="${fragment("balcao")}" aria-labelledby="${fragment("balcao")}-title">
        <div class="wrap">
          <h2 id="${fragment("balcao")}-title">${escape(copy.balcao.title)}</h2>
          <p class="lead">${escape(copy.balcao.sentence)}</p>
        </div>
        <figure class="wide capture">
          ${picture(CAPTURE, copy.balcao.alt)}
          <a href="${LINKS.balcao.demo}" tabindex="-1" aria-hidden="true"></a>
          <figcaption class="small">${escape(copy.balcao.note)}</figcaption>
        </figure>
        <div class="wrap">
          <p>${escape(copy.balcao.look)}</p>
          ${figures(copy.balcao.figures, copy.balcao.asOf)}
          <p class="small stack">${parts(copy.balcao.stack)}</p>
          <div class="pair">
            <a class="button" href="${LINKS.balcao.demo}">${escape(copy.balcao.actions.demo)}</a>
            <a class="button quiet" href="${LINKS.balcao.code}">${escape(copy.balcao.actions.code)}</a>
            <a class="more" href="${LINKS.balcao.design}">${escape(copy.balcao.actions.design)}</a>
          </div>
        </div>
      </section>
      <hr class="divider" />
      <section class="section" id="${fragment("pendulum")}" aria-labelledby="${fragment("pendulum")}-title">
        <div class="wrap">
          <h2 id="${fragment("pendulum")}-title">${escape(copy.pendulum.title)}</h2>
          <p class="lead">${escape(copy.pendulum.sentence)}</p>
        </div>
        <figure class="wide facade">
          ${picture(STILL, copy.pendulum.alt)}
          <button class="play" type="button" hidden>${escape(copy.pendulum.play)}</button>
          <button class="stop" type="button" aria-label="${escape(copy.pendulum.stop)}" hidden></button>
          <button class="close" type="button" hidden>${escape(copy.pendulum.close)}</button>
        </figure>
        <div class="wrap">
          <p>${escape(copy.pendulum.look)}</p>
          ${figures(copy.pendulum.figures, copy.pendulum.asOf)}
          <p class="small stack">${parts(copy.pendulum.stack)}</p>
          <div class="pair">
            <a class="button" href="${LINKS.pendulum.open}">${escape(copy.pendulum.actions.open)}</a>
            <a class="button quiet" href="${LINKS.pendulum.code}">${escape(copy.pendulum.actions.code)}</a>
            <a class="more" href="${LINKS.pendulum.check}">${escape(copy.pendulum.actions.check)}</a>
          </div>
        </div>
      </section>
      <hr class="divider" />
      <section class="section wrap" id="${fragment("path")}" aria-labelledby="${fragment("path")}-title">
        <h2 id="${fragment("path")}-title">${escape(copy.path.title)}</h2>
        <p class="lead">${escape(copy.path.sentence)}</p>
        <ol class="entries" role="list">
          ${entries}
        </ol>
        <div class="open-source">
          <h3>${escape(copy.path.open.title)}</h3>
          ${openSource}
        </div>
      </section>
      <hr class="divider" />
      <section class="section wrap contact" id="${fragment("contact")}" aria-labelledby="${fragment("contact")}-title">
        <h2 id="${fragment("contact")}-title">${escape(copy.contact.title)}</h2>
        <p class="lead">${escape(copy.contact.sentence)}</p>
        <p class="address">
          <a href="${mailto}">${EMAIL}</a>
          <button class="copy" type="button" data-copied="${escape(copy.contact.email.copied)}" hidden>${escape(copy.contact.email.copy)}</button>
        </p>
        <div class="actions">
          <a class="button" ${cvLink("own")}>${escape(copy.contact.cv.own)}</a>
          <a class="button quiet" ${cvLink("other")}>${escape(copy.contact.cv.other)}</a>
        </div>
        <p class="profiles">
          ${profiles}
        </p>
        <footer class="small">
          <p>${parts(copy.contact.languages + SEPARATOR + copy.opening.place)}</p>
          <p>${escape(copy.contact.colophon)} <a href="${LINKS.source}">${escape(copy.contact.source)}</a></p>
          ${disclosure(copy.contact.privacy)}
          <p>${escape(copy.contact.licence)}</p>
        </footer>
      </section>
    </main>
  </body>
</html>
`;
}
