import { expect, test } from "vitest";

import { FRAGMENTS, LANGUAGES, LOCALES, SECTIONS } from "../content/site.ts";
import { carried, languageOf, sectionNamed } from "./languages.ts";

test("FR-12 a fragment names a section only in the page's own language", () => {
  expect(sectionNamed("#trajetoria", "pt")).toBe("path");
  expect(sectionNamed("#path", "en")).toBe("path");
  expect(sectionNamed("#trajetoria", "en")).toBeUndefined();
  expect(sectionNamed("#balcao", "es")).toBe("balcao");
  expect(sectionNamed("", "pt")).toBeUndefined();
  expect(sectionNamed("#", "pt")).toBeUndefined();
  expect(sectionNamed("#nowhere", "pt")).toBeUndefined();
  for (const language of LANGUAGES) {
    for (const section of SECTIONS) {
      expect(sectionNamed(`#${FRAGMENTS[section][language]}`, language)).toBe(
        section,
      );
    }
  }
});

test("FR-12 a language link carries the section's fragment in its own language, or none", () => {
  expect(carried("../es/", "path", "es")).toBe("../es/#trayectoria");
  expect(carried("../es/#apertura", "path", "es")).toBe("../es/#trayectoria");
  expect(carried("./", "method", "en")).toBe("./#how-i-work");
  expect(carried("../#contato", undefined, "pt")).toBe("../");
  expect(carried("./en/", undefined, "en")).toBe("./en/");
});

test("FR-12 a link's language is read from its code", () => {
  for (const language of LANGUAGES) {
    expect(languageOf(LOCALES[language].lang)).toBe(language);
  }
  expect(languageOf("en-GB")).toBeUndefined();
  expect(languageOf("")).toBeUndefined();
});
