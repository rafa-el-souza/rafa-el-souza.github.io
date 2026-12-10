# Decisions

Each decision that shapes this site, with its reason and the evidence behind
it, oldest first. A changed decision gets a new entry that names the one it
replaces; entries are not rewritten. Questions still open are at the end.

## 1. The landing page takes the root of the domain; writing goes under `/blog`

*2026-11-18.* `rafasouza.dev.br` opens on a landing page about the author
and his work, served from this repository, the account's user site. A blog,
when it has a first text, lives in a repository of its own and answers
under `/blog`.

**Why.** A reader who arrives from a CV, a profile or a pull request wants
to know who this is before reading anything long. An earlier plan gave the
root to a blog; the blog has no text yet, and the root answered nothing
while two projects went live. On GitHub Pages a project repository named
`blog` is served under the user site's domain at `/blog` without any
further setup.

## 2. Three readers, in order

*2026-11-18.* The page is written first for someone recruiting, who gives
it thirty seconds; then for the engineer who decides a hire, who gives it
three minutes; then for peers. Where they conflict, the first reader wins
the first level and the second wins everything below it. The page makes no
offer to clients looking for freelance work.

**Why.** The first reader never scrolls, so the first level has to be a
complete answer; the second reader scrolls for evidence, so every level
below has to link to it. A page that also sold a service would blur what
it asks of the first two.

## 3. Six levels, one per subject, a level for each project

*2026-11-18.* The first version has six levels: Opening, Balcão, Pendulum,
How I work, Path and open source, Contact. Each of the two recent projects
has a level of its own, not a shared portfolio level.

**Why.** Each level costs the reader a gesture, so each has to earn it. The
two projects have live sites and show different things: one a Rails product
with its evidence, the other numerical work and a front end with no
framework and no graphics library.

## 4. TypeScript without a UI framework, on the tools of Pendulum

*2026-11-18.* Plain TypeScript; Vite; the HTML of each language made at
build time; no runtime dependency. The tools and their versions are those
of Pendulum, the author's other static site: Vitest, Playwright in three
engines, ESLint, Prettier, gitleaks, one CI workflow that publishes to
GitHub Pages. A motion library enters only by a new entry here, after the
motion prototype shows something the platform cannot do.

**Why.** The page has three pieces of state (the level, the language, the
theme) and no data to fetch. A UI framework would add tens of kilobytes and
a hydration step before the first frame, which is exactly where the
entrance animation has to start. The author's other work already shows
React (Balcão) and framework-less TypeScript (Pendulum); what this page can
show is the judgement of using neither where neither is needed, with a
number to say for it: no runtime dependency.

## 5. Portuguese at the root, English and Spanish beside it, no redirect

*2026-11-18.* Portuguese at `/`, English at `/en/`, Spanish at `/es/`, each
a complete page. The page never redirects by the browser's language; on a
first visit it offers the better match in one line.

**Why.** An automatic redirect breaks shared links, link previews and the
Back button, and a static host cannot negotiate the language on the server.
The author chooses which address goes on which CV and profile, so most
readers arrive in their language already.

## 6. GitHub Pages on the apex domain; other project sites keep their own subdomains

*2026-11-18.* The site is published by GitHub Pages from the account's
user-site repository, on `rafasouza.dev.br`, with `www` redirecting. The
domain is verified for the account. Pendulum keeps a subdomain of its own.

**Why.** A custom domain on a user site is used for every project site of
the account that has none of its own, so the two roots that answered
nothing are fixed by one setting. Pendulum's subdomain was decided before
this site existed and stays; a separate origin also keeps each site's
storage apart.

**Evidence.** GitHub's documentation, "About custom domains and GitHub
Pages", section "Using a custom domain across multiple repositories", read
2026-11-18.

## 7. Visits are counted in aggregate, without cookies, and the page says so

*2026-11-18.* One count per visit, no cookie, nothing stored that
identifies a visitor; links the author spreads carry a source tag; Global
Privacy Control and Do Not Track switch the count off. Which service counts
is open (see the end).

**Why.** GitHub Pages gives no statistics at all, and a page made for a job
search needs to know whether the link on the CV is ever opened. Counting
only what that question needs keeps the page free of consent banners and
of anything to hide.

## 8. A sober page first

*2026-11-18.* The first deploy publishes a plain page with the name, a
line, and the links, in three languages. The designed page is built and
hardened at a preview address marked `noindex`, and replaces the plain page
whole at launch, in one pull request.

**Why.** The domain should answer from the first day; the design should
take the time it takes; and the root should never show the designed page
half done, without its CV files or before its checks.

## 9. A process in proportion to a small static site

*2026-11-18.* One short design document with numbered requirements and
acceptance scenarios; this log, with no separate decision records; half a
page on security and privacy inside the design document; one CI workflow;
one pull request per slice. Two things come before the build because here
they are the product: a design slice in which every level is drawn and seen
before any of it is built, and a motion prototype in which the level
change and the entrance are tried on real devices. CSS is reviewed by
looking and measuring; automated code review runs on the changes the author
names.

**Why.** The page is small and nothing on it is critical; what it has to
get right is how it looks, how it moves and how fast it answers, and those
are judged by eye and by measurement.

## 10. The code under MIT; the texts, the CV files and the visual identity, all rights reserved

*2026-11-18.* The code in this repository is under the MIT licence
(`LICENSE`). The texts of the page, the CV files and the visual identity
are not licensed for reuse: all rights are reserved. The licence line of
the last level says both. This answers OD-2 of the design document.

**Why.** The code is the part another developer may want to read and
reuse. The texts and the CV speak for one person, and the identity is made
for this site; their reuse is not offered.

## 11. The name shown is Rafa Souza

*2026-11-18.* The page shows the author as Rafa Souza: in its title, its
heading and its structured data, and at the start of the CV files' names
(FR-18). This answers OD-3 of the design document.

**Why.** It is the name the domain spells and the commits carry, so a
reader who arrives from either finds the same name on the page.

## 12. The availability line names remote work, and hybrid work in three cities, with its date

*2026-11-18.* The availability line, on the Opening and on the last level,
says that he is available for remote work, or for hybrid work in Belo
Horizonte, São Paulo or Florianópolis, and carries its date. Its wording
comes with the copy and is approved with its level. This answers OD-4 of
the design document.

**Why.** The first reader decides in thirty seconds whether a role fits
(decision 2), and where he can work is part of that answer; a line about
availability without a date cannot say whether it still holds.

## 13. One scrolling document of six sections

*2026-11-24.* The page is an ordinary scrolling document. The six subjects
of decision 3 stay, in the same order, as six sections with their
addresses; nothing takes over the wheel, the touch or the keys. This
replaces the form that decision 3 and version 1 of the design gave them:
full-screen levels shown one at a time, with a frame over them and a fit
to the viewport (FR-02, FR-03, FR-06, retired). The design slice and the
motion prototype of decision 9 go with it.

