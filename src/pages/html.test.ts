import { expect, test } from "vitest";

import { escape, keepWords, linked, relativeHref } from "./html.ts";

test("S-3 copy cannot end the element or the attribute it is written into", () => {
  expect(escape(`<script>"a" & 'b'</script>`)).toBe(
    "&lt;script&gt;&quot;a&quot; &amp; 'b'&lt;/script&gt;",
  );
  expect(escape("Balcão · UTC−3")).toBe("Balcão · UTC−3");
});

test("FR-11 links between the pages are relative, so the same build serves any path", () => {
  expect(relativeHref("/", "/")).toBe("./");
  expect(relativeHref("/", "/en/")).toBe("./en/");
  expect(relativeHref("/en/", "/en/")).toBe("./");
  expect(relativeHref("/en/", "/")).toBe("../");
  expect(relativeHref("/en/", "/es/")).toBe("../es/");
  expect(relativeHref("/preview/", "/preview/en/")).toBe("./en/");
  expect(relativeHref("/preview/en/", "/preview/")).toBe("../");
  expect(relativeHref("/preview/en/", "/preview/es/")).toBe("../es/");
  expect(relativeHref("/preview/en/", "/cv/a.pdf")).toBe("../../cv/a.pdf");
  expect(relativeHref("/", "/cv/a.pdf")).toBe("./cv/a.pdf");
});

test("FR-16 the links inside a line of copy are made in order, and the rest stays as written", () => {
  const links = [
    { text: "a<b", href: "https://example.org/?a=1&b=2" },
    { text: "c", href: "https://example.org/c" },
  ];
  expect(linked("x & a<b, c.", links)).toBe(
    'x &amp; <a href="https://example.org/?a=1&amp;b=2">a&lt;b</a>, <a href="https://example.org/c">c</a>.',
  );
  expect(() => linked("no such words", links)).toThrow(/does not hold/);
});

test("NFR-04 a word with a hyphen inside is kept on one line, in the body's text and nowhere else", () => {
  const page = [
    `<html><head><title>full-stack</title><meta content="back-end" /></head>`,
    `<body><h1 class="a-b">mission-critical &amp; back-end · co-op-ed, x - y</h1>`,
    `<script type="application/ld+json">{"jobTitle":"full-stack"}</script>`,
    `<style>.a-b{}</style><p title="public-health">e-mail</p></body></html>`,
  ].join("");
  expect(keepWords(page)).toBe(
    [
      `<html><head><title>full-stack</title><meta content="back-end" /></head>`,
      `<body><h1 class="a-b"><span class="whole">mission-critical</span> &amp; <span class="whole">back-end</span> · <span class="whole">co-op-ed</span>, x - y</h1>`,
      `<script type="application/ld+json">{"jobTitle":"full-stack"}</script>`,
      `<style>.a-b{}</style><p title="public-health"><span class="whole">e-mail</span></p></body></html>`,
    ].join(""),
  );
  expect(keepWords("<p>full-stack</p>")).toBe("<p>full-stack</p>");
});
