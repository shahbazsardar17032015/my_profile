# Shahbaz Sardar — Portfolio & Case Studies

A Vite + React implementation of the portfolio design in `../Design`. The site is a single interactive page with a project universe map and nine fully authored enterprise case studies (challenge, role, journey, solution, rules/UAT, outcomes, roadmap).

## Stack

- React 19
- Vite 8
- React Router (hash routing, so deep links work on static hosting)
- Playwright end-to-end tests

## Getting started

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## Build and preview

```bash
npm run build
npm run preview
```

## End-to-end tests

```bash
npx playwright install chromium   # first run only
npm run test:e2e
```

The Playwright config builds the production bundle and serves it on `http://127.0.0.1:4173` before running the suite.

Coverage includes:

- Home page sections, fonts and layout at seven breakpoints
- Dark/light theme and evidence-tag toggles with persistence
- Project-map filters, hover previews and click-through
- Case-study rail, section tabs, URL deep links and keyboard shortcuts
- Before/after, rule tabs, table search, flow-key notes and KPI counters
- Mobile project cards, navigation and case tabs
- A full matrix of all 9 case studies × 7 sections

## Structure

```
src/
  components/     UI: nav, hero, impact, universe map, case viewer, stage
  content/
    projects.json project-map data (slugs, accents, categories, relations)
    cases/*.html  the nine authored case-study fragments
  context/        theme + evidence preferences
  lib/            routing and scroll helpers
  pages/Home.jsx  page composition and scroll/route orchestration
  styles/         original design CSS + small app additions
e2e/              Playwright specs
screenshots/      visual QA captures (desktop + mobile)
```

## Notes

- Case-study content is kept as HTML fragments in `src/content/cases/` so the authored material can be updated without rewriting React components. `CaseStage` renders the fragment and re-applies the interactive behaviour (tabs, before/after, search, counters).
- The theme and evidence preferences are stored in `localStorage` (`sp-theme`, `sp-ev`).
- Case-study URLs use the original hash format, e.g. `#/cve-portal/challenge`.