**Why.** The levels were drawn in full, as static pages in three languages
and two themes. A page that behaves like an application reads as frontend
work, which is not what a backend developer's page is for; a document
that scrolls costs a fraction to build and to keep.

## 14. The design follows pages in use; the model is a product sheet with a poster

*2026-11-24.* The look is not invented. Pages in use were surveyed (36
personal sites of backend and infrastructure engineers and 45 product and
project pages, read in their markup and stylesheets, the shortlists also
seen in a browser), scored on a written rubric drawn from decision 2's
readers, and reduced to
three models: one column with the proof in it; a paper with a margin; a
product sheet with a poster. The author chose the third, whose anatomy comes from the pages of Kamal and of
Campfire (`visual.md`). With the model, the Opening's sentence
becomes the page's heading and the name moves to the header; and on a
phone-sized viewport the first screen holds the name, the sentence, the
role and the two actions, with availability following from 390 × 844 up
(FR-14).

**Why.** A concept invented for the page is what version 1's design
sessions produced and what the author set aside (decision 13). A model
taken from pages that already work replaces invention with a choice
between things that can be looked at, and its measures can be checked.
The survey's caution is recorded: the third model is the closest of the
three to a marketing page, so the rest of these decisions keep it plain.

## 15. Motion answers the reader; one entrance

*2026-11-24.* Nothing moves unless the reader acts, except one entrance of
the Opening on load: three steps of 300 ms at most. FR-08 lists everything
that moves. There is no reveal on scroll, no effect tied to the scroll
position, no figure that counts up. Version 1's motion prototype (M2) is
not built.

**Why.** Of 36 well-regarded pages read for their motion on 2026-11-24, 23
never animate their text in, and the seven personal sites that animate on
load and on scroll all belong to frontend or design engineers. Usability
research on animation (Nielsen Norman Group, 2017 to 2023) finds that it
helps as feedback, as a change of state or as orientation, and delays a
reader with a task when it plays on load or on scroll. One short
entrance is the part of motion that fits a product sheet without making
the page a showpiece.

## 16. One typeface, Fira Sans, served from this site

*2026-11-24.* All text is set in Fira Sans, in three weights, from files
this site serves. The author chose it among eleven candidates seen on the
page's own text.

**Why.** The model's pages rely on type for their character, which the
system's font, different on every machine, cannot give. Fira Sans is under the SIL Open Font License, and its three
files weigh about 74 kB, inside NFR-01's budget; nothing is requested from
another origin (NFR-05).

## 17. Warm paper and one red

*2026-11-24.* The colours are a warm near-white ground, a near-black ink,
and one accent, the red of Ruby and of Rails, in a light and a dark theme
(`visual.md`). The author chose this scheme among three seen on the page's
own text; the other two were a slate with a blue accent and a black and
white with no accent.

**Why.** One hue with one meaning (what can be activated, and the name of
each section) keeps the page plain, and this hue belongs to the stack the
page is about. Every pair of text and ground passes WCAG AA, computed.

## 18. A card that stays in view on wide viewports, with the name above it

*2026-11-24.* From 1200 px of width up, the three facts, the availability
line and the actions sit in a card beside the text that stays in view
while the page scrolls; when the header has scrolled away, the name and
the role appear above the card. Below that width there is no card and the
same block sits in the Opening. Seen with and without the card at each
width, the page keeps it on wide screens and has none on medium and
narrow ones.

**Why.** On a wide screen the card keeps who this is, the CV and the
e-mail one activation away at any depth, which the frame of version 1 did
with far more chrome. On smaller screens it would cover the text or need
to be moved, and the header's CV link does the job. The name sits outside
the card's box so that its arrival moves nothing.

## 19. The theme follows the system, and nothing is stored

*2026-11-24.* There is no theme selector. Light and dark follow the
browser's preference. With decision 20, the page stores nothing in the
browser: no cookie, no local or session storage.

**Why.** Of the eight product pages shortlisted in the survey, one has a
dark theme, and it follows the system without a control; a selector is a
habit of documentation sites. Without it the page needs no script before
its first paint and no storage, and the privacy note gets shorter.

## 20. No line suggesting another language

*2026-11-24.* The three language links are the only way to change
language. The line that offered the browser's language, and its memory,
are gone.

**Why.** The links are in the header of every page. The line needed a
script, storage and three more strings to save a reader one activation.

## 21. No identity beyond the tokens; no portrait

*2026-11-24.* The page has no logo, no mark and no portrait. Its favicon is
the initials in the page's ink; its preview image is the sentence, the
name and the role in the page's type. The identity option drawn during
version 1 is kept on its branch and not used.

**Why.** An identity reads as frontend work and says nothing of a
backend career. Type, five colour roles and the content carry the page.

## 22. Character budgets only where the layout needs them

*2026-11-24.* A string has a budget only if the layout breaks without one:
the Opening's sentence, the labels of the figures, of the actions and of
the header's links. This replaces the budget on every string that the fit
of version 1 required.

**Why.** A level had to fit a viewport, so every text had a ceiling. A
document takes the height its text needs; a longer sentence makes the page
longer, not broken.

## 23. Built locally, then a preview, then the root

*2026-11-24.* The designed page is built and seen locally,
starting with a static page in the three languages; it is published under
`/preview/` only for hardening, and takes the root at launch. The copy
may be revised before launch; until then the sections keep the content of
version 1.

**Why.** Seeing the page is how its look is decided, and that needs no
public address. The preview stays for what only a public address allows:
a phone and the browsers inside other apps.

## 24. Balcão is shown as a capture; Pendulum behind a facade

*2026-11-20, recorded 2026-11-24.* Balcão's section shows a capture of the
live demo. Pendulum's shows a still with a play control; activating it
frames the live piece from Pendulum's own site in the still's place, and
a close control, Escape pressed outside the piece or scrolling it out of
view bring the still back. This is the exception that NFR-05 and S-3
name.

**Why.** Balcão's own security policy refuses to be framed, and a
conversation started from this page would spend the demo's budget and
bring its session cookie to a page that promises none. Pendulum can be
framed, but it answers to drag, wheel and keys, so it must not start, or
hold the scroll, unless the reader asks.

## 25. Profile icons, and a first screen of its own where there is no card

*2026-11-25.* LinkedIn and GitHub are shown as icons of 1.8 rem,
in the block of facts and actions and in Contact, where version 2's first
drawing had two text links. And on a viewport without the card, the
Opening with its block takes the first screen whole: the second section
never shows on it, at any height. Both were decided on the static
page.

**Why.** The two marks are recognised faster than their names and give
the block a clear end under the two buttons. Without the card, a tall
window let the top of the Balcão section into the first screen, under a
block that was meant to be read alone; with the card, the first screen
is two columns and the section beside it belongs there.

