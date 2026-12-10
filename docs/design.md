# rafasouza.dev.br — design document

**Status:** v2, 2026-11-25. Owner: Rafa Souza. Implementers: separate
sessions, reading this file top to bottom before their first slice.
Version 1 (2026-11-18) described six full-screen levels shown one at a
time; the author set that form aside after seeing it drawn (decisions 13
to 24). What changed is listed in §13.

The landing page of a full-stack developer's career, at the root of his own
domain: one scrolling document of five sections, in three languages and two
themes, static on GitHub Pages. It has to answer someone who is hiring in
thirty seconds and hold up for three minutes under an engineer's eye.
Every requirement below has an identifier; tests name the identifier they
check.

Related documents: [`decisions.md`](decisions.md) (each decision with its
reason) and [`visual.md`](visual.md) (the look in numbers: tokens, type,
layout, components, motion values).

---

## 1. Context

### 1.1 Why this exists

The author is a full-stack developer with a strong backend core (Ruby on
Rails, three years in production) and a former pharmacist, looking for a
full-stack, backend or AI engineering role (decision 60). His public
work is spread over several places: two recent projects with live sites
(Balcão, an AI attendant for a fictional pharmacy, on Rails; Pendulum, an
interactive physics piece), three earlier tools, a merged upstream pull
request, a CV. The root of his domain answered nothing. This page is the
one address that says who he is, shows the proof and hands over the CV.

| Reader | Time | Arrives from | Needs |
|---|---|---|---|
| A recruiter or sourcer | thirty seconds, often on a phone, often inside another app's browser | a CV, a LinkedIn profile, an e-mail | the role, the stack, where he is, whether he is available, the CV, a way to write |
| The engineer who decides the hire | three minutes, on a desktop | the recruiter's forward, a repository, a post | evidence of judgement: what was built, how, what was measured, links that go deep |
| A peer: a maintainer, a reviewer of talk proposals | a minute or two | a pull request, a proposal, a post | who this is, where the code is, how he works |

Where they conflict, the first reader wins the first screen and the second
wins everything below it (decision 2). The page makes no offer to clients
looking for freelance work.

### 1.2 Vocabulary

- **Section** — one of the five parts of the page, each with its heading
  and its address. Version 1 called them levels.
- **Opening** — the first section.
- **Header** — the line at the top of the page: the name and role, the
  language links, the CV link. It scrolls away with the page.
- **Card** — on wide viewports, the box beside the text that stays in view
  while the page scrolls: the three facts, the availability line, the
  actions.
- **Wide** — a viewport at least 75 rem wide (1200 CSS pixels at the
  default font size). Below that the viewport is **narrow**, and there is
  no card.
- **Entrance** — the one animation that plays without the reader acting:
  the Opening's, on load.
- **Facade** — a still picture with a play control that is replaced by a
  live thing only when the reader asks.
- **Content files** — the per-language modules that hold every string.
- **Preview** — the address where the designed page was published before
  launch, `/preview/`, marked `noindex` (§9). Since launch its addresses
  answer as unknown ones do (FR-21, decision 55).

---

## 2. Goals and non-goals

### 2.1 Goals

1. The thirty-second answer is on the first screen, without scrolling.
2. Proof is one activation away: every claim links to something a reader
   can open.
3. A design that follows pages already proven in use and invents no
   identity of its own: one typeface, five colour roles, few kinds of
   component. Motion answers the reader and is otherwise absent.
4. Three languages and two themes, each of them first-class.
5. The page is itself evidence: small, fast, accessible, readable without
   JavaScript, open source, with its decisions written down.
6. It is cheap to keep true: a change of text touches one file per language.

### 2.2 Non-goals (first version)

A blog or any writing section (planned under `/blog`, in its own
repository: decision 1); a contact form; a content management system; an
offer of freelance work; testimonials; anything on a server; a fourth
language; a UI framework or a component library; a theme selector; an
index of the sections; a portrait; a logo or any identity beyond
`visual.md`'s tokens.

---

## 3. Readers and journeys

Each journey is one browser test, run in the three engines.

- **J1 Thirty seconds.** A phone at 360 × 560 arrives at `/` from a CV, with
  `?ref=cv`. On the first screen the reader finds the name, the sentence,
  the role and stack, and the CV and e-mail actions (FR-14). The CV action
  answers with a PDF. Nothing asked for scrolling.
- **J2 Three minutes.** A desktop at 1280 × 720 reads the five sections from
  top to bottom, by scrolling and with the keyboard. The card stays in
  view. The reader opens the Balcão demo, returns with Back, and is at the
  place that was left.
- **J3 A link to one thing.** `/en/#balcao` opens at the Balcão section.
  Choosing Spanish lands on `/es/#balcao`.
- **J4 Without JavaScript.** With scripts off, `/` is a complete document
  with the five sections in order; the language links work; the theme
  follows the browser.
- **J5 Sharing.** Each language's root carries its own title, description
  and preview image, and the image answers with the right size.

---

## 4. Functional requirements

Format: identifier, statement, acceptance scenarios in Given / When / Then.
A requirement without a scenario is a bug in this document. The look is in
`visual.md`; the requirements say what must hold. An identifier that was
retired is not used again.

### 4.1 Sections, header and card

**FR-01 The five sections.** The page has these sections, in this order.
The table binds content and order.

