// The preview images (FR-19, docs/visual.md §7, decision 54), one per
// language: the name, the Opening's sentence and the role line from the
// copy, in Fira Sans and the colours of the page's light theme, at
// 1200 × 630. Each is drawn from HTML by Chromium and written as PNG to
// public/og/, which the build copies. The type is the page's own font files
// and the colours are read from its stylesheet, so the machine that runs
// this needs the browser and nothing else. The sentence is set in one size
// in the three languages: the largest at which the longest of them keeps
// its distance from the name above and the rule below. A separator stays
// at the end of its line, and the word after a colon is not left at the
// end of one. The images are kept in the repository, so the build never
// runs a browser. Run: npm run images

import { mkdirSync, readFileSync } from "node:fs";

import { chromium } from "@playwright/test";

import { PAGE_COPY } from "../src/content/page/copy.ts";
import type { PageCopy } from "../src/content/page/type.ts";
import { LANGUAGES, SHARE_IMAGE } from "../src/content/site.ts";
import { escape } from "../src/pages/html.ts";

const OUT = new URL("../public/og/", import.meta.url);
const STYLES = new URL("../src/styles/", import.meta.url);

/** The light theme's tokens: the first `:root` block of the page's stylesheet. */
const ROOT =
  /:root\s*\{[^}]*\}/.exec(
    readFileSync(new URL("page.css", STYLES), "utf8"),
  )?.[0] ?? "";

function token(name: string): string {
  const value = new RegExp(`--${name}:\\s*(#[0-9a-f]{6})\\b`).exec(ROOT)?.[1];
  if (value === undefined) {
    throw new Error(`the stylesheet's light theme has no --${name}`);
  }
  return value;
}

/** The page's three font files, inside the document, so that nothing is asked of the machine. */
const FACES = [400, 600, 800]
  .map((weight) => {
    const file = new URL(`fonts/fira-sans-${String(weight)}.woff2`, STYLES);
    const data = readFileSync(file).toString("base64");
    return `@font-face { font-family: "Fira Sans"; font-weight: ${String(weight)}; src: url(data:font/woff2;base64,${data}) format("woff2"); }`;
  })
  .join("\n      ");

/** The largest size tried for the sentence, the smallest accepted, and the least distance to its neighbours, in pixels. */
const LARGEST = 72;
const SMALLEST = 36;
const DISTANCE = 34;

function picture({ site, opening }: PageCopy, size: number): string {
  return `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <style>
      ${FACES}
      body {
        box-sizing: border-box;
        width: ${String(SHARE_IMAGE.width)}px;
        height: ${String(SHARE_IMAGE.height)}px;
        margin: 0;
        padding: 60px 76px 56px;
        display: flex;
        flex-direction: column;
        background: ${token("bg")};
        color: ${token("ink")};
        font-family: "Fira Sans";
      }
      .name { font-size: 40px; font-weight: 800; line-height: 1.2; letter-spacing: -0.01em; }
      h1 { margin: auto 0; font-size: ${String(size)}px; font-weight: 800; line-height: 1.12; letter-spacing: -0.015em; text-wrap: balance; }
      .role { padding-top: 26px; border-top: 3px dashed ${token("rule")}; color: ${token("muted")}; font-size: 30px; line-height: 1.3; }
      .role b { color: ${token("ink")}; font-weight: 600; }
    </style>
  </head>
  <body>
    <div class="name">${escape(site.name)}</div>
    <h1>${escape(opening.sentence).replace(/: (\S+) /, ": $1 ")}</h1>
    <div class="role"><b>${escape(site.role)}</b> · ${escape(site.stack).replaceAll(" · ", " · ")}</div>
  </body>
</html>`;
}

mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: SHARE_IMAGE.width, height: SHARE_IMAGE.height },
    deviceScaleFactor: 1,
  });
  const draw = async (language: (typeof LANGUAGES)[number], size: number) => {
    await page.setContent(picture(PAGE_COPY[language], size));
    await page.evaluate(() => document.fonts.ready);
  };

  // the largest size at which each language's sentence fits, and of those the smallest
  const fits: number[] = [];
  for (const language of LANGUAGES) {
    await draw(language, LARGEST);
    fits.push(
      await page.evaluate(
        ({ largest, smallest, distance, height }) => {
          const sentence = document.querySelector("h1");
          if (sentence === null) return smallest;
          const crowded = () => {
            const box = sentence.getBoundingClientRect();
            const above =
              sentence.previousElementSibling?.getBoundingClientRect().bottom ??
              0;
            const below =
              sentence.nextElementSibling?.getBoundingClientRect().top ??
              height;
            return (
              document.body.scrollHeight > height ||
              box.top - above < distance ||
              below - box.bottom < distance
            );
          };
          let size = largest;
          while (size > smallest && crowded()) {
            size -= 1;
            sentence.style.fontSize = `${String(size)}px`;
          }
          return size;
        },
        {
          largest: LARGEST,
          smallest: SMALLEST,
          distance: DISTANCE,
          height: SHARE_IMAGE.height,
        },
      ),
    );
  }
  const size = Math.min(...fits);
  console.log(
    `the sentence at ${String(size)} px (fits at ${fits.join(", ")})`,
  );

  for (const language of LANGUAGES) {
    await draw(language, size);
    const path = new URL(`${language}.png`, OUT);
    await page.screenshot({ path: path.pathname, type: "png" });
    console.log(`wrote ${path.pathname}`);
  }
} finally {
  await browser.close();
}
