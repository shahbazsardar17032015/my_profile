# Shahbaz Sardar — Portfolio & Case Studies

A Vite + React implementation of the portfolio design in `../Design`. The site is a single interactive page with a project universe map and nine fully authored enterprise case studies (challenge, role, journey, solution, rules/UAT, outcomes, roadmap).

## Stack

- React 19
- Vite 8
- React Router with hash routing, so case-study deep links work on static hosting
- Playwright end-to-end tests

## Getting started

```bash
npm install
npm run dev
```

Open the local address printed by Vite.

## Configuration

Public site settings live in `.env`. Use `.env.local` for machine-specific overrides; it is ignored by Git. Never put secrets in `VITE_*` variables because they are bundled into the browser build.

| Variable | Purpose |
| --- | --- |
| `VITE_SITE_NAME` | Site and footer name |
| `VITE_SITE_SHORT_NAME` | Brand wordmark used in the navigation |
| `VITE_SITE_TITLE` | Document title |
| `VITE_SITE_DESCRIPTION` | Meta description |
| `VITE_DISCLAIMER` | Footer disclaimer |
| `VITE_CONTACT_EMAIL` | Recipient for the email call to action |
| `VITE_EMAIL_SUBJECT` | Prefilled email subject |
| `VITE_EMAIL_BODY` | Prefilled email body |
| `VITE_LINKEDIN_URL` | LinkedIn call to action; hidden when empty |
| `VITE_RESUME_URL` | Optional override for the resume link; empty uses the bundled PDF in `Personal_Doc` |
| `VITE_RESUME_FILENAME` | Filename used when the resume is downloaded |
| `VITE_PORTRAIT_URL` | Optional override for the hero portrait; empty uses the bundled image in `Personal_Doc` |
| `VITE_PORTRAIT_ALT` | Alt text for the hero portrait |
| `DEV_HOST`, `DEV_PORT` | Development server binding |
| `PREVIEW_HOST`, `PREVIEW_PORT` | Preview server binding and Playwright base URL |

`.env.example` documents the same keys.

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

Playwright builds the production bundle and serves the preview bundle before running the suite.

Coverage includes:

- Home page sections, fonts and layout at seven breakpoints
- Dark/light theme and evidence-tag toggles with persistence
- Project-map filters, hover previews and click-through
- Case-study rail, section tabs, hash deep links and keyboard shortcuts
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
  lib/            site config, routing and scroll helpers
  pages/Home.jsx  page composition and scroll/route orchestration
  styles/         original design CSS + small app additions
e2e/              Playwright specs
screenshots/      visual QA captures (desktop + mobile)
```

## Notes

- Case-study content is kept as HTML fragments in `src/content/cases/` so the authored material can be updated without rewriting React components. `CaseStage` renders the fragment and re-applies the interactive behaviour (tabs, before/after, search, counters).
- The theme and evidence preferences are stored in browser local storage using the `sp-theme` and `sp-ev` keys.
- Case studies use hash-based routes, and the selected project and section are reflected in the address bar.
- The Resume button downloads the PDF in `Personal_Doc` using Vite asset handling; `VITE_RESUME_FILENAME` controls the saved filename and `VITE_RESUME_URL` can override it.
- The hero portrait is bundled from `Personal_Doc` and can be replaced by changing the imported image or setting `VITE_PORTRAIT_URL`.