| # | Id | Must contain |
|---|---|---|
| 1 | `opening` | the sentence, as the page's heading; the role and stack in one line; three facts; the availability line with its date; the city and time zone; the actions CV, e-mail, LinkedIn, GitHub |
| 2 | `balcao` | what Balcão is, in one sentence; that the pharmacy is fictional and the site a live demo; what to look at; up to four figures with their date; the stack in one line; the actions open the demo, the repository, the design document; one capture |
| 3 | `pendulum` | what Pendulum is, in one sentence; the paper check; up to three figures with their date; the stack in one line; the actions open the piece, the repository, the paper check; one facade (FR-15) |
| 4 | `path` | one sentence; the entries, each with its period: the independent projects, the three years of public-health software, the training in web development, a cooperative bar, the pharmacy before that, the degree; open source (the merged upstream pull request, the three tools) |
| 5 | `contact` | one sentence; the e-mail address with its copy control, LinkedIn, GitHub, the CV files; city and time zone; languages spoken; the colophon (how the site is made, with a link to this repository; the privacy note; the licence line) |

- Given any language, When the page is rendered, Then the five sections
  exist in this order, each a `section` with its heading, and the page has
  exactly one `h1`, the Opening's sentence; the name is in the header and
  in the document's title.
- A section that is not in this table is added by editing this table first.

**FR-02, FR-03** — retired (one level at a time; changing level). The page
scrolls as any document does, and nothing takes over the wheel, the touch
or the keys.

**FR-04 An address for each section.** Every section has a fragment in
each language. The address bar is not rewritten while the reader scrolls.

| Id | Portuguese (`/`) | English (`/en/`) | Spanish (`/es/`) |
|---|---|---|---|
| `opening` | `#abertura` | `#opening` | `#apertura` |
| `balcao` | `#balcao` | `#balcao` | `#balcao` |
| `pendulum` | `#pendulum` | `#pendulum` | `#pendulum` |
| `path` | `#trajetoria` | `#path` | `#trayectoria` |
| `contact` | `#contato` | `#contact` | `#contacto` |

- Given `/en/#path` opened directly, Then that section's heading is
  at the top of the viewport and the entrance does not play.
- Given a fragment that names no section, Then the page opens at its top.
- Given a return through the browser's Back, from the demo or from the CV,
  Then the reader is at the place that was left: the link followed is in
  view again. WebKit, reloading the page, restores the position before the
  page's fonts arrive, and their swap moves it by some tens of pixels
  (decision 44).

**FR-05 The header and the card.** The header shows the name and the role
(a link to the top), the three language links with the current one marked,
and the CV link. On a wide viewport the three facts, the availability line
with its date, the CV and e-mail actions and the LinkedIn and GitHub links
are in the card, which stays in view from the Opening to the end of the
page; the Opening's text is then aligned to the left. Where a wide
viewport is too short to hold the card whole, the card does not stay: it
sits beside the Opening and scrolls away with it, so that no part of it
is ever out of reach. On a narrow viewport there is no card: the same
block sits in the Opening, under the role line, and the Opening is
centred. The block exists once in the HTML, as a named group that follows
the Opening's section in the document, and is placed by CSS; on a
phone-sized viewport its parts are drawn in FR-14's order, which is not
the document's, and the order in which the keyboard reaches its links is
the same in both. When the header has scrolled out of view on a wide
viewport where the card stays, the name and the role show above the card, smaller than in the
header (FR-08); they are outside the card's box, so nothing changes size
or place when they appear.
- Given a wide viewport shorter than the card, in any language, When the
  page is scrolled anywhere, Then no part of the card is cut by the
  viewport's bottom while it stays.
- Given 1280 × 720 and the page scrolled to the fourth section, Then the
  card is fully inside the viewport, the name and the role show above it,
  and the CV and e-mail actions take one activation each.
- Given 1024 × 768, Then no card is displayed and the facts, the
  availability line and the actions are in the Opening.
- Given any viewport, Then each fact, the availability line and each
  action occurs once in the document.
- Given keyboard use, Then the first Tab stop is a link that skips to the
  content, and the header's links follow in a fixed order.
- Given a narrow viewport of any height, When the page loads at its top,
  Then no part of the second section is inside the viewport.

**FR-06** — retired (the floor and the fit of a level to the viewport).
Content takes the height it needs. What must fit a small first screen is
FR-14's.

**FR-07 Without JavaScript.** With scripts off or failed, the page is a
complete, styled document: the five sections in order, the header, the card
on wide viewports, the theme following the browser. Absent: the name above
the card, the copy control, Pendulum's recording and its live piece (the
still and the link to the piece remain), the carried fragment of FR-12 and
the visit counter. No content is rendered by script: a script adds only
the empty status region through which the copy control's confirmation
reaches assistive technology, and the recording's video and the live
piece's frame while they are there. The privacy note's disclosure (FR-17)
is the browser's own and needs no script.
- Given scripts off, When `/es/` loads, Then every string of the five
  sections is in the HTML response and visible by scrolling, the rest of
  the privacy note once the reader has opened it.

### 4.2 Motion

**FR-08 What moves.** Nothing moves unless the reader acts, with two
exceptions: the entrance (FR-09) and Pendulum's recording, which plays
once inside its own box (FR-15). The whole list:

1. links and buttons change state on hover, focus and press, in 150 ms at
   most;
2. the Balcão capture fades in when it has been decoded, in 200 ms at
   most, inside a box whose size was reserved;
3. on a wide viewport, the name and the role above the card appear when
   the header leaves the viewport and go when it returns, in 200 ms;
4. the copy control confirms the copy (FR-17);
5. a navigation between the designed page's documents (a change of
   language, the name's link, Back and Forward) may cross-fade, where the
   browser supports transitions between documents; elsewhere it is a plain
   navigation;
6. Pendulum's recording plays once when its section is in view, and the
   live piece moves once the reader has started it (FR-15).

