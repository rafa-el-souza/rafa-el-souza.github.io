/**
 * A string as HTML text or as the value of a double-quoted attribute, the
 * only kind the templates write: nothing in it can end either.
 */
export function escape(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

/** A word with a hyphen inside it: letters, then a hyphen and letters, once or more. */
const HYPHENATED = /\p{L}+(?:-\p{L}+)+/gu;

/**
 * A page whose words with a hyphen inside are each kept on one line
 * (docs/decisions.md 61): a line may break before or after such a word,
 * never at its hyphen, which would read as a hyphenation the copy does not
 * have. Only the text of the body changes; the tags with their attributes,
 * and what scripts and styles hold, are left as they are, and the words
 * stay the copy's.
 */
export function keepWords(page: string): string {
  const start = page.indexOf("<body");
  const end = page.lastIndexOf("</body>");
  if (start === -1 || end < start) return page;
  let raw = false;
  const body = page
    .slice(start, end)
    .split(/(<[^>]*>)/)
    .map((piece) => {
      const element = /^<(\/?)(?:script|style)\b/i.exec(piece);
      if (element !== null) {
        raw = element[1] !== "/";
        return piece;
      }
      if (raw || piece.startsWith("<")) return piece;
      return piece.replace(
        HYPHENATED,
        (word) => `<span class="whole">${word}</span>`,
      );
    })
    .join("");
  return page.slice(0, start) + body + page.slice(end);
}

/**
 * The link from one root-relative directory path to another path, written
 * relative to the first (docs/design.md §6.2), so that the same build works
 * at the root and under any path.
 */
export function relativeHref(from: string, to: string): string {
  if (from === to) return "./";
  const here = from.split("/").slice(1, -1);
  const there = to.split("/").slice(1);
  let shared = 0;
  while (
    shared < here.length &&
    shared < there.length - 1 &&
    here[shared] === there[shared]
  ) {
    shared += 1;
  }
  const up = "../".repeat(here.length - shared);
  return `${up === "" ? "./" : up}${there.slice(shared).join("/")}`;
}

/** One inline link of a line of copy: the words, and where they lead. */
interface Inline {
  readonly text: string;
  readonly href: string;
}

/**
 * A line of copy as HTML, with the words that are links made links. The
 * line is the copy's and stays as written; which of its words lead where
 * is data (src/content/site.ts). A link whose words the line no longer
 * holds stops the build, so that a change of text cannot drop it unseen.
 */
export function linked(line: string, links: readonly Inline[]): string {
  let rest = line;
  let html = "";
  for (const { text, href } of links) {
    const at = rest.indexOf(text);
    if (at === -1) {
      throw new Error(`the line "${line}" does not hold the link "${text}"`);
    }
    html += `${escape(rest.slice(0, at))}<a href="${escape(href)}">${escape(text)}</a>`;
    rest = rest.slice(at + text.length);
  }
  return html + escape(rest);
}
