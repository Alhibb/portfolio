# Ibrahim Rabiu (`@Alhibb`) — Engineering & Independent Research Portfolio (V2.0)

Production personal engineering and independent research website for **Ibrahim Rabiu (`Alhibb`)**, deployed at **[https://alhibb.devclans.org.ng/](https://alhibb.devclans.org.ng/)**.

## Overview

- **Identity:** Ibrahim Rabiu (`Alhibb`) — AI Systems Engineer & Independent Researcher · Founder, [DevClans Solution Ltd](https://devclans.org.ng/)
- **Stack:** Astro 5 (`output: 'static'`), TypeScript, Zod schemas, self-hosted variable WOFF2 typography (`Geist`, `Inter`, `IBM Plex Mono`), build-time `KaTeX` & `Shiki`, `Vitest`, `Playwright`, and `@axe-core/playwright`.
- **Governance:** All factual records live in schema-validated JSON (`data/*.json`) and Markdown collections (`src/content/writing/*.md`) with explicit `sourceUrl`, `verifiedAt`, `status`, `lastUpdated`, and `visibility` fields.

## Commands

```bash
# Start local development server
npm run dev

# Validate data/contrast, build static output (dist/), and check all internal links & JSON-LD
npm run build

# Preview static production build locally (http://127.0.0.1:4321)
npm run preview

# Run Zod schema, snapshot invariant & WCAG 2.2 AA contrast unit tests
npm test

# Run Playwright E2E, responsive (320px–1920px), print & axe-core WCAG 2.2 AA suite
npm run test:e2e

# Synchronize upstream GitHub metrics for @Alhibb (preserves last valid snapshot if offline)
npm run sync:github

# Generate maintainer content freshness report (docs/CONTENT_FRESHNESS.md)
npm run report:freshness

# Copy built static files from dist/ into the workspace root for direct Apache/WAMP serving
npm run sync:root
```

## Directory Structure

```text
data/               Validated JSON repositories (profile, research, projects, experience, recognition, contributions, github-snapshot)
docs/               Codebase audit (PORTFOLIO_AUDIT.md), implementation plan & freshness report
public/             Static PDFs, optimized AVIF/WebP project captures, robots.txt & .htaccess security headers
scripts/            Validation, link checking, freshness reporting & GitHub API synchronization scripts
src/components/     Accessible header, mobile drawer, command palette (Ctrl/Cmd+K) & footer
src/content/        Markdown technical writing & protocol notes (Shiki + KaTeX)
src/layouts/        BaseLayout with zero-FOUC theme init, Open Graph, Twitter cards & JSON-LD
src/pages/          All static routes, RSS (/rss.xml) & dynamic SVG social cards (/og/[slug].svg)
src/schemas/        Strict Zod schemas enforcing provenance and publication visibility
src/styles/         Token-based Dark & Light theme CSS system (tokens.css, global.css)
tests/              Vitest unit tests & Playwright + axe-core E2E/accessibility suite
```

## Deployment (`alhibb.devclans.org.ng`)

1. Run `npm run build` to validate content, compile static HTML/CSS/WOFF2 into `dist/`, and verify every link and JSON-LD block.
2. Deploy the contents of `dist/` (which includes `.htaccess`, `_headers`, `_redirects`, `sitemap-index.xml`, `robots.txt`, `rss.xml`, and `Ibrahim_Rabiu_CV_2026.pdf`) to the `alhibb.devclans.org.ng` document root—or run `npm run sync:root` when serving directly from a local WAMP workspace directory.