What moves or fades does so by opacity and transform only; the states of
item 1 also ease a colour, an underline's thickness or a brightness, which
move nothing. There is no effect tied to the
scroll position, no reveal of content on scroll, no figure that counts up,
no decoration that moves by itself, and no text hidden behind a script or
a loader.
- Given the page walked from top to bottom without touching a control,
  Then after the entrance no element's opacity or transform changes over
  time, except the name above the card and the capture's fade-in; the
  recording moves only inside its own box.
- Given any of the six items, Then no layout shift is recorded.

**FR-09 The entrance.** On a load of the page at an address that names no
section, the Opening arrives in at most three steps (the sentence; the role line; the
rest), each step in 300 ms at most, the steps at most 70 ms apart.
1. Its final state is the Opening's own HTML and CSS: the entrance only
   reveals it. If nothing runs, the page is simply there.
2. It is CSS alone: no script starts it, and nothing is stored about it.
3. All of the Opening's text is at full contrast within 500 ms of the
   first paint.
4. Links and controls work from the first frame.
5. It does not play when the address names a section, or when reduced
   motion is asked for (FR-10). It is CSS alone, so it cannot tell a
   reload that the browser restores to a place further down, or a fragment
   that names no section: there it plays, out of view or at the top. This holds from the first frame the browser
   draws at the address; before that frame a browser may not yet have
   matched the fragment to its section, so a test looks at what is drawn
   once it has, not at the document's first state. WebKit draws its first
   frames at the page's top and matches the fragment after the load: the
   entrance starts there and is cut short when it matches (decision 43).
6. It fits NFR-02's budget for Largest Contentful Paint, which is measured
   with the entrance playing.
- Given a load of `/`, When 500 ms have passed since the first paint, Then
  the sentence, the role line and the actions are at full contrast in
  their final place.
- Given `/#balcao`, Then no element of the Opening is animated.

**FR-10 Reduced motion.** When the browser asks for reduced motion there
is no entrance and no transition: states change at once, the capture is
simply shown, the name above the card appears without movement, and
Pendulum's recording is not loaded: its still and play control are simply
there (FR-15).
- Given `prefers-reduced-motion: reduce`, When the page is walked from top
  to bottom, Then no element's transform or opacity changes over time.

### 4.3 Languages and themes

**FR-11 Three languages, three addresses.** Portuguese (pt-BR) at `/`,
English at `/en/`, Spanish (neutral Latin American) at `/es/`. Each is a
complete HTML document made at build time, with its own `lang`, title,
description, preview tags and fragments. Every string lives in the content
files, one module per language over one shared type: a missing or extra key
fails the type check, and a test compares the shape of the lists. No
user-facing string lives in a template or a script.
- Given the build, When a key present in the Portuguese module is removed
  from the Spanish one, Then the type check fails.
- Given `/en/`, Then the document's `lang` is `en`, and no Portuguese or
  Spanish string appears outside the language links. (A string of one
  word counts only where it stands as a text of its own: "Code" is inside
  "Claude Code" in the other two languages.)

**FR-12 Choosing the language.** The language links are three plain links,
one per language, with the current one marked (`aria-current`). The page
never redirects by itself and never suggests a language. When the address
carries a section's fragment, a script gives each link that section's
fragment in its language; without the script the links lead to the top of
the page. Nothing about the language is stored.
- Given `/#trajetoria`, When the visitor chooses Spanish, Then
  `/es/#trayectoria` opens at that section.
- Given a browser whose first language is `en-GB`, When `/` loads, Then the
  page is in Portuguese and shows no line offering another language.

**FR-13 Light and dark.** Both themes are specified in `visual.md`;
neither is the other inverted. The page follows the browser's
`prefers-color-scheme`, and keeps following when it changes. There is no
selector, and nothing about the theme is stored. Contrast meets NFR-04 in
both.
- Given a browser set to dark, Then the dark theme is drawn from the first
  frame, with no frame of the light one.
- Given the page open, When the system changes to dark, Then the page
  follows without a reload.

### 4.4 Content

**FR-14 The Opening answers in thirty seconds.** Without scrolling, the
reader finds who (the name, in the header), what (the sentence, the role
and stack), the CV and a way to write. On a phone-sized viewport (below
40 rem wide) the actions come before the availability line and the facts,
so that they are on the first screen. Whether he is available, for what
and where follows at once: on the same screen from 390 × 844 up, and in
the card on a wide viewport.
The sentence's character budget is whatever keeps this true (FR-16). §9's
closing test checks it with a reader who has seen nothing else.
- Given 360 × 560 in each language, Then the name, the sentence, the role
  line and the CV and e-mail actions are inside the viewport, none clipped.
- Given 390 × 844 in each language, Then the availability line and the
  city are inside the viewport too.
- Given 1280 × 720 in each language, Then all of the above and the three
  facts are inside the viewport.

**FR-15 The project sections.** Balcão and Pendulum each have a section,
with FR-01's content. A figure is true on the date shown with it, or links
to the file that proves it. Balcão's visual is a capture of the live demo;
its section says the pharmacy is fictional and calls the site a demo. A
click or a tap on the capture opens the demo, at the address and in the
way of the section's first action (decision 32); the capture keeps its
alternative text, and the keyboard and assistive technology meet that
link once, as the action.
Pendulum's visual is a still with a play control, and before the still a
recording (decision 28). The still is the last frame of a recording of
the piece's start, about ten seconds long, a file this site serves. When
the section comes into view the recording plays once, without sound, from
the piece's first frame: it starts, or goes on, when at least 60 % of its
box is in view and the tab is visible, pauses when the box has wholly left
the viewport or the tab is hidden, and ends on the still, where the play
control appears as the invitation. From the moment the recording is over
the still a stop control is in view, and activating it shows the still and
the play control at once. The recording is asked for only as its section
nears, and never when the browser asks for reduced motion or to save data:
then the still and its play control are simply there. (Only some browsers
can ask to save data; where there is no such signal, reduced motion is
the one that counts.) The play control is a button that says in words
what it offers, the content files' invitation to try the piece on this
page (decision 34); those words are also its name for assistive
technology. While it shows, a click or a tap anywhere on the still
activates it (decision 32); it stays one control. Activating the play control puts the live piece, from its
own site, in the still's place (NFR-05), with a close control beside it,
and moves the focus to the close control without scrolling. The still
returns when the reader activates that control, presses Escape with the
focus outside the piece, or scrolls the piece wholly out of view; the
focus returns to the play control when the close control was used, or
when the focus was on it or in the piece, and otherwise stays where the
reader put it. (The piece runs in a frame from another origin, so a key
pressed inside it does not reach this page: the close control is the way
out that always works.) The live piece never starts by itself. The
recording and the piece take the still's own box, so nothing shifts.
- Given the Pendulum section scrolled into view, with no preference for
  reduced motion, Then the recording plays once and ends on the still with
  the play control showing, and every request it made was to this site.
