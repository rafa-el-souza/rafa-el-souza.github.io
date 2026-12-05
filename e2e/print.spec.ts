import { PAGE_COPY } from "../src/content/page/copy.ts";
import {
  CV_FILES,
  CV_OFFER,
  FRAGMENTS,
  LANGUAGES,
  ORIGIN,
  SECTIONS,
  rootUrl,
} from "../src/content/site.ts";
import { designed, expect, test } from "./designed.ts";

// On paper (docs/design.md FR-22): a plain document, dark on white, the five
// sections in order, without the language links, the header's CV link and
// the controls of Pendulum's figure, the card's block in the Opening, and
// each link's address after its text. The browser is in its dark theme, so
// that the dark ground cannot reach the paper unseen; and the page is
// printed from a wide screen, whose card must not reach the paper either,
// and at the width of an A4 page inside its margins, which is the width a
// browser lays a printed page out at.

test.use({ colorScheme: "dark" });

const WIDTHS = [
  { width: 1280, height: 720 },
  // 210 mm less two margins of 1.5 cm, at 96 px to the inch
  { width: 680, height: 960 },
];

/** A printed address, and the part of the page it is printed in: the header, the Opening's block, or a section by its id. */
interface Printed {
  readonly part: string;
  readonly href: string;
  readonly drawn: string;
}

for (const viewport of WIDTHS) {
  for (const language of LANGUAGES) {
    test(`FR-22 ${language} at ${String(viewport.width)} px: printed, the page is the five sections, dark on white, without the language links, the header's CV link and the figure's controls, the block in the Opening, each link followed by its address, and no address printed twice in one place`, async ({
      page,
    }) => {
      const copy = PAGE_COPY[language];
      await page.setViewportSize(viewport);
      await page.goto(designed(language));
      // the script has shown the controls a screen needs
      await expect(page.locator("button.play")).toBeVisible();
      await page.emulateMedia({ media: "print" });

      const body = await page.evaluate(() => {
        const style = getComputedStyle(document.body);
        return [style.backgroundColor, style.color];
      });
      expect(body).toEqual(["rgb(255, 255, 255)", "rgb(35, 31, 30)"]);

      for (const gone of [
        "nav.languages",
        'header a[href$=".pdf"]',
        ".skip",
        ".summary-name",
        // the link over Balcão's capture, whose address the section's first action prints
        "figure.capture > a",
        "button.play",
        "button.stop",
        "button.close",
        "button.copy",
      ]) {
        await expect(page.locator(gone), gone).toBeHidden();
      }

      // the block of facts and actions, in the Opening and not a card
      const block = page.locator(".summary");
      await expect(block).toHaveCSS("position", "static");
      await expect(block).toHaveCSS("border-top-width", "0px");
      const role = await page.locator(".role").boundingBox();
      const first = await block.boundingBox();
      const divider = await page.locator(".divider").first().boundingBox();
      expect(first?.y ?? 0).toBeGreaterThanOrEqual(
        (role?.y ?? 0) + (role?.height ?? 0) - 0.5,
      );
      expect((first?.y ?? 0) + (first?.height ?? 0)).toBeLessThanOrEqual(
        divider?.y ?? 0,
      );

      // what belongs together is kept on one page: a heading with what follows
      // it, a picture with its caption, the actions, the footer
      const breaks = await page.evaluate(() =>
        Object.fromEntries(
          [
            "h2",
            ".section > .wrap:first-child",
            "figure",
            ".figures",
            ".pair",
            ".contact footer",
          ].map((selector) => {
            const element = document.querySelector(selector);
            const style = element === null ? null : getComputedStyle(element);
            return [selector, [style?.breakAfter, style?.breakInside]];
          }),
        ),
      );
      expect(breaks).toEqual({
        h2: ["avoid", "auto"],
        ".section > .wrap:first-child": ["avoid", "avoid"],
        figure: ["auto", "avoid"],
        ".figures": ["avoid", "avoid"],
        ".pair": ["auto", "avoid"],
        ".contact footer": ["auto", "avoid"],
      });

      // every section, in order, with its text
      const ids = await page
        .locator("main section")
        .evaluateAll((sections) =>
          sections
            .filter((section) => section.getClientRects().length > 0)
            .map((section) => section.id),
        );
      expect(ids).toEqual(
        SECTIONS.map((section) => FRAGMENTS[section][language]),
      );
      const text = await page.evaluate(() =>
        document.body.innerText.replaceAll(/\s+/g, " "),
      );
      for (const line of [
        copy.opening.sentence,
        copy.opening.availability,
        copy.balcao.sentence,
        copy.balcao.look,
        copy.pendulum.sentence,
        copy.pendulum.look,
        copy.path.sentence,
        copy.contact.sentence,
        copy.contact.privacy,
        copy.contact.licence,
      ]) {
        expect(text, line).toContain(line);
      }

      // the privacy note is whole on paper though closed on the screen,
      // and nothing marks its control
      const note = page.locator("details.privacy");
      expect(
        await note.evaluate((element) => element.hasAttribute("open")),
      ).toBe(false);
      expect(
        await note
          .locator("summary")
          .evaluate((element) => getComputedStyle(element, "::before").display),
      ).toBe("none");

      // no fact printed twice
      await expect(page.locator(".facts li:visible")).toHaveCount(3);
      expect(text.split(copy.opening.availability)).toHaveLength(2);

      // each link's whole address after its text, but where its text is
      // its address; what is drawn after each link, read as one string:
      // engines write the computed value as one string or as the list of
      // strings it joins
      const printed: Printed[] = await page.evaluate(() =>
        [...document.querySelectorAll("a[href]")]
          .filter(
            (link) =>
              link.getClientRects().length > 0 &&
              link.closest(".address") === null,
          )
          .map((link) => ({
            part:
              link.closest("header") !== null
                ? "header"
                : link.closest(".summary") !== null
                  ? "block"
                  : (link.closest("section")?.id ?? ""),
            href: link.getAttribute("href") ?? "",
            drawn: [
              ...getComputedStyle(link, "::after").content.matchAll(
                /"([^"]*)"/g,
              ),
            ]
              .map(([, part]) => part)
              .join(""),
          })),
      );
      expect(printed.length).toBeGreaterThan(16);
      for (const { href, drawn } of printed) {
        expect(drawn, href).toMatch(/^ \((https:\/\/|mailto:)\S+\)$/);
      }

      // each address counted where it is printed: the header prints only
      // the name's; no part of the page prints an address twice; the page's
      // own CV is printed in the Opening's block and in Contact, and
      // nowhere else
      const address = ({ drawn }: Printed) => drawn.slice(2, -1);
      const where = (wanted: string) =>
        printed
          .filter((each) => address(each) === wanted)
          .map((each) => each.part);
      expect(
        printed.filter((each) => each.part === "header").map(address),
      ).toEqual([rootUrl(language)]);
      const parts = [...new Set(printed.map((each) => each.part))];
      for (const part of parts) {
        const addresses = printed
          .filter((each) => each.part === part)
          .map(address);
        expect(
          addresses.filter((each, index) => addresses.indexOf(each) !== index),
          part,
        ).toEqual([]);
      }
      const contact = FRAGMENTS.contact[language];
      expect(where(`${ORIGIN}${CV_FILES[CV_OFFER[language].own]}`)).toEqual([
        "block",
        contact,
      ]);
      expect(where(`${ORIGIN}${CV_FILES[CV_OFFER[language].other]}`)).toEqual([
        contact,
      ]);
    });
  }
}
