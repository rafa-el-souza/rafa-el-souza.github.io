import { expect, test } from "vitest";

import { DARK, LIGHT } from "./tokens.ts";

// NFR-04: the contrast of every pair of text or interface colour and its
// ground, computed from the tokens as the stylesheet declares them
// (docs/visual.md §2), in both themes.

/** A colour's relative luminance (WCAG 2.2). */
function luminance(hex: string): number {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((at) => {
    const channel = parseInt(hex.slice(at, at + 2), 16) / 255;
    return channel <= 0.04045
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(one: string, other: string): number {
  const [low = 0, high = 0] = [luminance(one), luminance(other)].sort(
    (a, b) => a - b,
  );
  return (high + 0.05) / (low + 0.05);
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