## 26. Without the card, the three facts are three columns

*2026-11-25.* On a viewport without the card and wider than a phone, the
Opening's three facts stand side by side, each with its first words as a
short heading and the rest under it. On a phone they are three lines with
the first words in bold; in the card they stay plain lines. The content
files mark where each fact's first words end. The author chose this among
four ways seen on the page: as it was, the first words in bold with lines
starting at the left, three columns, and the facts moved after the
actions.

**Why.** As three centred sentences of the text's own weight, stacked
between the role line and the availability line, the facts read as a
block of five centred lines with nothing for the eye to hold. Columns
use the width that was empty on both sides and give each fact a word to be found
by. The wording of the headings is the first cut and is revisited with
the rest of the content (decision 23).

## 27. Four things decided by seeing the static page

*2026-11-25.* The author saw the static page in the three languages and
both themes, with each alternative one switch away, and decided:

- **The wide layout starts at 1200 px** (75 rem). 1100 px and 1280 px
  were the alternatives. At 1280 × 720 the card ends about 30 px above
  the bottom of the viewport at the top of the page, and about 90 px
  above it once it sticks.
- **In the dark theme a filled button is the light accent with dark
  text**, as `visual.md` tables it. The alternative, the light theme's
  red with white text, reaches about 2.9:1 against the dark ground,
  under the 3:1 an interface part needs.
- **The favicon is inverted against the browser**: a dark tile with light
  initials in a light browser, a light tile in a dark one. The first
  drawing had the page's own ground and vanished into a tab of the same
  colour.
- **The first screen on a phone is FR-14's as proposed**: below 40 rem
  the actions come before the availability line and the facts. Measured
  in the three languages at 360 × 560, the two buttons end at 396, 400
  and 447 px and the profile icons at 452, 456 and 504; at 390 × 844 the
  availability line and the three facts are on the first screen too.

The profile icons are in the text's colour, not the accent, which was the
other option seen.

## 28. Pendulum's start plays by itself, as a recording

*2026-11-25.* When Pendulum's section comes into view, a recording of the
piece's first ten seconds plays once, without sound, and ends on its last
frame, where the play control invites the reader; activating it frames the
live piece as decision 24 describes, which stands for everything after
the recording. The recording is a file this site serves. It pauses out of
view and on a hidden tab, keeps a stop control in view while it plays,
and is not loaded when the browser asks for reduced motion or to save
data. It adds a second exception to "nothing moves unless the reader
acts" (decision 15) and a line of its own to the weight budget: 900 kB
for one file, asked for only as the section nears. The author chose ten
seconds, between the still alone, a recording of five seconds and one of
ten.

**Why.** A still says little of a piece whose point is how order turns
into chaos; ten seconds show it, and end on the picture that the five
second cut stops short of. The live piece itself cannot play unasked: its
site counts visits and keeps a key in the browser, which this page
promises not to do, and it answers to drag, wheel and keys. A recording
is this page's own file and under its control. The clips were made from a
local build of the piece, frame by frame, and encoded as AV1 (560 kB) and
H.264 (852 kB); both played to their end in the three engines of the test
image. Not yet checked on Safari and iOS, which hardening covers. For its
first three seconds the recording shows the piece's own controls button
at the corner where this page's stop control sits.

## 29. The availability line is shown once, in the Opening

*2026-11-25.* The availability line with its date is in the Opening's
block, which is the card on a wide viewport, and nowhere else. Contact
does not repeat it. This replaces the part of decision 12 that put the
line "on the Opening and on the last level"; what the line says, and that
it carries its date, stand as decision 12 has them.

**Why.** Version 1 showed one level at a time, so a reader on the last
level had the line nowhere in sight. Version 2 is one document: on a wide
viewport the card keeps the line beside every section, Contact included,
and on a narrow one Contact already lists the ways to reach him and the
city and time zone. A second dated line is also a second place to forget
when the date changes.

## 30. axe checks the built page in the browser tests

*2026-11-25.* `axe-core`, through its Playwright package
(`@axe-core/playwright`, pinned at 4.14.1), is a development dependency,
and the browser tests run it over the built page as NFR-04 describes: each
language at 360, 1024 and 1280 px wide, in both themes, with no violation
allowed, and the page of an unknown address the same way. It runs axe's
rules for WCAG 2.0 to 2.2 at levels A and AA and its best practices, in
Chromium alone: tried in the three engines, it found the same in each, and
the other two added more than two minutes to the suite. It is the first
development dependency that did not come with the toolchain copied from
Pendulum. Nothing of it
reaches the published site: `package.json` still has no `dependencies`
(NFR-05). Its first run found no violation.

**Why.** The specification has named axe for the accessibility run since
version 1, and the review of the built page still found, by measuring,
three targets under 24 × 24 px that no test had looked at. The keyboard
test and the contrast test cover what they compute; axe covers names,
roles, landmarks and the structure of the document, and measures contrast
and target size on the rendered page, on every change. It sees each page
as it is after loading, at the top: the recording while it plays, the
framed piece and the name above the card are not in its run. What no tool
can judge stays with the pass by hand at hardening.

## 31. The profile icons keep the accent on hover

*2026-11-25.* On hover the LinkedIn and GitHub marks take the accent, as
on the static page the author accepted. The alternative was a slight
growth, as the play control has, with the mark left in the text's colour;
the author kept the accent.

**Why.** The marks are in the text's colour at rest and take the accent
only while pointed at, as the accent marks what can be activated across
the page (`visual.md` §2).

## 32. The two project pictures answer a click

*2026-11-25.* A click or a tap on Balcão's capture opens the demo, as the
section's first action does. A click or a tap anywhere on Pendulum's
still, while its play control shows, does what that control does. The
author chose both. Offered at the same time and left out: the Opening's
facts as links to their sections. Not
recommended, and not built: the section titles as links, Balcão's figures
as links to their evidence, the employers' names in the Path as links.

Nothing is added for the keyboard or for assistive technology, which
already have the action and the play control; the capture keeps its
alternative text, and each section still has one link to its demo in the
Tab order.

**Why.** A picture of an interface invites a click, and a still with a
play control at its centre is read as one large control; a reader who
clicks either and gets nothing takes the page for broken. The actions
under each picture stay, because a picture that is a link does not say so
to everyone.

## 33. The build is merged when hardening starts

*2026-11-25.* The pull request that brings the designed page to `main` is
merged only after the copy and version 2's documents are approved, and
with the CV files in place of the placeholders.
Until then the work is committed locally and not pushed. The author chose
this over the alternative, merging at once with CI keeping the preview
and the CV files out of what it publishes.

