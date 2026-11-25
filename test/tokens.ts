import { readFileSync } from "node:fs";

// The colour tokens of the designed page, as its stylesheet declares them
// in each theme (docs/visual.md §2): what the tests of contrast and of the
// favicon compare with.

const CSS = readFileSync("src/styles/page.css", "utf8");

/** The colour tokens a block of the stylesheet declares. */
function tokens(block: string): Record<string, string> {
  return Object.fromEntries(
    [...block.matchAll(/--([a-z-]+):\s*(#[0-9a-f]{6})\b/g)].map(
      ([, name = "", value = ""]) => [name, value],
    ),
  );
}

/** The light theme's tokens: the first `:root` block. */
export const LIGHT = tokens(/:root\s*\{[^}]*\}/.exec(CSS)?.[0] ?? "");

/** The dark theme's tokens: the `:root` block of the dark scheme's query. */
export const DARK = tokens(
  /@media \(prefers-color-scheme: dark\)\s*\{\s*:root\s*\{[^}]*\}/.exec(
    CSS,
  )?.[0] ?? "",
);
