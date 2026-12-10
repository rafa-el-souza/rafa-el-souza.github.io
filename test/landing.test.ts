import { existsSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, test } from "vitest";

import { PAGE_COPY } from "../src/content/page/copy.ts";
import {
  CV_FILES,
  CV_OFFER,
  FRAGMENTS,
  LANGUAGES,
  LINKS,
  LOCALES,
  ORIGIN,
  SECTIONS,
  rootUrl,
  type CvLanguage,
} from "../src/content/site.ts";
import {
  LANDING_FILES,
  PAGE_FILES,
  SITE,
  built,
  landingPage,
  meta,
  occurrences,
  tags,
  text,
  texts,
} from "./built.ts";
import { DARK, LIGHT } from "./tokens.ts";

// The designed page as the build writes it, read without a browser: what
// each language's document holds and in which order. How it looks is judged
// by looking, and how it behaves by the journeys (docs/design.md §3).

describe.each(LANGUAGES)("the designed page in %s", (language) => {
  const html = landingPage(language);
  const copy = PAGE_COPY[language];

  test("FR-11 the page declares its own language, and its title", () => {
    expect(tags(html, "html")[0]?.lang).toBe(LOCALES[language].lang);
    expect(text(html, "title")).toBe(copy.site.title);
  });

  test("FR-01 the five sections, in order, each with its own address (FR-04)", () => {
    const ids = tags(html, "section").map((section) => section.id);
    expect(ids).toEqual(SECTIONS.map((each) => FRAGMENTS[each][language]));
  });

  test("FR-01 exactly one h1, the Opening's sentence, and a heading for every other section", () => {
    expect(texts(html, "h1")).toEqual([copy.opening.sentence]);
    expect(texts(html, "h2")).toEqual([
      copy.balcao.title,
      copy.pendulum.title,
      copy.path.title,
      copy.contact.title,
    ]);
  });

  test("FR-05 the block of facts and actions exists once: each fact, the availability line and each action", () => {
    // a fact's words are in three elements; read as text they are the sentence
    const read = html.replaceAll(/<[^>]+>/g, "");
    for (const once of [
      ...copy.opening.facts.map(({ text }) => text),
      copy.opening.availability,
      copy.opening.actions.cv,
    ]) {
      expect(occurrences(read, once), once).toBe(1);
    }
  });

  test("FR-05 the block is a named group, and follows the Opening's section in the document", () => {
    expect(tags(html, "aside")).toEqual([]);
    const groups = tags(html, "div").filter((div) => div.role === "group");
    expect(groups.map((group) => group["aria-label"])).toEqual([
      copy.opening.summary,
    ]);
    // after the end of the Opening's section, before the next section
    const opening = html.indexOf(`<section class="opening`);
    const group = html.indexOf(`role="group"`);
    const next = html.indexOf("<section", opening + 1);
    expect(html.indexOf("</section>", opening)).toBeLessThan(group);
    expect(group).toBeLessThan(next);
  });

  test("FR-05 NFR-04 the name above the card, which repeats the header's link, is no stop of the keyboard's and is not read again", () => {
    const names = tags(html, "a").filter(
      (link) => link.class === "summary-name",
    );
    expect(names).toHaveLength(1);
    expect(names[0]?.tabindex).toBe("-1");
    expect(names[0]?.["aria-hidden"]).toBe("true");
  });

  test("FR-15 NFR-04 Balcão's capture holds an empty link to where the section's first action leads, beside the picture and not around it, no stop of the keyboard's and not read; the picture keeps its text", () => {
    const figure =
      /<figure class="wide capture">([\s\S]*?)<\/figure>/.exec(html)?.[1] ?? "";
    const section =
      new RegExp(
        `<section[^>]* id="${FRAGMENTS.balcao[language]}"[\\s\\S]*?</section>`,
      ).exec(html)?.[0] ?? "";
    const [action] = tags(section, "a").filter(
      (link) => link.class === "button",
    );
    expect(action?.href).toBe(LINKS.balcao.demo);
    // the only attributes it has: the action's address, and those that keep it from the keyboard and from being read
    expect(tags(figure, "a")).toEqual([
      { href: action?.href, tabindex: "-1", "aria-hidden": "true" },
    ]);
    expect(figure).toMatch(/<a [^>]*><\/a>/);
    // the picture, beside the link and not inside it, with its text
    expect(tags(figure, "img").map((image) => image.alt)).toEqual([
      copy.balcao.alt,
    ]);
    expect(figure).toMatch(/<img [^>]*\/>\s*<a /);
  });

  test("FR-15 NFR-04 the play control's words are the content file's, written in it as its text, which is its only name", () => {
    const [play] = tags(html, "button");
    expect(play?.class).toBe("play");
    expect(play).not.toHaveProperty("aria-label");
    expect(play).not.toHaveProperty("aria-labelledby");
    expect(texts(html, "button")[0]).toBe(copy.pendulum.play);
  });

  test("FR-18 every link to a CV file says the file's language and that it is a PDF", () => {
    const files = Object.entries(CV_FILES).map(
      ([cv, path]) => [`${ORIGIN}${path}`, cv as CvLanguage] as const,
    );
    const links = tags(html, "a").filter((link) =>
      (link.href ?? "").endsWith(".pdf"),
    );
    // the header's, the Opening's, and the two in Contact
    expect(links).toHaveLength(4);
    for (const link of links) {
      const cv = files.find(([address]) => address === link["data-address"]);
      expect(cv, link.href).toBeDefined();
      expect(link.hreflang, link.href).toBe(LOCALES[cv?.[1] ?? "pt"].lang);
      expect(link.type, link.href).toBe("application/pdf");
    }
    // the header's link is the page's own offer, whatever its text says
    expect(links[0]?.hreflang).toBe(LOCALES[CV_OFFER[language].own].lang);
  });

  test("FR-05 the first link skips to the content, and the current language is marked", () => {
    const [first] = tags(html, "a");
    expect(first?.href).toBe(`#${FRAGMENTS.opening[language]}`);
    const current = tags(html, "a").filter(
      (link) => link["aria-current"] === "page",
    );
    expect(current.map((link) => link.hreflang)).toEqual([
      LOCALES[language].lang,
    ]);
  });

  test("FR-07 the document is complete without a script: every string of the copy that is shown is in it", () => {
    const shown = [
      copy.site.name,
      copy.site.role,
      copy.site.stack,
      copy.opening.sentence,
      copy.opening.place,
      copy.balcao.sentence,
      copy.balcao.look,
      copy.balcao.note,
      copy.balcao.asOf,
      copy.balcao.stack,
      ...copy.balcao.figures.flatMap(({ value, label }) => [value, label]),
      copy.pendulum.sentence,
      copy.pendulum.look,
      copy.pendulum.asOf,
      copy.pendulum.stack,
      ...copy.pendulum.figures.flatMap(({ value, label }) => [value, label]),
      copy.path.sentence,
      ...copy.path.entries.flatMap(({ period, heading, line }) =>
        line === undefined ? [period, heading] : [period, heading, line],
      ),
      copy.path.open.title,
      copy.contact.sentence,
      copy.contact.languages,
      copy.contact.colophon,
      copy.contact.licence,
    ];
    for (const each of shown) {
      expect(occurrences(html, each), each).toBeGreaterThanOrEqual(1);
    }
    // the privacy note is in two elements; read as text it is the note
    expect(
      occurrences(html.replaceAll(/<[^>]+>/g, ""), copy.contact.privacy),
    ).toBe(1);
  });

  test("FR-17 the privacy note is the browser's own disclosure, closed: in view the note up to its first colon, and the rest after it, the two read together being the note as approved", () => {
    const cut = copy.contact.privacy.indexOf(":") + 1;
    expect(texts(html, "summary")).toEqual([
      copy.contact.privacy.slice(0, cut),
    ]);
    // the rest follows the summary directly, to the end of the disclosure
    const rest =
      /<details class="privacy"><summary>[^<]*<\/summary>([^<]*)<\/details>/.exec(
        html,
      )?.[1] ?? "";
    expect(text(`<p>${rest}</p>`, "p")).toBe(copy.contact.privacy.slice(cut));
    // closed until the reader opens it, and the only disclosure of the page
    expect(tags(html, "details")).toEqual([{ class: "privacy" }]);
  });

  test("FR-07 the controls that need a script are in the HTML hidden, and the one script is the site's own bundle", () => {
    const buttons = tags(html, "button");
    expect(buttons.map((button) => button.class)).toEqual([
      "play",
      "stop",
      "close",
      "copy",
    ]);
    for (const button of buttons) expect(button).toHaveProperty("hidden");
    const scripts = tags(html, "script").map(({ type, src }) => [
      type,
      src !== undefined,
    ]);
    expect(scripts).toHaveLength(2);
    expect(scripts).toEqual(
      expect.arrayContaining([
        ["module", true],
        ["application/ld+json", false],
      ]),
    );
  });

  test("FR-13 the stylesheet comes before the script, so that every engine runs the script on the styled page (decision 42)", () => {
    const stylesheet = html.search(/<link rel="stylesheet"/);
    const script = html.search(/<script type="module"/);
    expect(stylesheet).toBeGreaterThan(-1);
    expect(script).toBeGreaterThan(stylesheet);
  });

  test("FR-07 FR-15 the HTML names neither Pendulum's recording nor its poster: without a script neither is asked for, and the still is the recording's last frame", () => {
    expect(html).not.toMatch(/<video|<source|\.mp4/);
    expect(html).not.toContain("pendulum-start-first");
    const still = tags(html, "img").find(
      (image) => image.alt === copy.pendulum.alt,
    );
    expect(still?.src).toMatch(/pendulum-start-last-960-[\w-]+\.webp$/);
    expect(still?.srcset).toMatch(
      /pendulum-start-last-1280-[\w-]+\.webp 1280w$/,
    );
  });

  test("FR-22 every link to the site's own files carries its whole address, for paper", () => {
    const relative = tags(html, "a").filter(
      (link) => !/^(?:[a-z][a-z0-9+.-]*:|#)/i.test(link.href ?? ""),
    );
    expect(relative.length).toBeGreaterThan(0);
    for (const link of relative) {
      expect(link["data-address"], link.href).toMatch(/^https:\/\//);
    }
  });

  test("FR-15 each project's figures carry their date, and each picture its size and its text", () => {
    const dates = [...html.matchAll(/<p class="small as-of">([^<]*)<\/p>/g)];
    expect(dates.map(([, date]) => date)).toEqual([
      copy.balcao.asOf,
      copy.pendulum.asOf,
    ]);
    const images = tags(html, "img");
    expect(images.map((image) => image.alt)).toEqual([
      copy.balcao.alt,
      copy.pendulum.alt,
    ]);
    for (const image of images) {
      expect(Number(image.width)).toBeGreaterThan(0);
      expect(Number(image.height)).toBeGreaterThan(0);
      expect(image.loading).toBe("lazy");
    }
  });

  test("FR-16 every link out is https, and the only other schemes are the page's own and mailto", () => {
    const outside = tags(html, "a")
      .map((link) => link.href ?? "")
      .filter((href) => /^[a-z][a-z0-9+.-]*:/i.test(href));
    expect(outside.length).toBeGreaterThan(10);
    for (const href of outside) expect(href).toMatch(/^(https:\/\/|mailto:)/);
  });

  test("FR-20 at its root the designed page is open to search, and names its own canonical address", () => {
    expect(meta(html, "name", "robots")).toEqual([]);
    const canonical = tags(html, "link").filter(
      (link) => link.rel === "canonical",
    );
    expect(canonical.map((link) => link.href)).toEqual([rootUrl(language)]);
  });
});

/** The fill of each class an SVG's style gives, in a part of that style. */
function fills(style: string): Record<string, string> {
  return Object.fromEntries(
    [...style.matchAll(/\.([\w-]+)\{fill:(#[0-9a-f]{6})\}/g)].map(
      ([, name = "", colour = ""]) => [name, colour],
    ),
  );
}

test("FR-25 the designed page links the favicon's three files, this site's, and the SVG holds both themes' colours, each the inverse of that theme's page", () => {
  for (const language of LANGUAGES) {
    const icons = tags(landingPage(language), "link")
      .filter((link) => /icon/.test(link.rel ?? ""))
      .map((link) => [
        link.rel,
        link.type,
        (link.href ?? "").replace(/^(?:\.{1,2}\/)+/, ""),
      ]);
    expect(icons).toEqual([
      ["icon", undefined, "favicon.ico"],
      ["icon", "image/svg+xml", "favicon.svg"],
      ["apple-touch-icon", undefined, "apple-touch-icon.png"],
    ]);
    for (const [, , file = ""] of icons) {
      expect(existsSync(join(SITE, file)), file).toBe(true);
    }
  }
  const style =
    /<style>([\s\S]*?)<\/style>/.exec(built("favicon.svg"))?.[1] ?? "";
  const [light = "", dark = ""] = style.split(
    /@media \(prefers-color-scheme:\s*dark\)/,
  );
  // the tile in the page's ink and the initials in its ground, in each theme
  expect(fills(light)).toEqual({ tile: LIGHT.ink, letters: LIGHT.bg });
  expect(fills(dark)).toEqual({ tile: DARK.ink, letters: DARK.bg });
});

test("FR-20 the preview is gone: nothing is built under its path, and the sitemap does not name it (decision 55)", () => {
  expect(existsSync(join(SITE, "preview"))).toBe(false);
  expect(built("sitemap.xml")).not.toContain("/preview/");
});

test("NFR-04 in the text of every page, each word with a hyphen inside is kept on one line (decision 61)", () => {
  for (const file of PAGE_FILES) {
    const html = built(file);
    const text = html
      .slice(html.indexOf("<body"), html.lastIndexOf("</body>"))
      .replaceAll(/<(script|style)\b[\s\S]*?<\/\1>/g, "")
      .replaceAll(/<span class="whole">[^<]*<\/span>/g, "")
      .replaceAll(/<[^>]*>/g, " ");
    expect(text.match(/\p{L}-\p{L}/gu) ?? [], file).toEqual([]);
  }
  for (const file of LANDING_FILES) {
    expect(built(file), file).toContain('<span class="whole">');
  }
});
