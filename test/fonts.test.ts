import { expect, test } from "vitest";

import { built, landingFile, tags } from "./built.ts";

/** The designed page's stylesheet, as the build wrote it. */
function stylesheet(): string {
  const href =
    tags(built(landingFile("en")), "link").find(
      (link) => link.rel === "stylesheet",
    )?.href ?? "";
  return built(href.replace(/^(?:\.\.\/)+/, ""));
}

/** Every `@font-face` rule of a stylesheet, as a map of its descriptors. */
function faces(css: string): Record<string, string>[] {
  return [...css.matchAll(/@font-face\s*\{([^}]*)\}/g)].map(([, body = ""]) =>
    Object.fromEntries(
      body
        .split(";")
        .map((declaration) => declaration.split(/:(.*)/s))
        .filter(([name = ""]) => name.trim() !== "")
        .map(([name = "", value = ""]) => [name.trim(), value.trim()]),
    ),
  );
}

const FALLBACKS = ["Fira Sans Fallback", "Fira Sans Fallback Roboto"];

test("NFR-02 the page's type names, right after Fira Sans, the fallbacks with its measures, then the system's sans", () => {
  const stack = /--font:\s*([^;}]*)/.exec(stylesheet())?.[1] ?? "";
  const families = stack
    .split(",")
    .map((family) => family.trim().replaceAll('"', ""));
  expect(families.slice(0, 4)).toEqual([
    "Fira Sans",
    ...FALLBACKS,
    "system-ui",
  ]);
});

test("NFR-02 each fallback is a font of the system, in each of the page's three weights, scaled and given Fira Sans's ascent, descent and line gap", () => {
  const fallbacks = faces(stylesheet()).filter((face) =>
    FALLBACKS.includes((face["font-family"] ?? "").replaceAll('"', "")),
  );
  for (const family of FALLBACKS) {
    expect(
      fallbacks
        .filter(
          (face) => (face["font-family"] ?? "").replaceAll('"', "") === family,
        )
        .map((face) => face["font-weight"]),
    ).toEqual(["400", "600", "800"]);
  }
  for (const face of fallbacks) {
    expect(face.src).toMatch(/^local\(/);
    expect(face.src).not.toMatch(/url\(/);
    for (const descriptor of [
      "size-adjust",
      "ascent-override",
      "descent-override",
      "line-gap-override",
    ]) {
      expect(face[descriptor]).toMatch(/^\d+(\.\d+)?%$/);
    }
  }
});