**Why.** CI publishes what is on `main`, so merging the build publishes
the preview, the CV addresses, the new page for unknown addresses and the
favicon on the live domain; and the repository is public, so a push
alone shows copy the author has not approved, which this repository's
rules do not allow. Decision 23 already publishes the preview "only for
hardening"; this entry says which event that is.

## 34. Pendulum's play control is a button with words

*2026-11-25.* The control that starts the live piece is a button that
says "Experimente aqui", "Try it here", "Probar aquí", where there was a
round control with a triangle. The author chose words over a caption
under the still, a mark on the recording while it plays, and the piece
starting by itself when the recording ends (which decision 28 rules out).
An icon beside the words, a hand that taps, was tried in seven drawings
from five open-licensed sets and left out. The stop control keeps its two
bars.

**Why.** A triangle at the centre of a picture, shown as a recording
ends, means "play it again", and nothing else on the section said that
the piece itself runs here: the action under it opens Pendulum's own
site. Two words say both what happens and where. As the control's name
they also serve a reader who does not see the picture.

## 35. Two click tests run in one language

*2026-11-25.* Two browser tests that clicked through the same behaviour
once per language now click in English alone, still in the three
engines, and each language's words are checked apart. The click at a
corner of Pendulum's still that frames the piece (`facade.spec.ts`): the
close control's words and the heading that names the frame are checked
in each language by the test of the play control's words, which loads
each language already. The click on Balcão's capture and its keyboard
walk (`capture.spec.ts`): the demo link's words and address and the
capture's alternative text are checked in each language by a test that
only loads the page. The copy control (FR-17) keeps its three languages:
with its 2 s counted on a clock the test moves rather than waited for, a
language costs about a second there, and the clipboard and the status
region are worth checking in each. The author chose this from a review
of the suite's time, measured at 14.1 minutes for 397 tests run one at a
time, together with reading J2's boxes in one call per step, the clock
for the copy control, and decision 36.

**Why.** What a click does, where the focus goes and what is requested
are the page's script, the same in every language; what differs is
words, and words are checked where they cost little. Run in three
languages, the two clicks took 38 s of a full run; in one, with the
words checked apart, 22 s. What is no longer proven is the click itself
on the Portuguese and Spanish pages.

## 36. A quick run in Chromium, for working

*2026-11-25.* `npm run e2e:quick` runs the browser tests in Chromium
alone. It is for working between changes; before a commit, and in CI,
the full run in the three engines stays (NFR-03). The author chose it
from the same review as decision 35.

**Why.** The suite runs one test at a time: a second worker made FR-09's test of
the entrance's first frame fail in WebKit in both runs that tried it.
Each test there pays about half a second to open its page in Firefox and
in WebKit, and a tenth of that in Chromium, whose share of the full run
was 231 s of 827. What a quick run does not see is what only Firefox or
WebKit does, as WebKit taking up again a recording the page had paused,
found in the same review; the full run sees it.

## 37. How I work leaves the page

*2026-11-25.* The page has five sections: Opening, Balcão, Pendulum, Path
and open source, Contact. How I work, the fourth of decision 3's six
subjects, is removed whole, in the three languages. Its addresses
(`#como-trabalho`, `#how-i-work`, `#como-trabajo`) are retired; one of
them opened directly lands at the top of the page, as any fragment that
names no section does (FR-04). The page was never published with the
section, so no link outside points to them. The card beside the text on
wide screens spans nine rows of the grid, the five sections and the four
rules between them, where it spanned eleven. Contact's colophon, which
says how this site is made, stays.

**Why.** The author's decision.

## 38. The launch copy

*2026-12-03.* The page's strings are approved in the three languages, in
the revision that decision 23 left room for, and the content files hold
them. What changed from version 1's copy:

- **The availability line** names remote work, and hybrid work in Belo
  Horizonte. This replaces the three cities of decision 12; that the line
  carries its date stands, and so does decision 29.
- **The third fact** opens with "3 idiomas", "3 languages", "3 idiomas",
  the words that head its column where the facts are columns (decision
  26), and goes on with the three languages and how each is spoken.
- **Balcão's figures** are those of 24 November 2026: 2,096 RSpec
  examples, 33 of 33 health questions tested against the real model, 22
  architecture decisions on record. The days to the MVP are unchanged.
- **Pendulum** calls its check in Python a reference calculation, in the
  stack line and in its second figure's label;
  the still's alternative text describes the still the page shows, the
  recording's last frame (decision 28).
- **The Path** has six entries: between the training in web development
  and the pharmacy, Olympia, a cooperative bar in Belo Horizonte, from
  2014 to 2020.
- **The licence line** names the code, the texts and the CV. Since
  decision 21 the page has no visual identity of its own to reserve; this
  replaces that part of decision 10, which otherwise stands.
- **The privacy note** adds that Pendulum, once the reader starts it, is
  loaded from its own site, and that that site counts visits with
  Cloudflare Web Analytics (S-1).
- **The English page** is in American spelling ("neighborhood",
  "license"). The repository's own documents keep theirs.

The names read by assistive technology, the colophon and Contact's
sentence stay as versions 1 and 2 had them. On the day the build is
merged, each project's figures are read again at their source and its
date becomes the day of that reading; the availability line's month
becomes the month the page is published.

**Why.** The author's decision.

## 39. The page of an unknown address has a title of its own

*2026-12-03.* The 404 page's title says that the page was not found,
then the name: "Página não encontrada · Rafa Souza". Its tab showed the
name alone. Each language's content file holds the title in its
language, as it holds every other string; the page shows the Portuguese
one, the language the document declares (FR-21). Its heading stays the
name.

**Why.** A tab, the history and a bookmark show the title alone, and the
name alone there reads as the site's home. The host serves one page for
every unknown address and a document has one title, so it is the title
of the document's language; the three lines inside it stay in their own
languages.

## 40. The Spanish page offers the English CV

*2026-12-03.* No CV is written in Spanish. The Spanish page offers the
English file and says it is in English, as FR-18 and the content files
have it. This answers OD-5 of the design document.

**Why.** The author's decision.

## 41. The figures and the month, read for the merge