- Given the recording playing, When the section leaves the viewport, Then
  it is paused; When the stop control is activated, Then the still and the
  play control show at once.
- Given a browser that asks for reduced motion or to save data, Then no
  video file is requested, and the still and the play control are shown.
- Given the Pendulum section on a touch device, When the visitor drags
  across the still without having activated it, Then the page scrolls.
- Given the still with its play control showing, in each language, Then
  the control shows the invitation's words from the content files, whole
  and on one line at 320 px wide and up, and its name for assistive
  technology is those words.
- Given the still with its play control showing, When the visitor clicks
  a corner of the still, Then the piece is framed as if the control had
  been activated, and the focus is on the close control.
- Given the Balcão section in each language, When the visitor clicks the
  capture, Then the address asked for is the demo's, the one of the
  section's first action; and the Tab key meets one link to the demo in
  that section, not two.
- Given the piece running, When the close control is activated, Then the
  still is back and the focus is on the play control.
- Given a figure on a project section, Then the content file holds its
  date and the page shows it.

**FR-16 Where the words come from.** Every factual claim links to something
a reader can open: a repository, a live site, a pull request, a document.
Every string comes from the content files, which the author supplies and
approves; sessions do not write or reword copy. A string has a character
budget only where the layout needs one: the sentence (FR-14), the labels
of the figures, the labels of the actions and of the header's links. The
budgets live in the content type, and a test fails when a string goes over
its budget in any language. Dates and numbers are written per language in
the content files.
- Given a string longer than its budget in the Spanish module, Then the
  unit tests fail and name the key.
- Given the built pages, Then every external link is `https`; before
  launch, a link check run by hand finds none broken (CI does not touch the
  network).

**FR-17 Contact and colophon.** The e-mail is a plain `mailto:` link whose
address is also visible text, with a control that copies it. There is no
form. The colophon says in a line or two how the site is made and links to
this repository; the privacy note says in one paragraph what FR-23 and §7
make true; the licence line says what may be reused (decision 10). The
note is long, so only its opening stays in view: the text up to its first
colon, which says that the site uses no cookies and who counts the visits.
The rest is behind the browser's own disclosure, with the approved words
in their order, and runs on in the same paragraph once opened
(decision 52).
- Given the Contact section, When the copy control is activated, Then the
  clipboard holds the address, and the control says so in the page's
  language, to assistive technology too.
- Given scripts off, When the privacy note's opening is activated by a
  click or from the keyboard, Then the rest of the note is shown after it,
  and activating it again hides the rest.

**FR-18 The CV files.** The CV is a PDF per language, served from this site:
the Portuguese file on the Portuguese page, the English one on the English
page. The Spanish page offers the English file and says in which language
it is (decision 40). A file's name starts with the author's name as shown
on the page (decision 11) and ends with the language; files are replaced in place
and their addresses never change. Every link to a CV file declares the
file's language and kind, whatever its text. They obey §7's rule on
personal data.
- Given `/en/`, Then the CV action points to the English PDF under `/cv/`,
  and the answer is a PDF.

### 4.5 Sharing and finding

**FR-19 Link previews.** Each language's root carries Open Graph and Twitter
Card tags: title, description, address, locale, and an image of 1200 × 630
made for sharing, with that language's text. Nothing is shared before its
preview has been seen with a pasted link.
- Given `/es/`, Then `og:locale` is Spanish, `og:url` is the canonical
  address, and `og:image` is an absolute `https` address that answers with
  an image of 1200 × 630.

**FR-20 To be found.** Per language: `title`, a meta description, a
canonical link, `hreflang` alternates for the three languages and
`x-default` (the English page), and one JSON-LD `Person` block (name, role,
address of the site, the same-as links, languages, city and country; its
codes and addresses are constants beside the content files, not copy).
`sitemap.xml` lists the three roots with their alternates; `robots.txt`
allows everything and names the sitemap. Prototype pages and the preview
(§9), while they exist, carry `noindex` and stay out of the sitemap.
- Given the three roots, Then each lists the same four alternates and its
  own canonical address.

**FR-21 The page that is not there.** `/404.html`, which the host serves for
any unknown path, is one static page in the three languages at once: a line
in each, with a link to that language's root. Its heading is the name. Its
title is its own, saying that the page was not found, with the name, in
Portuguese, the language the document declares (decision 39). It is
styled like the site, in both themes, and needs no script. The preview's
old addresses are unknown paths too (decision 55).
- Given an unknown path several directories deep, Then the answer is 404
  with this page, under its own title, in the browser's theme, with a line
  and a link to the root in each language, and no script runs.
- Given `/preview/`, `/preview/en/` or `/preview/es/`, Then the answer is
  404 with this page, and its links lead to the designed page at the
  roots.

