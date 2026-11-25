import { PAGE_COPY } from "../src/content/page/copy.ts";
import { LANGUAGES, SECTIONS } from "../src/content/site.ts";
import { designed, expect, test } from "./designed.ts";

// On paper (docs/design.md FR-22): a plain document, dark on white, the six
// sections in order, without the language links and the play control, the
// card's block in the Opening, and each link's address after its text. The
// browser is wide and in its dark theme, so that neither the card nor the
// dark ground can reach the paper unseen.

test.use({ viewport: { width: 1280, height: 720 }, colorScheme: "dark" });

for (const language of LANGUAGES) {
  test(`FR-22 ${language}: printed, the page is the six sections, dark on white, without the language links and the controls, the block in the Opening, each link followed by its address`, async ({
    page,
  }) => {
    const copy = PAGE_COPY[language];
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
      ".skip",
      ".summary-name",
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
    expect(ids).toHaveLength(SECTIONS.length);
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
      copy.method.sentence,
      ...copy.method.practices.map(({ line: practice }) => practice),
      copy.path.sentence,
      copy.contact.sentence,
      copy.contact.privacy,
      copy.contact.licence,
    ]) {
      expect(text, line).toContain(line);
    }

    // no fact and no action printed twice
    await expect(page.locator(".facts li:visible")).toHaveCount(3);
    // read by their own text: on paper a link's name also holds the address printed after it
    const printed = await page.evaluate(
      (labels) =>
        labels.map(
          (label) =>
            [...document.querySelectorAll("a")].filter(
              (link) =>
                link.getClientRects().length > 0 &&
                link.textContent.trim() === label,
            ).length,
        ),
      [copy.opening.actions.cv, copy.opening.actions.email],
    );
    expect(printed).toEqual([1, 1]);
    expect(text.split(copy.opening.availability)).toHaveLength(2);

    // each link's whole address after its text, but where its text is its address
    // what is drawn after each link, read as one string: engines write the
    // computed value as one string or as the list of strings it joins
    const after = await page.evaluate(() =>
      [...document.querySelectorAll("a[href]")]
        .filter(
          (link) =>
            link.getClientRects().length > 0 &&
            link.closest(".address") === null,
        )
        .map((link) => [
          link.getAttribute("href") ?? "",
          [...getComputedStyle(link, "::after").content.matchAll(/"([^"]*)"/g)]
            .map(([, part]) => part)
            .join(""),
        ]),
    );
    expect(after.length).toBeGreaterThan(20);
    for (const [href, drawn] of after) {
      expect(drawn, href).toMatch(/^ \((https:\/\/|mailto:)\S+\)$/);
    }
    const cvs = after.filter(([href]) => href?.endsWith(".pdf"));
    expect(cvs.length).toBeGreaterThan(0);
    for (const [, drawn] of cvs) {
      expect(drawn).toMatch(
        /^ \(https:\/\/rafasouza\.dev\.br\/cv\/[\w-]+\.pdf\)$/,
      );
    }
  });
}
