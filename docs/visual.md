# rafasouza.dev.br — the look, in numbers

**Status:** v1, 2026-11-25. It replaces the visual brief of 2026-11-18.
`design.md` says what the page must do; this file says how it looks:
tokens, type, layout, components and the values of the few things that
move. A value changes here first, then in the stylesheet.

## 1. Where it comes from

The anatomy follows two pages in use, read in a browser and in their
stylesheets on 2026-11-24 (decision 14): the page of Kamal
(`kamal-deploy.org`) for the opening, the width of the text column, the
scale of sizes, the dashed rules between sections, the pair of equal
buttons and the still with a play control; the page of Campfire
(`once.com/campfire`) for the card that stays in view and for a capture
with a one-line caption. Proportions and structure are followed. No
asset, typeface, colour or text of those pages is used.

What the page must not become, from version 1's drawing:
an application frame that fills the viewport; readouts of the page about
itself as decoration; the name as a giant heading; every block boxed at
the same density; monospace labels and many controls.

## 2. Colour

Five roles and two derived ones, in two themes. The theme follows
`prefers-color-scheme` (FR-13). A unit test computes the contrast of each
pair below (NFR-04); the ratios shown were computed on 2026-11-24.

| Role | Light | Dark | Used for |
|---|---|---|---|
| `--bg` | `#FBF9F6` | `#141111` | the page |
| `--surface` | `#FFFFFF` | `#1E1A1A` | the card |
| `--ink` | `#231F1E` | `#F3EEEA` | text, headings of the Opening |
| `--muted` | `#6C645F` | `#ADA39D` | secondary text, labels, captions |
| `--rule` | `#E2DBD4` | `#352E2D` | hairlines, dashed rules, borders |
| `--accent` | `#B8182B` | `#FF8585` | links, section headings, buttons |
| `--on-accent` | `#FFFFFF` | `#2A0A0D` | text on a filled button |

| Pair | Light | Dark |
|---|---|---|
| ink on bg | 15.5 | 16.3 |
| muted on bg | 5.5 | 7.6 |
| muted on surface | 5.8 | 7.0 |
| accent on bg | 6.2 | 8.0 |
| accent on surface | 6.6 | 7.3 |
| on-accent on accent | 6.6 | 7.8 |

The accent is the red of Ruby and of Rails, the author's stack; it is the
only hue. It marks what can be activated and the name of each section, and
nothing else: no status colour, no second accent.

In the dark theme a filled button is the light accent with dark text, as
tabled (decision 27). The alternative seen beside it kept the light
theme's `#B8182B` with white text; against the dark ground that red
reaches about 2.9:1, under the 3:1 an interface part needs.

## 3. Type

