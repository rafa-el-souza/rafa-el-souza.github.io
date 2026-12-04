import { PAGE_COPY } from "../src/content/page/copy.ts";
import { EMAIL, LANGUAGES } from "../src/content/site.ts";
import { designed, expect, sectionOf, test } from "./designed.ts";
import { collectErrors } from "./errors.ts";

// Contact (docs/design.md FR-17): the address is a plain mailto: link and
// visible text, and a control beside it copies it and says so, for 2 s, in
// the page's language, to assistive technology too.

for (const language of LANGUAGES) {
  test(`FR-17 ${language}: the copy control puts the address on the clipboard and says so in the page's language, to assistive technology too, for 2 s`, async ({
    page,
    context,
    browserName,
  }) => {
    const errors = collectErrors(page);
    const { copy: label, copied } = PAGE_COPY[language].contact.email;
    // what reaches the clipboard, as the page hands it over; read back from
    // the clipboard itself where the engine lets a test read it
    await page.addInitScript(() => {
      const clipboard = Clipboard.prototype;
      const write = clipboard.writeText.bind(navigator.clipboard);
      clipboard.writeText = (text: string) =>
        write(text).then(() => {
          Object.assign(window, { written: text });
        });
    });
    if (browserName === "chromium") {
      await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    }
    // the page's timers on a clock the test moves, so that the 2 s are
    // counted on it to the millisecond rather than waited for
    await page.clock.install();
    await page.goto(designed(language));
    const contact = sectionOf(page, language, "contact");
    // the control by its place, as its name changes
    const button = contact.locator("button.copy");
    await expect(button).toBeVisible();
    // the confirmation laid out unseen under the label, for the control's width, is not part of its name
    await expect(button).toHaveAccessibleName(label);
    await page.clock.pauseAt(Date.now() + 1000);
    await button.click();
    await expect(button).toHaveText(copied);
    await expect(contact.getByRole("status")).toHaveText(copied);
    expect(
      await page.evaluate(
        () => (window as unknown as { written: string }).written,
      ),
    ).toBe(EMAIL);
    if (browserName !== "webkit") {
      expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
        EMAIL,
      );
    }
    await expect(button).toHaveAccessibleName(copied);
    // still saying so a millisecond before 2 s, and no longer at 2 s
    await page.clock.runFor(1999);
    await expect(button).toHaveText(copied);
    await expect(contact.getByRole("status")).toHaveText(copied);
    await page.clock.runFor(1);
    await expect(button).toHaveText(label);
    await expect(button).toHaveAccessibleName(label);
    await expect(contact.getByRole("status")).toHaveText("");
    expect(errors).toEqual([]);
  });
}

test("FR-17 the address is a plain mailto: link whose address is visible text", async ({
  page,
}) => {
  await page.goto(designed("pt"));
  const link = sectionOf(page, "pt", "contact").getByRole("link", {
    name: EMAIL,
    exact: true,
  });
  await expect(link).toBeVisible();
  await expect(link).toHaveAttribute("href", `mailto:${EMAIL}`);
});

test("FR-17 where the browser cannot write to the clipboard, the control stays hidden and the address stays a link", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Reflect.deleteProperty(Navigator.prototype, "clipboard");
  });
  await page.goto(designed("en"));
  await expect(page.locator("button.copy")).toBeHidden();
  await expect(page.getByRole("status")).toHaveCount(0);
  await expect(
    sectionOf(page, "en", "contact").getByRole("link", { name: EMAIL }),
  ).toBeVisible();
});
