import { readFileSync } from "node:fs";

import { expect, test } from "vitest";

import { DARK, LIGHT } from "./tokens.ts";

// NFR-04: the contrast of every pair of text or interface colour and its
// ground, computed from the tokens as the stylesheet declares them
// (docs/visual.md §2), in both themes; and of the play control's words on
// its ground, which lets the picture under it through.

/** The relative luminance (WCAG 2.2) of a colour's three channels, each from 0 to 255. */
function luminanceOf(channels: readonly number[]): number {
  const [r = 0, g = 0, b = 0] = channels.map((value) => {
    const channel = value / 255;
    return channel <= 0.04045
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** The three channels of a colour written `#rrggbb`. */
function channelsOf(hex: string): number[] {
  return [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16));
}

function ratio(one: number, other: number): number {
  const [low = 0, high = 0] = [one, other].sort((a, b) => a - b);
  return (high + 0.05) / (low + 0.05);
}

function contrast(one: string, other: string): number {
  return ratio(luminanceOf(channelsOf(one)), luminanceOf(channelsOf(other)));
}

/** Text or an interface part, and the ground it sits on. */
const PAIRS = [
  ["ink", "bg"],
  ["ink", "surface"],
  ["muted", "bg"],
  ["muted", "surface"],
  ["accent", "bg"],
  ["accent", "surface"],
  ["on-accent", "accent"],
] as const;

const ROLES = ["bg", "surface", "ink", "muted", "rule", "accent", "on-accent"];

test.each([
  ["light", LIGHT],
  ["dark", DARK],
])("NFR-04 the %s theme declares the seven colour roles", (_, theme) => {
  expect(Object.keys(theme).sort()).toEqual([...ROLES].sort());
});

test.each([
  ["light", LIGHT],
  ["dark", DARK],
])(
  "NFR-04 in the %s theme every pair of text and ground reaches 4.5:1",
  (_, theme) => {
    const low = PAIRS.map(
      ([text, ground]) =>
        [
          `${text} on ${ground}`,
          contrast(theme[text] ?? "", theme[ground] ?? ""),
        ] as const,
    ).filter(([, ratio]) => !(ratio >= 4.5));
    expect(low).toEqual([]);
  },
);

/** The declarations of the stylesheet's first rule for a selector, as written. */
function declarations(selector: string): string {
  const css = readFileSync("src/styles/page.css", "utf8");
  return (
    new RegExp(`\\n${selector.replace(".", "\\.")} \\{([^}]*)\\}`).exec(
      css,
    )?.[1] ?? ""
  );
}

test("NFR-04 FR-15 the play control's words reach 4.5:1 on its ground, white at 92 % over whatever the picture under it is, from black to white", () => {
  const play = declarations(".play");
  const text = /\n\s*color:\s*(#[0-9a-f]{6});/.exec(play)?.[1] ?? "";
  const ground =
    /\n\s*background:\s*rgb\((\d+) (\d+) (\d+) \/ ([\d.]+)\);/.exec(play);
  expect(text).toBe("#111111");
  expect(ground?.slice(1)).toEqual(["255", "255", "255", "0.92"]);
  const [, r = "0", g = "0", b = "0", alpha = "0"] = ground ?? [];
  const over = (under: number) =>
    [r, g, b].map(
      (channel) =>
        Number(alpha) * Number(channel) + (1 - Number(alpha)) * under,
    );
  // the ground is darkest over a black picture and lightest over a white
  // one; the words are darker than either, so black is the worst case
  const words = luminanceOf(channelsOf(text));
  const worst = ratio(words, luminanceOf(over(0)));
  const best = ratio(words, luminanceOf(over(255)));
  expect(worst).toBeGreaterThanOrEqual(4.5);
  expect(worst).toBeLessThan(best);
});