*2026-12-03.* Read again at their sources, as decision 38 asks. Balcão has
2,112 RSpec examples (the suite's run on its main branch), 33 of 33 health
questions tested against the real model and 22 architecture decisions on
record; its date is 3 December 2026. Pendulum's three figures are
unchanged, and its date is the same day. The availability line carries
December 2026. The CV files are the author's, in the placeholders' place
(decision 33). This replaces the 2,096 examples and the date of 24
November in decision 38.

**Why.** A figure shown with a date is read on that date.

## 42. The stylesheet comes before the script

*2026-12-03.* In the designed page's head, the stylesheet's link comes
before the module script. The build wrote them the other way round, as
Vite writes every page it bundles; a hook of the build now moves the
stylesheet first (`vite.config.ts`). The sober page and the 404 page have
no script and do not change.

**Why.** WebKit runs a module script that comes before a stylesheet, and
fires `DOMContentLoaded`, before the stylesheet applies; Chromium and
Firefox wait for the head's stylesheets before they run a deferred script.
Traced in WebKit 27.2 (Playwright 1.65.0) on Ubuntu 24.04, the system of
CI's runner: `DOMContentLoaded` came before the stylesheet applied, and
after it with the link first. In CI, WebKit failed FR-13's test of the
first frame, which reads the ground at `DOMContentLoaded`; with the link
first it passes. Nothing visible changes: the first frame already waited
for the stylesheet.

## 43. In WebKit, the entrance's tests count from the matched address

*2026-12-03.* On a load at a section's address, WebKit draws its first
frames at the page's top and matches the fragment to its section only
after the load; the entrance, which `:target` turns off (FR-09), starts in
those frames and is cut short when the fragment matches. The browser tests
of FR-04 and FR-09 count the animations that start, and the frames drawn,
once the fragment is matched, as FR-09's fifth point now says. Chromium and
Firefox match it before their first frame, so their tests lose nothing. The
page does not change; Safari itself is seen at hardening. The author chose
this over a small script of the site's own in the head, run before the
first frame, that would turn the entrance off from it.

**Why.** Nothing in the page as it is can act in those frames: its
stylesheet cannot see the fragment before WebKit matches it, and its one
script runs after the stylesheet (decision 42). A blocking script would add
a request before the first paint and a second script to §6.5, to change a
frame or two of a page that then jumps to its section. Traced in WebKit
27.2 (Playwright 1.65.0) on Ubuntu 24.04: the first frame at about 120 ms
with the page at its top and no `:target`, the fragment matched about
45 ms later. With the rule that turns the entrance off removed, both tests
still fail, in Chromium and in WebKit.

## 44. Back returns to the place left, not to its pixel

*2026-12-03.* The browser tests of Back from the Balcão demo (J2, FR-04)
let the page rest half a second on the demo's link before following it,
as a reader does, and after Back check that the link is in view again,
not that the scroll is at the pixel that was left. FR-04's scenario says
so. The shift that WebKit shows is left to hardening, with Safari by hand.
The author chose this over giving the page a fallback font with Fira
Sans's measures now, so that the swap moves nothing; that belongs with
hardening's measure of layout shift.

**Why.** On CI's runner, WebKit reloads the page on Back, with no page
cache, and two things move the place. With the click following a scroll
at once, the position it keeps is at times the one from before the scroll
(0, or 3255 for 1335). And it restores the position in the first layout,
before the page's fonts arrive: when Fira Sans replaces the fallback, the
page grows 140 px shorter and the place moves 34 px on the Portuguese page,
and about 105 px on the English one in J2's first run. A diagnostic run on CI, three times for each
case in each engine, showed it; Chromium and Firefox came back to the
pixel every time, and no run outside CI did otherwise. With the page set to
forget its scroll, both tests fail, in Chromium and in WebKit.

## 45. Visits are counted by GoatCounter, through the page's own call

*2026-12-04.* GoatCounter's hosted service counts visits (decision 7), at
the site's code `rafasouza`. The page does not load GoatCounter's script:
a module of its own (`src/behaviour/count.ts`) sends one request to the
service's `/count` once the page has loaded and is shown, with the path,
the referrer, the `ref` tag and the screen's width, and without cookies;
it does not read the answer. The tag goes as the query from which
GoatCounter reads a campaign's source, and leaves the address shown
whether it is counted or not. The page counts at the site's own address
alone. The policy's `connect-src` names the counter's origin (S-3). The
author chose GoatCounter over counting nothing, which answers OD-1; the
page's own call over GoatCounter's script served from this site, which
OD-1 recommended; and counting at the site's own address alone over
counting everywhere but on a local address, as GoatCounter's script does.

**Why.** GoatCounter sets no cookie and stores neither the IP address nor
the user agent: it keeps them in memory for eight hours, tied to a random
identifier, to count one visit once (its documentation, "Sessions
and visitors", read on 2026-12-04). Its script, `count.js`, read the same
day, writes to local storage when an address ends in
`#toggle-goatcounter`, which S-1 does not allow; honours neither Global
Privacy Control nor Do Not Track; sends the page's title; and, refused,
falls back to an image, which would bring the counter's origin into
`img-src` too. Its documentation says that the parameters of `/count` are
stable and that an integration of one's own is safe. The module adds
1,387 bytes to the script, 534 compressed with gzip. At the site's own
address alone, the review copy opened from disk, the build on a machine
and CI's runs are not counted as visits; the browser tests load the build
under the site's address, with every request answered on the machine, to
check the call itself.

## 46. Until Fira Sans arrives, a fallback with its measures

*2026-12-04.* After Fira Sans, the page's type names fallback faces made
of fonts the system has: Arial, or Liberation Sans, which has Arial's
measures, then Roboto. Each is scaled by `size-adjust` so that the page's
own text in the three languages takes the width it takes in Fira Sans, and
given Fira Sans's ascent and descent and no line gap, so that the swap to
Fira Sans moves the page as little as one width for all its text can.
Fira Sans's 600 and 800 are measured against the bold. This is the
fallback decision 44 left to hardening. The fonts are not preloaded: the
author chose the fallback alone over the fallback with the three fonts
preloaded, measured below.

**Why.** On the published preview, Lighthouse 13.7.0 with mobile
emulation measured a Cumulative Layout Shift of up to 0.044 on the English
page, over NFR-02's 0.02, and its audit named the web font's arrival as
the cause. Fira Sans has 1000 units to the em, an ascent of 935, a
descent of 265 and no line gap. Its width over Arial's, read from the font
files over the visible text of the three pages, is 100.78 % at 400, and
94.67 % and 94.80 % at 600 and 800 against Arial Bold; over Roboto's,
101.69 %, 100.41 % and 100.54 %. Measured on the wrapping text alone, as
Firefox and WebKit shape it, the ratio at 400 is 100.6 %.

The layout shift of a first visit in Chromium, throttled as Lighthouse's
mobile run is (150 ms of round trip, 1.6 Mbit/s, the processor four times
slower), at 412 × 823, the median of three loads, each language in the
order pt, en, es: before, 0.0463, 0.0431, 0.0204; with the fallback,
0.0029, 0.0007, 0.0192. The first paint stayed at about 0.7 s. With the
three fonts preloaded as well, the shift was 0 in each language, and the
first paint came about 0.23 s later, at about 0.93 s, the time the fonts
take to arrive.

What it does not do. One width for all the text cannot match each
paragraph: a paragraph is up to 5 % wider or narrower in Fira Sans than in
the fallback, so at 360 px one can still gain or lose a line. Firefox does
not set text in a `local()` face while the web font is loading; it uses the
system's font, so it gains nothing. WebKit on Linux does not find the bold
by its full name; Safari on Apple's systems is seen by hand.

## 47. The designed page may connect to its own origin

*2026-12-04.* The designed page's policy allows connections to the site's
own origin as well as the counter's: `connect-src 'self'
https://rafasouza.goatcounter.com`. The page makes no call to its own
origin. The sober page and the page of an unknown address keep their
policies; at launch the designed page takes the root (§8). The author chose
this over keeping the policy and checking Lighthouse's `robots.txt` audit
by hand.

**Why.** Lighthouse reads `robots.txt` from inside the page, under the
page's policy. Lighthouse 13.7.0, on 2026-12-04, found the published sober
page's `robots.txt` invalid ("Fetch of robots.txt failed: ... CSP
violation") and gave it an SEO score of 92, every other SEO audit passing;
the designed page's policy refused the same fetch. NFR-02 asks for 100. A
crawler reads the file from the host, not from the page, and the file is
valid. The site's own origin serves public static files alone, and only
the site's own script runs (`script-src 'self'`, no inline script), so
allowing it lets nothing out that is not already public.

## 48. The counter also counts the sections seen and the actions used

*2026-12-04.* Besides the visit (decision 45), the page counts, as
GoatCounter's events: the section the address names on arrival; each
section the first time its heading comes into view; and each action the
first time it is used, named with its place and the page's language
(`en/click/opening-cv-en`). The actions are the CV links, the e-mail and
its copy control, the profiles, each project's links, Pendulum's play
control, the language links, the open-source links and this site's code.
An event carries its name alone, and each name is sent once in a page's
life, so a visit sends at most one request per section and per action. The
request of a click on a link out is kept alive, so that it is counted
though the page is left. The author chose these three over the visit
alone, and over sending also the screen's height and density, the page's
title, or the theme and reduced motion. This extends decision 45, whose
count of the visit stands.

**Why.** The page is made for a job search (decision 7). A CV is a file of
this site, and no counter sees it downloaded: a click on its link is the
only sign that it was opened. The sections seen say whether readers go
past the Opening; the arrival says which links to a section are used. The
counter's script grows from 1,387 to 4,126 bytes, 1,504 compressed with
gzip; all the JavaScript is 3,657 bytes compressed, of NFR-01's 30,000.
GoatCounter's terms, read on 2026-12-04, offer the hosted service free
for "reasonable public usage", a personal website among it. What is not
counted: a request an ad blocker refuses (GoatCounter's documentation
estimates that a third of pageviews are lost so), and a CV opened from a
long press's menu, which fires no click.

## 49. The budgets, as measured at hardening

*2026-12-04.* What NFR-01, NFR-02 and NFR-04 measured at hardening, on
this branch's build and on the preview published from `main`.

**NFR-01**, this branch's build, compressed with gzip; the unit test over
the build holds. The designed page's HTML: 5,122 bytes in Portuguese,
4,908 in English, 5,119 in Spanish, of 20,000. All CSS: 4,220 of 30,000.
All JavaScript, the counter's included: 3,657 of 30,000. The three fonts:
73,848 of 120,000. The first view: 85,566, 85,352 and 85,563 of 200,000.
Everything a language loads but Pendulum's recording: 359,249, 359,035
and 359,246 of 600,000. The larger recording, as served: 851,636 of
900,000.

**NFR-02**, Lighthouse 13.7.0, mobile emulation with simulated
throttling, run from a container on a machine of two cores, on the
published preview (before decisions 45 to 48), three runs per language:
Performance from 74 to 100, medians 95, 99 and 100 (pt, en, es);
Accessibility and Best Practices 100 in all nine; SEO 54 in Portuguese and
61 in English and Spanish. Largest Contentful Paint from 0.92 to 1.18 s,
of 1.8. Cumulative Layout Shift up to 0.0442, on the English page, of
0.02: decision 46. Total Blocking Time, medians 52, 105 and 61 ms, of 50,
from 28 to 1,077 ms.

SEO's three findings: the preview's `noindex`, which goes at launch (§8);
the Portuguese page's canonical address, the domain's root, which
Lighthouse reads as a page pointing to the home page, and which is the
page's own address at launch; and `robots.txt` read through the page's
policy, decision 47.

Total Blocking Time follows the machine's load more than the page. This
branch's build served on the same machine, five runs per language: medians
54, 65 and 57 ms, from 18 to 317, for the same page; between two runs its
main thread's time went from 1.1 s to 2.4 s, with the machine's load
average between 2.3 and 4 on its two cores. The long tasks are the
document's style, layout and paint, on 165 elements; the page's script
takes from 72 to 139 ms of the load under the fourfold slowdown. It is
measured again at launch, on a machine at rest.

**NFR-04**, beyond CI's axe run, keyboard walk and contrast test. By a
session, on this branch's build in Chromium, Firefox and WebKit: at 200 %
and 400 % zoom of a window of 1280 × 720 (640 and 320 CSS pixels wide),
in the three languages, and in both themes in Chromium, no horizontal
scroll and no element outside the viewport; with reduced motion asked
for, no animation or transition starts and the recording does not play,
its play control shown; the English page's accessibility tree, read in
Chromium, has one first-level heading, the four sections after the
Opening as named regions, heading levels without a gap, and a name for
every link, button and image. The screen reader's pass is by hand.

## 50. The privacy note says what is counted

*2026-12-04.* The privacy note, in the three languages, says that the
site uses no cookies and stores nothing in the browser; that GoatCounter
counts the visits, and what of them: the page, the section a link opened,
the sections seen, the links and buttons used, the address the reader came
from, the tag of a link the author shared and the screen's width; what
GoatCounter works out from the request and keeps, and for how long; and
that Global Privacy Control or Do Not Track turns the count off. Its two
sentences on GitHub Pages and on Pendulum stand. This replaces the note's
opening of decision 38, "Sem cookies." The author approved the words in
the three languages, choosing the shorter of two drafts, which names the
counted links and buttons as a group, over one that lists them.

**Why.** FR-23 and S-7 ask the note to say what the counter makes true
(FR-17). The page's own storage is none, but Pendulum's frame, once
started, runs with its own site's (S-1), so the note speaks for this
site. The settings keep their English names in the three languages: they
are the names a reader looks for.

## 51. Hardening's work is published once, just before launch

*2026-12-05.* The work of hardening (M4), and what follows it before
launch, stays on branches that are not pushed, and is published once,
just before the designed page moves to the root (M5). Until then the
preview keeps the build merged on 2026-12-03 (decision 33). A slice made
before then branches from the one before it, since `main` does not move.
The author chose this over publishing hardening at the preview first.

**Why.** The author's decision. What it moves: the hand checks on the
published preview see the page without the counter, the fallback font and
the new privacy note; Safari's check of the font's arrival and the link
previews with the final images wait for the publication; NFR-02's
Lighthouse run on the published page with this work is made at launch;
and the counter counts nothing before then.

## 52. The privacy note keeps its opening in view; the rest is behind a disclosure

*2026-12-05.* The privacy note of decision 50 is seven sentences: eight
lines of small type at 1280 px, twenty at 360 px, the largest block of
the footer. It is now the browser's own disclosure (`details`), closed.
In view stays the note up to its first colon, in each language the
sentence that the site uses no cookies and the words that GoatCounter
counts the visits; the rest opens at a click or from the keyboard and runs
on in the same paragraph, so that the open note is the paragraph it was.
The words and their order are those approved; the page cuts the note at
the colon and adds none. On paper the note is whole, opened or not. The
author chose this, seeing the three built side by side, over the same
disclosure cut after the first sentence and over the note left whole.

**Why.** Cut after the first sentence, the closed note says only what the
site does not do, and that it counts visits is behind a click; cut at the
colon, it says both, and the colon announces what the control opens. A
page of its own was not built: the note has to be whole when the page is
printed, so its text would stay in the page and the new page would be a
second copy, with new words to approve in three languages (a link, a
title, a way back) and three new addresses.

**Evidence.** No script takes part (FR-07). Checked in Chromium 158,
Firefox 159 and WebKit 27.2, in the three languages, with scripts on and
off: closed, the rest is not drawn; a click opens it and Enter closes it;
open, it flows in the summary's paragraph; in print media it is drawn
whole while closed. The run-on and the print of a closed note rest on the
`::details-content` pseudo-element (Chrome 131, Safari 18.4, Firefox 143,
all of 2024 and 2025). A browser older than those opens the rest as a
block under the opening, and prints a closed note's opening alone. The
counter counts links and buttons (decision 48); the disclosure is neither
and is not counted, so the note's own account of what is counted stands.

## 53. Contact's footer takes 38 rem

*2026-12-05.* Contact's footer takes at most 38 rem (684 px), in the
middle of the text's column of 46.9 rem, and the lines of each of its
paragraphs are balanced. The author chose it, seeing 46.9, 40, 38, 34.7
and 30 rem side by side, each with the privacy note closed, open and
whole.

**Why.** 38 rem is the narrowest of the five at which, in the three
languages, each paragraph of the footer takes its fewest lines with the
note closed: the languages and the place one, the colophon two, the note
one, the licence one. The closed note in Portuguese, the longest of the
three, is 37.1 rem wide with its triangle. The width of the two buttons,
34.7 rem, was the option at hand; there the colophon takes three lines in
Portuguese and Spanish and the closed note two. With the note closed
nothing reaches the edge at 38 rem or above, so 38, 40 and 46.9 rem look
alike; they differ in the open note, which at 38 rem runs to nine or ten
lines of about a hundred characters, against eight of about a hundred and
fifteen in the whole column.

**Evidence.** Measured in Chromium at 1024 and 1280 px, the footer's four
paragraphs take 1, 2, 1 and 1 lines in the three languages, the widest
670 px; the open note 9 lines in Portuguese and English and 10 in
Spanish. At 360 px the measure changes nothing. Seen at 360, 1024 and
1280 px in the three languages and both themes, closed and open. This and
decision 52 add no pair of colours: the triangle is the accent on the
ground, the note's opening the muted text there, and under the pointer
the ink (`visual.md` §2).

## 54. The preview image is the page's first screen, in the light theme

*2026-12-05.* The final preview images (FR-19), one per language at
1200 × 630, are laid out as the page's first screen on a wide viewport:
on the light theme's ground, the name at the top, the Opening's sentence
in the middle, and under the dashed rule of the sections the role and the
stack line. The sentence is at 59 px in the three languages. The author
chose it, seeing five candidates in the three languages at full size and
reduced to 520 and 300 px wide: this one; the sentence first, signed by
the name and the role; the same centred; this one in the dark theme; and
this one on the accent with the filled button's white. It refines the
drawing shown at the first slice, and closes what decision 21 left to be
seen.

**Why.** It is the page as a reader finds it, and it adds nothing to the
tokens (decision 21). On the accent the image stands out more in a feed,
but the accent marks what can be activated and the name of each section,
and nothing else (`visual.md` §2). Centred, it loses the left edge that
the wide page has.

**Evidence.** One size for the three languages: the English sentence, the
longest, fits at 59 px with 34 px between it and its neighbours, the
Spanish at 61 and the Portuguese at 69. At 59 px each takes four lines,
and in each the last line starts after the colon. The files are 62, 65
and 61 kB (pt, en, es); no page loads them, so NFR-01 does not count
them. They replace the sober page's plain images under the same
addresses: while the sober page holds the root it names them too, and its
name, sentence and role are the same strings. Not checked yet: the
preview as a pasted link shows it (FR-19), which waits for the
publication (decision 51).

## 55. The designed page takes the root; the preview's addresses answer as unknown ones

*2026-12-05.* At launch the designed page is built at `/`, `/en/` and
`/es/`, without `noindex`. Its canonical and alternate addresses, its
preview images and the sitemap stay as they were, since they always
named the roots (§6.2). Nothing is built under `/preview/`: its three
addresses answer 404 with the page of an unknown address (FR-21), which
has a line and a link to each language's root. The sober page is retired
whole (FR-24): its template, its copy, its stylesheet and its tests leave
the repository, and its history keeps them. The author chose the page of
an unknown address over a page at each old address that sends the reader
on to its root.

**Why.** GitHub Pages sends no redirect of ours. A page that sends the
reader on needs a refresh tag and, for a browser that refuses it, a line
and a link: new words in three languages, and three files kept for
addresses that were never in search (FR-20) and went round by hand
during hardening. The page of an unknown address already has a line and
a link to each root, in each language.

**Evidence.** The unit tests over the build: each root carries the
designed page, with no `robots` tag and its own canonical address;
nothing is built under `preview/`, and the sitemap does not name it; no
placeholder CV is left (§9). A browser test asks for the three old
addresses, gets 404 with that page, and follows its link to the Spanish
root. FR-16's link check, run by hand on 2026-12-05 from a container
with network access, asked for every address the built page names in the
three languages. Each answered 200, and the CV files with the sha256 of
the files in this repository. LinkedIn's profile answered 999, the status
it gives automated requests: it could not be checked, and was not counted
as broken.

## 56. The second closing test does not hold the launch up

*2026-12-05.* The second closing test of §9 has been asked for: one
person from outside goes through the page alone on their own phone and
says what they understood. The launch does not wait for the answer,
which is recorded when it comes. A change it leads to is made like any
other. M5 is done when the first closing test passes, the second has
been asked for, and the author says go. The author chose this over
holding the launch until the answer came.

**Why.** The author's decision.

## 57. The first closing test passes, and the words stay as they are

*2026-12-05.* The thirty-second reader of §9 was run on this branch's
build, and it passes: on the first screen, in each language, the reader
found who this is, what he does, whether he is available and for what,
where the CV is and how to write to him, and on the wide screen where he
is. No change of words follows. The author chose to keep the copy as
approved (decision 38) over changing the words the readers found
unclear.

**Why.** The author's decision.

**Evidence.** The first screen of each language, in the light theme,
after the entrance, at 360 × 560 and at 1280 × 720, as a picture and as
text (the words drawn inside the viewport, in their order, with each
link's address), went to three readers, one per language, each a Claude
session that had seen nothing of the project and was given nothing else.
Each answered the six questions quoting the page. At 360 × 560 the line
with the place and the date is cut by the viewport's bottom, as FR-14
allows below 390 × 844, so there the place was only inferred from the
availability line. What the readers named as unclear: the header's CV
link, beside the three language links and drawn like them, read as a
fourth language in English and Spanish; the month under the availability
line, read as either the line's date or the date the author is available
from; the e-mail address, which is a button on the first screen and
written out only in Contact; and words the first screen does not
explain: Balcão, the glass box, SUS and LLM. They also looked for what
the page does not say: seniority and the kind of contract.

## 58. The figures and the month, read for the launch

*2026-12-05.* Read again at their sources on the day of publication, as
decision 38 asks. Balcão has 2,114 RSpec examples: the full suite's run
in CI on its main branch, on 4 December 2026 at commit `3e7125c`, with no
failure. Its scorecard still has 33 of 33 health questions tested against
the real model, the boundary suite of its run of 21 November 2026, and
its record still holds 22 architecture decisions. Pendulum's README
still gives 92 equations checked, a tolerance of 1e-12 against the
reference calculation, and three browser engines. Both projects' figures
are dated 5 December 2026. The availability line keeps December 2026,
the month of publication. This replaces the 2,112 examples and the date
of 3 December in decision 41.

**Why.** A figure shown with a date is read on that date.

## 59. The budgets, as measured at launch; Total Blocking Time at most 200 ms

*2026-12-05.* NFR-02's Total Blocking Time is at most 200 ms, where it
was 50 ms; the other budgets stay. The author chose this over keeping
50 ms and looking for the document's long tasks, and over keeping it and
recording it as not met.

**Why.** At 50 ms the figure passed or failed with the run more than with
the page: the same files gave medians from 44 to 110 ms within an hour,
and seven runs of thirty were at or under 50 ms. What blocks is the
document's own style, layout and paint just after the first paint; the
page's script is a small part of it. 200 ms is where Lighthouse 13.7.0's
mobile scoring gives the metric 0.9 (its control points: 200 ms at 0.9,
600 ms at 0.5). Every median of the day is under it, and so are 28 runs
of 30.

**NFR-02**, Lighthouse 13.7.0, mobile emulation with simulated
throttling, from a container on a machine of two cores at rest, five runs
per language, the languages interleaved. Medians in the order pt, en, es.

On the preview published from `main` at `0ec2772`, before the launch:
Performance 99, 99 and 99, from 98 to 100; Accessibility and Best
Practices 100 in all fifteen runs; SEO 61, 69 and 69, for the preview's
`noindex` and the Portuguese page's canonical address at the domain's
root, both gone at launch. Largest Contentful Paint 973, 974 and 994 ms,
at most 1,139. Cumulative Layout Shift 0.0003, 0.0007 and 0.0189, at most
0.0189. Total Blocking Time 95, 110 and 109 ms, from 31 to 160.

At the root, from `main` at `dfe7235`, after the launch: Performance 100,
100 and 100, from 87 to 100; Accessibility, Best Practices and SEO 100 in
all fifteen runs. Largest Contentful Paint 972, 970 and 967 ms, at most
1,111. Cumulative Layout Shift 0.0003, 0.0007 and 0.0189, at most 0.0189.
Total Blocking Time 44, 73 and 88 ms, from 24 to 500. Two runs a minute
apart, in English and Spanish, were slower in every kind of work on the
main thread, at Performance 87 and 94 and Total Blocking Time 500 and
282 ms; the same pages ran at their usual speed before and after.

In every run Lighthouse waited for its limit of 45 seconds and warned
that the page loaded too slowly: the counter's two requests, sent with
`keepalive`, answer 200 but are never marked finished in the browser's
DevTools protocol. With the counter blocked, the run ended in 9 seconds,
with a Total Blocking Time of 100 ms. `robots.txt` is read as valid
(decision 47).

## 60. The page's label follows the CV's: full-stack developer

*2026-12-10.* The CV's third version says full-stack developer in its
title and opens its summary with a strong backend core; the page now
carries the same label, in the three languages, and serves that version's
two files. The role line names three layers in three terms (Ruby on
Rails, React, AI applications) and leaves PostgreSQL, which stays in the
first fact, the description, Balcão's section and the Path. The role
keeps one label because it is drawn in the header and in the preview
image, where two do not fit; the title, which a browser tab and a search
result show, carries both. The description says full-stack developer,
Balcão's fact names React beside Rails 8.1, and the availability line
names full-stack, backend and AI engineering roles. The preview images
are drawn again from the copy, the role line on one line in each. This
replaces those strings of the launch copy (decision 38); the README and
§1 of the design say full-stack developer.

**Why.** The page and the CV it hands over say the same thing. The
author's decision.

## 61. A word with a hyphen inside is never broken at it

*2026-12-10.* The build keeps each word that has a hyphen inside
(back-end, full-stack, mission-critical, public-health) on one line, on
every page and in the three languages: a line may break before or after
such a word, never at its hyphen. The body's text of every page passes
through one function that wraps those words in a span the stylesheet keeps
whole; the tags with their attributes, the structured data and the styles
are left as they are, and no word changes. The rules that styled every
span inside the name, in the header and above the card, now style only
its direct child, the role, so that the new spans take no margin of their
own.

**Why.** A line that ends at a word's hyphen reads as a hyphenation the
copy does not have. The author chose one rule for the whole page over
fixing only the lines that decision 60 changes, after seeing the page with
and without it.

**Evidence.** Measured in Chromium at eleven widths from 320 to 1440 px,
in the three languages and on the page of an unknown address. The
published page had seven lines that ended at a hyphen: the Portuguese
availability line at back-end, from 320 to 390 px; the English heading at
mission-critical at 480 px, and public-health at 360 and 414 px. The copy
of decision 60 alone would have had nine, adding full-stack in the Spanish
availability line and in the Spanish role at 320 px. With this change
there are none, and no page is wider than its viewport. A unit test checks
the function, and another the built pages (NFR-04).

## Open

Nothing.