One family, Fira Sans (SIL Open Font License), served from this site as
three upright files of the Latin subset: weights 400, 600 and 800, about
74 kB together (NFR-01 allows 120 kB for the Opening's fonts). No italic
is loaded; a text that needs one adds a fourth file by an entry in
`decisions.md`. `font-display: swap`. Until the files arrive, the text is
set in a fallback with Fira Sans's measures (decision 46): Arial, or
Liberation Sans, which has Arial's measures, then Roboto, each scaled so
that the page's text takes the width it takes in Fira Sans, with Fira
Sans's ascent and descent; the system's sans after them.

The root size is 112.5 % (18 px at the browser's default); sizes below are
in that `rem`. A word with a hyphen inside stays on one line: the build
wraps it in a span that the stylesheet keeps whole (decision 61).

| Use | Size | Line height | Weight | Notes |
|---|---|---|---|---|
| The sentence (`h1`) | `clamp(1.75rem, 3.5vw + 0.4rem, 2.6rem)`; 1.45 rem below 40 rem wide | 1.12 | 800 | tracking −0.015 em; `text-wrap: balance` |
| Section heading (`h2`) | 1.8 rem | 1.15 | 600 | in the accent |
| Lead: a section's first sentence, the role line | 1.3 rem (1 rem for the role line below 40 rem wide) | 1.4 | 400 | the role itself in 600 |
| Text | 1 rem | 1.5 | 400 | |
| Figure value | 1.45 rem | 1.2 | 600 | tabular numerals |
| A fact's first words, in columns | 1.15 rem | 1.3 | 600 | the rest: 0.86 rem, 1.45, muted |
| Buttons, the header's links | 0.83 to 0.95 rem | 1.3 | 600 | |
| The Path's headings | 1 rem | 1.4 | 600 | |
| The name in the header | 1.15 rem | 1.3 | 800 | above the card: 0.95 rem |
| Small: captions, dates, the stack line, the footer | 0.78 rem | 1.5 | 400 | muted |

## 4. Layout

| Measure | Value |
|---|---|
| Text column | at most 46.9 rem (844 px) |
| Contact's footer | at most 38 rem (684 px), in the middle of the text column; the lines of each paragraph balanced |
| A capture or a still, on a narrow viewport | at most 64 rem (1152 px), wider than the text |
| Header and the wide layout's grid | at most 72 rem (1296 px) |
| Side margin | 1.25 rem each side |
| Wide viewport | from 75 rem of media width up (1200 px at the default font size) |
| Phone-sized viewport | below 40 rem of media width (640 px) |
| Card | 19 rem wide; a gap of 3 rem to the text; `position: sticky`, 4.6 rem from the top, where the viewport is at least 42 rem tall as a media query counts (672 px at the default size); below that it sits beside the Opening and scrolls with the page |
| Between sections | 3.4 rem above and below; a dashed rule of 2 px in `--rule` |

**Wide.** Two columns: the text, with captures at the column's width, and
the card. The Opening is aligned to the left and holds the sentence and
the role line; the facts, the availability line and the actions are in the
card.

**Narrow.** One centred column, no card. The Opening is centred: the
sentence, the role line, then the facts in three columns, the
availability line with its date and place, the two buttons side by side
and the two profile icons. The Opening and this block take at least the
height of the viewport less the header's, their content in the middle, so
that the next section starts below the first screen at any height
(decision 25).

**Phone-sized.** As narrow, with the buttons and the text links before the
availability line and the facts (FR-14). Measured on the Portuguese text
on 2026-11-24: at 360 × 560 the buttons end at 396 px and the availability
line at 581 px; at 390 × 844 the availability line ends at 530 px.

The wide layout starts at 75 rem (decision 27); 1100 px and 1280 px were
seen beside it.

## 5. Components

- **Header.** The name (800) and the role (small, muted) at the left, a
  link to the top; at the right the three language links, the current one
  muted and unlinked in appearance, and the CV link; each of these links
  has 0.3 rem of padding at each side, taken out of the gap between them. Below 40 rem the role
  is not shown in the header.
- **Facts.** Where there is no card, three columns between two
  hairlines: each fact's first words as a short heading, the rest under
  it in small muted text; the colon or comma that follows the first words
  in the sentence is not drawn. On a phone-sized viewport, three lines
  between hairlines, the first words in 600 and the rest muted. In the
  card, three plain lines, each the sentence as written (decision 26).
- **Buttons.** Two kinds: filled (accent ground, `--on-accent` text) and
  quiet (transparent ground, accent text, a 2 px accent border). Radius
  0.4 rem; at least 11 rem wide on wider viewports; they share the row
  equally. One filled button per group.
- **Card.** `--surface`, a 1 px border in `--rule`, radius 0.6 rem, a soft
  shadow below; inside, the facts between hairlines, the availability line
  with its date, the CV button (filled), the e-mail button (quiet), the
  LinkedIn and GitHub icons.
- **Profile icons.** LinkedIn and GitHub are each shown as the company's
  mark, 1.8 rem, in `--ink`, inside a target of 2.75 rem; the accent on
  hover. The link's name is text for assistive technology and a tooltip
  (decision 25).
- **The name above the card.** The name and the role on one line, at the
  card's left edge, 0.75 rem above its box.
- **Section.** The heading in the accent; a lead sentence; then the body.
- **Capture.** The picture with a 1 px border in `--rule` and radius
  0.5 rem, its box reserved by `width` and `height`; a one-line caption
  below, small and centred. The pointer over the picture is a hand, since
  a click there opens the demo (decision 32); nothing else marks it.
- **Figures.** A table of two columns without fills: the value, then its
  label in muted; a hairline above each row and below the last; the date
  below, small, at the right. Never tiles, icons or arrows.
- **Actions of a project.** Two equal buttons (the live thing filled, the
  code quiet) and a text link to the document.
- **Facade.** A still at 16:9, the last frame of Pendulum's recording,
  with the play control at its centre: a button with fully rounded ends,
  white at 92 %, holding the invitation's words on one line in `#111111`,
  0.95 rem at 600 with a line height of 1.3, as the page's buttons have,
  and 0.75 rem of padding above and below, 1.4 rem at the sides; under
  40 rem of width, 0.9 rem with 0.6 rem and 1.1 rem. No triangle and no
  icon (decision 34). The pointer is a hand anywhere on the still while
  the control shows, and the control grows by 6 % with the pointer
  anywhere there (decision 32). The recording plays over the still, in the same box and
  with the same border and radius, before the play control shows; while it
  plays, a round stop control of 2.4 rem, white at 92 % with two dark
  bars, sits 0.6 rem from the box's bottom and right edges. With the live
  piece in the box,
  the close control is a small labelled button at its top right.
- **Path.** Each entry: the period in muted with tabular numerals, then
  the heading in 600; its line below. Open source follows as two lines
  with their links.
- **Contact.** Centred: the sentence, the address as text with its copy
  control, the two CV buttons, the two profile icons; then the footer in
  small: languages and place, the colophon, the privacy note, the licence.
  The footer is narrower than the text (§4): at 38 rem each of its
  paragraphs takes its fewest lines in the three languages, the closed
  privacy note one (decision 53).
- **Privacy note.** The browser's own disclosure, set as the footer's
  other paragraphs. Closed, its opening alone, with a small triangle in
  the accent before it, pointing right; the opening takes `--ink` under
  the pointer. Open, the triangle points down and the rest runs on in the
  same paragraph. Nothing eases: the note opens and closes at once. On
  paper it is whole, without the triangle (decision 52).

## 6. Motion

The list is FR-08's; these are its values. All of it sits inside
`prefers-reduced-motion: no-preference`.

| What | Value |
|---|---|
| Link underline, button hover and press | 120 ms, ease-out |
| The entrance | three steps (the sentence; the role line; the rest), each 280 ms, `cubic-bezier(.2, .8, .2, 1)`, 70 ms apart, from opacity 0.01 and 8 px below; CSS only |
| The name above the card | opacity and 6 px, 200 ms, ease-out, both ways |
| The capture | opacity, 200 ms at most, after decoding |
| A change of language | the browser's own cross-fade between documents, where it exists |
| The copy control | its label changes to the confirmation for 2 s; no movement |
| Pendulum's recording | about 10 s, once, without sound; it starts and ends without a fade, on frames that match the pictures under it |

## 7. Favicon and preview image

No mark is designed (decision 21). The favicon is the initials in
Fira Sans 800 on a rounded tile, inverted against the browser: `--bg` on
`--ink`, so a dark tile in a light browser and a light tile in a dark one
(the first drawing had the page's own ground and vanished into a tab of
the same colour; decision 27). It is an SVG of the two letters as outlines, with both themes inside
it, 1.2 kB; an `.ico` of 16, 32 and 48 px and a home-screen icon of
180 px, both of the dark tile, stand in where SVG is not taken. The three
files were drawn once from the font and are kept in `public/`, like the
preview images.

The preview image of each language (FR-19) is the sentence, the name and
the role in the page's type and the colours of its light theme,
1200 × 630, laid out as the page's first screen (decision 54): `--bg`,
with 76 px at each side; the name at the top, 800 at 40 px; the sentence
in the middle, 800 at 59 px with the heading's line height and tracking,
aligned to the left and balanced; at the bottom, under a dashed rule of
3 px in `--rule`, the role in 600 and the stack line in `--muted`, at
30 px. The sentence has one size in the three languages, the largest at
which the longest keeps 34 px from the name and from the rule. No accent.
`npm run images` draws the three from the content files, the page's font
files and the stylesheet's tokens.
