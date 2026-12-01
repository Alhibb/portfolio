# Ibrahim Rabiu (`@Alhibb`): Engineering & Independent Research Portfolio (V2.0)

Production personal engineering and independent research website for **Ibrahim Rabiu (`Alhibb`)**, deployed at **[https://alhibb.devclans.org.ng/](https://alhibb.devclans.org.ng/)**.

## Overview

- **Identity:** Ibrahim Rabiu (`Alhibb`), AI Systems Engineer & Independent Researcher · Founder, [DevClans Solution Ltd](https://devclans.org.ng/)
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

# Copy built static files from dist/ into the workspace root for local static serving
npm run sync:root
```

## Directory Structure

```text
data/               Validated JSON repositories (profile, research, projects, experience, recognition, contributions, github-snapshot)
docs/               Codebase audit (PORTFOLIO_AUDIT.md), implementation plan & freshness report
public/             Static PDFs, optimized AVIF/WebP project captures, robots.txt & fallback headers
scripts/            Validation, link checking, freshness reporting & GitHub API synchronization scripts
src/components/     Accessible header, mobile drawer, command palette (Ctrl/Cmd+K) & footer
src/content/        Markdown technical writing & protocol notes (Shiki + KaTeX)
src/layouts/        BaseLayout with zero-FOUC theme init, Open Graph, Twitter cards & JSON-LD
src/pages/          All static routes, RSS (/rss.xml) & dynamic SVG social cards (/og/[slug].svg)
src/schemas/        Strict Zod schemas enforcing provenance and publication visibility
src/styles/         Token-based Dark & Light theme CSS system (tokens.css, global.css)
tests/              Vitest unit tests & Playwright + axe-core E2E/accessibility suite
vercel.json         Vercel static build settings, 301 CV redirect, security headers & cache rules
```

## Deployment on Vercel (`alhibb.devclans.org.ng`)

1. Import `Alhibb/portfolio` into Vercel (`vercel.com/new`). [vercel.json](./vercel.json) automatically configures Astro, `npm run build`, output directory `dist`, clean URLs, the permanent redirect from `/Ibrahim_Rabiu_CV_v4.pdf` to `/Ibrahim_Rabiu_CV_2026.pdf`, HTTP security headers, and immutable asset caching.
2. In your Vercel project, go to **Settings → Domains** and add `alhibb.devclans.org.ng`.
3. In your `devclans.org.ng` DNS zone (cPanel **Zone Editor** or DNS provider), remove any existing `A` record for `alhibb` and create the `CNAME` record shown in Vercel pointing `alhibb` to Vercel's CNAME target. Updating only the `alhibb` subdomain record leaves the root `devclans.org.ng` website and email MX records untouched.
4. For local WAMP static previews, you can still run `npm run build && npm run sync:root`.