**FR-22 On paper.** Printed, the page is a plain document: the five sections
in order, dark on white, without the language links, the header's CV link
(the Opening prints the same file's address) and the controls of the
Pendulum figure,
with the card's block in the Opening and each link's whole final address
after its text, except where the text is the address. The privacy note is
printed whole, whether the reader opened it or not.
- Given print media, Then every section's text is visible, the whole
  privacy note included, and no fact or action is printed twice.

### 4.6 Measuring

**FR-23 Counting visits.** The site counts visits in aggregate, without
cookies and without storing anything that identifies a visitor, through
calls of the page's own script to GoatCounter (decision 45), made at the
site's own address alone: the build on a machine, CI's runs, a copy served
elsewhere and a file opened from disk count nothing. Once the page is
usable, one call counts the visit. Then, as events (decision 48), one call
counts the section the address named on arrival, if it named one; one
counts each section the first time its heading comes into view; and one
counts each action the first time it is used: a CV, the e-mail and its
copy control, a profile, a project's links, Pendulum's play control, the
language links, the open-source links and this site's code, each named
with its place and the page's language (`en/click/opening-cv-en`). An
event carries its name alone, and each is sent once in a page's life. The
privacy note says so and names the service. Links that the author spreads
carry `?ref=<tag>` (`cv`, `li`, `gh` and so on): the tag is counted as the
visit's source, and removed from the address shown whether it is counted
or not. When the browser sends Global Privacy Control or Do Not Track, no
call is made. A failed or blocked call changes nothing the visitor sees.
- Given `/en/?ref=cv#balcao`, When the page has loaded, Then one visit is
  counted with the source `cv`, the arrival at Balcão and Balcão seen are
  counted, and the address shows `/en/#balcao`.
- Given the page read to its end and back again, Then each section is
  counted as seen once.
- Given an action used twice, Then it is counted once, named with its
  place and the page's language; a link out is counted though the page is
  left.
- Given a browser with Global Privacy Control or Do Not Track on, Then no
  request leaves the site's own origin, whatever is read or used.
- Given the counter's host unreachable, Then the page throws no error and
  its script does the rest of its work. Every journey runs at the address
  of the server under test, where no call is made.
- Given any address but the site's own, Then nothing is counted.

### 4.7 The favicon

**FR-25 The favicon.** The designed page carries the favicon of
`visual.md` §7: an SVG that follows the browser's theme by itself, the
tile in the page's ink and the initials in its ground, with an `.ico` and
a home-screen icon for the browsers that take no SVG. The files are this
site's.
- Given the designed page in any language, Then it links the three files,
  and the SVG holds both themes' colours, each the inverse of that theme's
  page.

### 4.8 The first deploy

**FR-24** — retired at launch (the sober page first; decision 55). From
the first deploy (M0) until launch (M5) the root served a plain page in
the three languages, with no script, no animation and no web font, so that
the domain answered from the first day; the designed page replaced it
whole (decision 8).

---

## 5. Non-functional requirements

**NFR-01 Weight.** Measured over the built files, compressed with gzip, by a
test that reads the build output:

| What | Budget |
|---|---|
| The HTML of one language | 20 kB |
| All CSS | 30 kB |
| All JavaScript, the counter's script included | 30 kB |
| The fonts the Opening needs | 120 kB |
| The first view in all (HTML, CSS, JavaScript, the Opening's fonts; the Opening uses no image) | 200 kB |
| Everything one language loads from this site, read to the end, but for Pendulum's recording | 600 kB |
| Pendulum's recording, one file, asked for only as its section nears (not compressed again: it is video) | 900 kB |

Images load as their section approaches. The live piece of FR-15 is
outside these budgets: it comes from its own site, and only when asked
for. A budget is raised only by an entry in `decisions.md`.

**NFR-02 Speed.** Lighthouse with mobile emulation on the published site,
run by hand at the hardening and launch milestones and after any change of
fonts, images or scripts, with the numbers written into `decisions.md`:
Performance at least 95; Accessibility, Best Practices and SEO at 100;
Largest Contentful Paint at most 1.8 s; Cumulative Layout Shift at most
0.02; Total Blocking Time at most 200 ms (decision 59). How smooth the
motion is gets judged on the owner's own devices, and no frame-rate
figure is claimed anywhere.

**NFR-03 Browsers and devices.** Every journey of §3 runs in CI in Chromium,
Firefox and WebKit. The base experience (the sections, the card, themes,
languages) uses only features that the three engines have had for two
years or more; newer ones (§6.4) come in behind a feature query, as
enhancement. By hand, at hardening, on a laptop and a phone: the phone's
own browser, and the browsers inside the LinkedIn app, an e-mail app and
a messenger. The other phone platform is covered by its engine in CI and,
when it differs, by a second phone at the second closing test (§9). Viewports from 360 × 560 to 2560 × 1440; pointer, touch and
keyboard.

**NFR-04 Accessibility.** WCAG 2.2 at level AA. In CI: axe, in Chromium,
reports no violation for each language at 360, 1024 and 1280 px wide in
both themes (the narrow layout twice and the wide one); a keyboard test walks every
control; a unit test computes the contrast of every pair of text or
interface colour and its ground in the tokens (4.5:1 for text, 3:1 for
large text and interface parts). By hand at hardening: a screen-reader
pass in one language, 200 % zoom, reduced motion. Targets are at least
24 × 24 CSS pixels, but for links inside a sentence; focus is always visible; the copy control and the play
control carry names and states for assistive technology. Text sizes are in
`rem`, so the reader's own font size is respected, and a page zoomed until
its viewport is narrow gets the narrow layout. A word with a hyphen inside
is never broken at its hyphen, on a narrow viewport or a zoomed page
alike (decision 61).

**NFR-05 Nothing borrowed at run time.** `package.json` has no
`dependencies`. The page makes no request to another origin, with two
exceptions: FR-23's call, and the live piece of FR-15, which is framed
from Pendulum's own site only after the reader activates the facade
(decision 24). A browser test records every request of a full walk without
activating the facade and fails on any other host. Fonts, images,
Pendulum's recording and the counter's script are served from this site.

**NFR-06 Keeping it true.** A change of text touches only the content
files, and a new figure brings its date. The build is one command and
gives the same output for the same input; a clone needs Node and `npm ci`,
nothing else. Each test names the requirement it checks ("FR-05 the card's
block occurs once"). A decision is written into `decisions.md` in the pull
request that acts on it.

---

## 6. Structure

### 6.1 Stack

TypeScript with no UI framework; Vite for the build; Vitest for unit tests;
Playwright for the journeys in three engines; ESLint and Prettier; gitleaks
and actionlint in a pre-commit hook; GitHub Actions and GitHub Pages. These
are the tools, at the versions, of the author's Pendulum, his other static
site (decision 4). Own CSS over design tokens: no UI kit, no utility
framework.

### 6.2 Pages

The build makes the pages from templates (plain TypeScript functions that
return HTML) and the content files: `/index.html`, `/en/index.html`,
`/es/index.html` and `/404.html`. Each page carries the full text of its
five sections. One stylesheet serves the designed page in its three
languages and the 404 page; one deferred script bundle serves the designed
page alone, linked after the stylesheet (decision 42); there is no inline
script. Links between pages and to assets are
relative, so the same build works under any path, as it did under the
preview's before launch;
the canonical, alternate and preview-image addresses are absolute and
always name the final addresses. `/404.html` is the exception: the host
serves it at any unknown path, however deep, so its links and its
stylesheet start from the root.

### 6.3 The content model

One TypeScript type describes all the copy, and each language is a module
that satisfies it, so that parity is checked by the compiler. In outline
(names are indicative; the few budgets, in characters, belong to the
type):

| Part | Holds |
|---|---|
| `site` | the name, the role line, the title and description for search and for previews |
| `header` | the labels of the CV link and of the language links, the names of the languages, the skip link, the names read by assistive technology |
| `opening` | the sentence, three facts, the city and time zone, the availability line and its date, the four actions |
| `balcao`, `pendulum` | title, sentence, what to look at, figures (value, label, date), the stack line, actions, the visual's alternative text; for Pendulum, the labels of the play, stop and close controls |
| `path` | the sentence, the entries (period, heading, an optional line), the open-source title and items (line, links) |
| `contact` | the sentence, the labels of the items, languages spoken, the colophon, the privacy note, the licence line (the city and time zone are the Opening's strings, shown again) |
| `notFound` | the page's title, a line and a link label per language |

Beside the copy, one module of constants holds what is data and not prose:
the addresses (the profiles, the repositories, the demo, the piece, the CV
files), the e-mail address, the fragments of FR-04, the languages' own
names and short forms (the same on every page), and the language codes,
city and country that the structured data needs. Two marks are typography
and not copy: the separator between the parts of one line (the role and
the stack, a date and a place), which the templates write, and the
brackets around a link's address on paper, which the print stylesheet
writes.

### 6.4 The platform, as checked on 2026-11-24

| Feature | Used for | State | Note |
|---|---|---|---|
| `prefers-color-scheme`, `color-scheme` | themes | in the three engines for years | custom properties redefined in a media query |
| `prefers-reduced-motion` | FR-10 | in the three engines for years | every animation sits inside `no-preference` |
| `position: sticky` | the card | in the three engines for years | |
| Intersection Observer | the name above the card; the recording's arrival, start and pause; the still returning when the piece leaves the viewport | in the three engines for years | |
| `text-wrap: balance` | the sentence and the headings | in the three engines since 2024 | without it the lines break as plain text does |
| Transitions between documents (`@view-transition`) | the change of language | Chromium and Safari; not Firefox | enhancement only: Firefox navigates as usual |
| The Clipboard API | the copy control | in the three engines for years | needs a secure context; the address stays visible text |
| `<video>` with two sources | Pendulum's recording | H.264 in MP4 in the three engines for years; AV1 offered first, for the browsers that play it | each file, played by itself, reaches its end in the three engines of the test image; on the page each of them chooses the AV1 file, so the page's tests do not exercise the fallback; Safari and iOS are checked at hardening |

Scroll-driven animations became available in the three engines on 27
October 2026 and are not used (FR-08). The table comes from the browsers'
compatibility data as published, not from tests in each browser; hardening
checks each row on the owner's devices.

### 6.5 Behaviour in the browser

Small independent modules, each of which may fail without taking the page
with it: the name above the card; the fragments on the language links; the
copy control; the capture's fade-in; Pendulum's recording and its facade;
the counter.

---

## 7. Security and privacy

- **S-1 Storage.** No cookie, and nothing in local or session storage. A
  browser test asserts an empty `document.cookie` and empty storage after
  a full walk. The piece of FR-15 runs in its own site's frame, with that
  site's storage and its count of visits, only after the reader starts
  it; the privacy note says where the piece is loaded from and that that
  site counts visits.
- **S-2 Personal data on the page.** The name, the city, the public e-mail
  address, the public profile links, the CV files. Never a phone number, a
  street address, an identity number or a date of birth; the CV files obey
  the same rule. There is no portrait (decision 21).
- **S-3 Content Security Policy, by meta tag,** because the host sends no
  headers of ours: `default-src 'none'`; scripts, styles, images and fonts
  and video from this origin; `connect-src` this origin and the counter's,
  and nothing else (the page makes no call to this origin; a tool that
  reads `robots.txt` from the page, as Lighthouse does, can, decision 47);
  `frame-src` Pendulum's origin and nothing else; `base-uri 'none'`;
  `form-action 'none'`. No inline script, no inline style attribute and no
  `eval`. Its limit, said plainly: a meta policy cannot set
  `frame-ancestors`; the page holds no state and no action worth framing.
- **S-4 Other origins.** None but FR-23's call and the frame of FR-15,
  which is made only after the reader activates the facade (NFR-05). Links
  out are plain links.
- **S-5 Supply chain.** No runtime dependency. Development dependencies are
  locked and installed with `npm ci`, with install scripts off. Actions are
  pinned by commit. Workflow permissions are empty by default and minimal
  per job. CI holds no secret. gitleaks scans every commit in CI and the
  staged changes before each commit.
- **S-6 The domain.** Verified for GitHub Pages at the account, which stops
  another account from claiming it. The apex and `www` only, no wildcard
  record. HTTPS enforced.
- **S-7 What the counter learns.** Of a visit, the path, the referrer, the
  `ref` tag and the screen's width; of an event, its name alone: the
  section an address named, a section seen, an action used, with its place
  and the page's language. From the request itself GoatCounter derives the
  browser and the system (from the user agent), the country (from the IP
  address) and the language (from the browser's language header), and
  stores each only as counts per day, apart from the others. It keeps the
  site, the IP address and the user agent in memory for up to eight hours,
  tied to a random identifier, to count one visit once, and stores neither
  (decision 45 names the service; its privacy policy, read on 2026-12-04,
  describes this). Each derived item can be switched off in the site's
  settings; on 2026-12-04 all four are collected, and switching one off
  changes this paragraph and the privacy note. Global Privacy Control and
  Do Not Track are honoured. The host, GitHub Pages, keeps its own request
  logs under GitHub's policy. The privacy note says both things.
- **S-8 A public repository.** No private name, machine, account, path or
  working note in tracked files, commits or pull requests.

---

## 8. Operations

- **Hosting.** GitHub Pages, from this repository (the account's user
  site), published by CI's deploy job from `main` only after every check
  has passed; the job then requests the published home page.
- **Domain.** `rafasouza.dev.br` at the apex, `www` redirecting to it, and
  the `github.io` address redirecting too. Pendulum keeps a subdomain of
  its own (decision 6); a blog repository would answer under `/blog`
  (decision 1).
- **Before launch.** The root served the sober page (FR-24, retired). The
  designed page was built and seen locally, then published under
  `/preview/`, marked `noindex` and outside the sitemap, for hardening
  (M4). CI publishes whatever is on `main`, so the build's pull request
  was merged only when hardening started: after the copy and the
  documents were approved, and with the CV files in the placeholders'
  place (decision 33). The work of hardening, and what followed it before
  launch, was not published at the preview: it is published once, just
  before launch (decision 51).
- **Launch.** One pull request: the designed page moves to the root, the
  sober page and the preview go, and the preview's old addresses answer
  with the page of an unknown address (decision 55). It is merged on the
  author's word, once the page published just before it has been checked.
- **Changing the content.** A change to the content files is a pull request
  like any other. CV files are replaced in place.
- **After a deploy that changes text or tags:** paste the link into a
  messaging app and look at the preview (FR-19).
- **Figures age.** Each has a date; a project's figures are read again at
  its source when that project closes a milestone, and on the day the
  build is merged (decision 38).
- **Going back.** Revert the commit; the deploy job publishes the previous
  build.
- **Watching.** Nothing beyond CI's request after a deploy: the page has no
  server of its own.

---

## 9. Delivery plan

One pull request per slice; several slices may share a session. Hours are
estimates, and each slice records what it actually took.

| Milestone | Delivers | Done when | Hours |
|---|---|---|---|
| **M0 Skeleton** (done 2026-11-18) | the toolchain, CI, Pages and the domain; the sober page (FR-24) with its preview and search tags | the three addresses answer on the domain over HTTPS; CI is green and required on `main` | 3 (took 2.1) |
| **M1 Design** (closed 2026-11-24) | six full-screen levels drawn as static pages; set aside by the author after seeing them (decision 13). Its branch is kept and not merged | — | 9 (took 6.9) |
| **M3 Build** | the five sections, the header and the card, the two layouts, themes, languages, motion, the facade, the fallbacks (FR-01 to FR-17, FR-21, FR-22) with their tests. First slice: the page as static HTML and CSS in the three languages and both themes, for the author to see before anything else is built | every journey passes in the three engines; the author has seen the static page at 360, 1024 and 1280 px wide and accepted it | 23 |
| **M4 Hardening** | seen locally and on the preview as merged on 2026-12-03, and published just before launch (decision 51): accessibility, the engines and the in-app browsers by hand, the weight and speed budgets, the final preview images, the counter (FR-23) | NFR-01 to NFR-05 hold, with their numbers recorded | 4 |
| **M5 Launch** | the final copy in the three languages, the CV files (FR-18), the two closing tests, the link check; then the designed page takes the root and the preview goes | the first closing test passes and the second has been asked for (decision 56); no placeholder is left in the build; the author says go, and the root shows the designed page | 3 (took 3.2) |

There is no M2: version 1's motion prototype has nothing left to compare,
since the motion is decided (decision 15).

**Placeholders.** Until the author's CV files arrive, a one-page placeholder
PDF stands in for each, so that J1 can run from M3. A unit test fails the
launch pull request while a placeholder is in the build. No placeholder is
ever published: the files arrive before the build is merged (decision 33).

**The two closing tests.** (1) The thirty-second reader: a reader who has
seen nothing of the project receives only the first screen, as a picture
at 360 × 560 and at 1280 × 720 and as text, in each language, and must say
who this is, what he does, where he is, whether he is available and for
what, where the CV is and how to write to him, quoting the page for each
answer and naming what was unclear or not on that screen. (2) One person
from outside goes through the page alone on their own phone and says what
they understood; nobody explains anything. The launch does not wait for
the second's answer, which is recorded when it comes (decision 56).

---

## 10. Open decisions

**Decided by seeing, at M3's first slice.** The author looks at the static
page and says yes or names what changes:

- the preview image (decision 21), drawn at the first slice and made
  final at hardening.

**Decided since version 1:** the form of the page, its model, its motion,
its typeface, its colours, the card, the theme, the language line, the
identity, the budgets, the plan and Pendulum's facade (decisions 13 to
24); and, on seeing the static page, the profile icons and the first
screen without the card (25), the three facts in columns (26), and the
breakpoint of the wide layout, the dark theme's filled button, the
favicon and the first screen on a phone, which FR-14 now binds in the
three languages (27), and Pendulum's start as a recording that plays by
itself (28); and, with the launch copy, How I work's removal
(37), the copy (38), the 404 page's title (39) and, for OD-5, the English
CV on the Spanish page (40); at hardening, for OD-1, the counting
service, GoatCounter, called by the page's own script (45); and, at
launch, what the preview's old addresses answer (55), that the second
closing test does not hold the launch up (56), and that the first passes
with the words as they are (57).

---

## 11. After the first version (planned, not scheduled)

- Writing: a blog under `/blog`, in its own repository (decision 1); when
  it has a first text, a line in the fourth section, or a sixth section,
  points to it.
- A mark in the Balcão section that says whether the demo is up, read from
  its health endpoint.
- The CV as a page of the site, with the PDF as its printed form.
- Pendulum's live piece playing by itself, in place of the recording:
  it needs an embed mode in Pendulum (no interface, a pause at a set time,
  no counting), a step in that repository.

---

## 12. Requirement index

| Id | Milestone | Checked by |
|---|---|---|
| FR-01 The five sections | M3 | browser test |
| FR-04 An address for each section | M3 | browser test |
| FR-05 The header and the card | M3 | browser test |
| FR-07 Without JavaScript | M3 | browser test |
| FR-08 What moves | M3 | browser test; by eye |
| FR-09 The entrance | M3 | browser test; by eye |
| FR-10 Reduced motion | M3 | browser test |
| FR-11 Three languages | M0, M3 | type check; unit test |
| FR-12 Choosing the language | M3 | browser test |
| FR-13 Light and dark | M3 | browser test; unit test (contrast) |
| FR-14 The Opening in thirty seconds | M3, M5 | browser test; closing test |
| FR-15 The project sections | M3 | browser test |
| FR-16 Where the words come from | M3, M5 | unit test; link check by hand |
| FR-17 Contact and colophon | M3 | browser test |
| FR-18 The CV files | M5 | browser test |
| FR-19 Link previews | M0, M4 | unit test; by hand with a pasted link |
| FR-20 To be found | M0 | unit test |
| FR-21 The page that is not there | M3 | browser test |
| FR-22 On paper | M3 | browser test |
| FR-23 Counting visits | M4 | unit test; browser test |
| FR-25 The favicon | M3 | unit test |
| NFR-01 Weight | M3, M4 | unit test over the build |
| NFR-02 Speed | M4, M5 | Lighthouse by hand, recorded |
| NFR-03 Browsers and devices | every milestone | CI; by hand |
| NFR-04 Accessibility | M3, M4 | axe; keyboard test; unit test; by hand |
| NFR-05 Nothing borrowed at run time | M3 | browser test; `package.json` |
| NFR-06 Keeping it true | every milestone | review |
| S-1 to S-8 | M0, M3, M4 | browser test (S-1, S-3, S-4); CI (S-5); by hand (S-6) |

Retired: FR-02, FR-03, FR-06, FR-24.

---

## 13. What version 2 changed

| Version 1 | Version 2 | Decision |
|---|---|---|
| Six full-screen levels, one at a time, changed by gesture (FR-02, FR-03); a floor and a fit to the viewport (FR-06) | one scrolling document of six sections (five since decision 37) | 13 |
| A look to be invented in design sessions | the anatomy of two pages in use, measured, with the author choosing among researched models | 14 |
| A frame over every level: name, index, actions, selectors (FR-05) | a header that scrolls away; on wide viewports a card that stays, with the name above it | 13, 18 |
| The name as the only `h1` | the Opening's sentence as the `h1`; the name in the header | 14 |
| Arrival choreography, an entrance of up to 2.5 s, a motion prototype (FR-08, FR-09, M2) | a list of six things that move, and one entrance of three steps | 15 |
| A theme selector with three states, stored (FR-13) | the theme follows the system | 19 |
| A line offering another language, with memory (FR-12) | three links | 20 |
| Typeface and colours open | Fira Sans; warm paper and one ruby accent | 16, 17 |
| A visual identity document, a portrait open | tokens only; no portrait | 21 |
| A character budget on every string (FR-16) | budgets only where the layout needs them | 22 |
| The Opening's thirty-second answer whole at 360 × 560 (FR-14) | at 360 × 560 the name, the sentence, the role and the two actions; availability from 390 × 844 up | 14 |
| Local and session storage for theme, language and entrance (S-1) | nothing stored | 19, 20 |
| A project's visual to be chosen: a capture, a drawing or a live miniature (FR-15) | Balcão a capture; Pendulum a recording of its start that plays once, then a still that frames the live piece only when asked | 24, 28 |
| Six subjects (FR-01) | five sections: How I work removed, and its addresses retired | 37 |
