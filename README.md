# rafasouza.dev.br

The landing page of Rafa Souza, backend developer: one scrolling page of
six sections, in Portuguese, English and Spanish, in a light and a dark
theme, static on GitHub Pages. This repository holds its source, its
design and its decisions.

The site answers at <https://rafasouza.dev.br>.

## What it is for

Someone who is hiring gives a page like this thirty seconds; the engineer
who decides the hire gives it three minutes. The first screen answers the
first reader without scrolling: who, what, the CV, a way to write. The
sections below hold the evidence for the second: two projects with live
sites ([Balcão](https://github.com/rafa-el-souza/balcao) and
[Pendulum](https://github.com/rafa-el-souza/pendulum)), how the work is
done, the path so far.

## How it is built

TypeScript with no UI framework and no runtime dependency; Vite; the HTML
of each language made at build time, from templates and one content module
per language, so that the page reads without JavaScript. In Claude Code
sessions, following [`CLAUDE.md`](CLAUDE.md): each slice of work is one
pull request, merged once CI is green. CI runs the types, the lint, the
unit tests and every journey in three browser engines, and scans every
commit for secrets; on `main`, once all of it passes, it publishes the
tested build to GitHub Pages.

Read, in this order:

1. [`docs/design.md`](docs/design.md): the readers, the numbered
   requirements with their acceptance scenarios, the budgets, security and
   privacy, the delivery plan.
2. [`docs/decisions.md`](docs/decisions.md): each decision with its reason,
   and what is still open.
3. [`docs/visual.md`](docs/visual.md): the look in numbers: colours, type,
   layout, components and the values of what moves.

## Status

Design written (2026-11-18) and rewritten as version 2 (2026-11-25), after
the first form, six full-screen levels, was drawn and set aside
(`docs/decisions.md`, 13 to 28). Built and published: the toolchain, CI
and the sober page, a plain page in the three languages that the domain
serves until launch (`docs/design.md`, FR-24). Built: the designed page,
under the preview path, with its behaviours, the 404 page, print and
their tests. Next, in `docs/design.md` §9: its hardening at the preview
address; launch.

## Running the checks

Node, at the version in [`.nvmrc`](.nvmrc), then `npm ci` (no install
script runs: [`.npmrc`](.npmrc)). Each check is a script:

| Script | What it does |
|---|---|
| `npm run typecheck` | the type check, which also holds the three languages to one shape |
| `npm run lint` | ESLint, with no warning allowed |
| `npm run format:check` | Prettier, over everything but the documents |
| `npm test` | the unit tests, among them those that read a build of the site: its tags, its policy, its weight |
| `npm run build` | the site, into `dist/` |
| `npm run e2e` | every journey in Chromium, Firefox and WebKit, against the build served as GitHub Pages serves it; `npm run e2e:browsers` installs the engines |
| `npm run e2e:quick` | the same tests in Chromium alone, for working; the three engines stay for before a commit and in CI (decision 36) |
| `npm run images` | redraws the preview images in `public/og/`, in Chromium |

Once per clone, `git config core.hooksPath .githooks` turns on the
pre-commit hook, which scans the staged changes with gitleaks and lints
staged workflows with actionlint.

## Licence

The code is under the MIT licence ([`LICENSE`](LICENSE)). The texts, the CV
files and the visual identity are not licensed for reuse: all rights
reserved (`docs/decisions.md`, decision 10).

Not the author's, and under their own terms: the typeface, Fira Sans,
under the SIL Open Font License
([`src/styles/fonts/OFL.txt`](src/styles/fonts/OFL.txt)); and the GitHub
and LinkedIn marks, which belong to their owners and are used only as the
links to his profiles there.
