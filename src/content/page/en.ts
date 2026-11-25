import type { PageCopy } from "./type.ts";

/** The designed page in English. */
export const en: PageCopy = {
  site: {
    name: "Rafa Souza",
    role: "Backend developer",
    stack: "Ruby on Rails · PostgreSQL · LLM applications",
    title: "Rafa Souza · backend developer",
    description:
      "Backend developer in Belo Horizonte, Brazil: three years of Rails and PostgreSQL in public-health software, and Balcão, an AI attendant on Rails, live.",
  },
  header: {
    skip: "Skip to content",
    language: "Language",
    cv: "CV",
  },
  opening: {
    sentence:
      "Three years building mission-critical software for Brazil's public health system and, before that, a pharmacist: I have been on both sides of the counter.",
    facts: [
      {
        text: "3 years of Rails and PostgreSQL in production, across dozens of cities",
        lead: "3 years",
      },
      {
        text: "Balcão: an AI attendant on Rails 8.1, live, with its code open",
        lead: "Balcão",
      },
      {
        text: "Native Portuguese, professional English, advanced Spanish",
        lead: "Native Portuguese",
      },
    ],
    place: "Belo Horizonte, Brazil · UTC−3",
    availability:
      "Open to backend roles: remote, or hybrid in Belo Horizonte, São Paulo or Florianópolis.",
    asOf: "November 2026",
    actions: {
      cv: "CV (PDF)",
      email: "Email",
      linkedin: "LinkedIn",
      github: "GitHub",
    },
    summary: "Summary and actions",
  },
  balcao: {
    title: "Balcão",
    sentence:
      "An AI attendant for a neighbourhood pharmacy. Fictional. Working. With the glass box open.",
    look: "It looks up stock and prices, reserves products for pickup and refuses clinical advice. Beside the chat it shows every model call, every tool call, the tokens and the cost.",
    note: "The pharmacy is fictional; the site is a demo, on the web and on Telegram.",
    figures: [
      { value: "1,400", label: "RSpec examples" },
      {
        value: "13/13",
        label: "clinical-boundary cases, against the real model",
      },
      { value: "19", label: "architecture decisions on record" },
      { value: "6 days", label: "to the MVP, half the planned time" },
    ],
    asOf: "as of 16 Nov 2026",
    stack:
      "Rails 8.1 · PostgreSQL 18 · React + TypeScript · Claude (official Ruby SDK) · Kamal 2 · one VM",
    actions: {
      demo: "Talk to the attendant",
      code: "Code",
      design: "Design document",
    },
    alt: "The chat with the attendant and, beside it, the glass box: the model calls, the tool calls, the tokens and the cost.",
  },
  pendulum: {
    title: "Pendulum",
    sentence:
      "A chain pendulum of 1 to 512 masses, drawn as light, to grab and throw in the browser.",
    look: "Before anything was drawn, all 92 equations of the paper behind it were checked one by one, by independent derivations. The physics in the browser is tested against that result.",
    figures: [
      { value: "92", label: "equations of the paper checked" },
      {
        value: "1e-12",
        label: "tolerance of the browser physics against the oracle",
      },
      { value: "3", label: "browser engines on every change" },
    ],
    asOf: "as of 16 Nov 2026",
    stack: "TypeScript · raw WebGL2, no graphics library · a Python oracle",
    actions: {
      open: "Open the piece",
      code: "Code",
      check: "The paper check",
    },
    alt: "A chain of pendulums drawn as light on a dark ground, with copies of it fanning out.",
    play: "Play the piece",
    stop: "Stop the recording",
    close: "Close the piece",
  },
  method: {
    title: "How I work",
    sentence:
      "I define the requirements and make every design decision; AI coding agents (Claude Code) write the code under independent review, tests and CI gates that I require.",
    practices: [
      {
        name: "Written requirements",
        line: "Every requirement has a number and an acceptance scenario, and every test says which requirement it proves.",
      },
      {
        name: "Decisions on record",
        line: "Each decision is written down with its reason; a change of mind is a new record, not an edit.",
      },
      {
        name: "Independent review",
        line: "Nothing critical is merged without a review independent of its writer, and nothing is merged with CI red.",
      },
      {
        name: "Measured, not assumed",
        line: "Performance, cost and the model's behaviour are measured before anything is claimed.",
      },
    ],
  },
  path: {
    title: "Path",
    sentence:
      "Before writing software for public-health pharmacies, I worked in one.",
    entries: [
      {
        period: "2025–",
        heading: "Independent projects",
        line: "Balcão, Pendulum and three tools for AI agents and disposable VMs.",
      },
      {
        period: "2022–2025",
        heading: "Crescer Tecnologia · software developer",
        line: "A management system for public-health facilities across dozens of cities, on Rails and PostgreSQL. I took over the hospital bed allocation module and made it reliable, and built three integrations with laboratory APIs.",
      },
      { period: "2021–2022", heading: "Trybe · web development training" },
      {
        period: "2011–2014",
        heading: "Hospital das Clínicas, UFMG · pharmacist",
        line: "Dispensing medication and running the stockroom at a public outpatient clinic.",
      },
      { period: "2005–2011", heading: "UFMG · degree in Pharmacy" },
    ],
    open: {
      title: "Open source",
      items: [
        "RuboCop: one merged pull request (#15451, Jul 2026). A rule's message now mentions the parentheses its own autocorrect adds.",
        "sandbox-ai, vmlease and vmseed: three tools to sandbox AI agents and create disposable VMs, with green CI.",
      ],
    },
  },
  contact: {
    title: "Contact",
    sentence: "Email is the shortest way.",
    email: { copy: "Copy", copied: "Copied" },
    cv: {
      own: "CV in English (PDF)",
      other: "CV in Portuguese (PDF)",
    },
    languages:
      "Portuguese (native) · English (professional) · Spanish (advanced)",
    colophon:
      "This site is TypeScript with no framework and no runtime dependency, written by AI coding agents (Claude Code) from a written specification, with tests and CI. The code is open.",
    source: "See the code",
    privacy:
      "No cookies. The site is hosted on GitHub Pages, which logs the IP address of each request under GitHub's policy.",
    licence:
      "© 2026 Rafa Souza. Code under the MIT licence; texts, CV and visual identity, all rights reserved.",
  },
  notFound: {
    line: "This page does not exist.",
    link: "Back to the start",
  },
};
