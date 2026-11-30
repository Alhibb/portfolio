# Implementation Plan — Alhibb Portfolio V2.0

**Author:** Ibrahim Rabiu (`@Alhibb`)  
**Target Domain:** `https://alhibb.devclans.org.ng/`  
**Date:** November 30, 2026

---

## 1. Architectural Strategy

### 1.1 Static-First Engineering Stack
To upgrade the single-file V1 `index.html` into a maintainable, 15+ route engineering and research publication without introducing unnecessary runtime complexity or client-side bundle bloat, V2.0 uses:

- **Framework:** **Astro 5** (`output: 'static'`, directory-formatted clean URLs) with strict **TypeScript**.
  - Ships zero client-side UI framework JavaScript by default; interactive enhancements (theme toggle, mobile navigation drawer, `Ctrl/Cmd+K` command palette, contribution explorer filters, citation/code copy buttons, reading progress) use compact, progressive vanilla TypeScript modules (`< 12 KB` gzipped total).
- **Typography (Self-Hosted WOFF2):**
  - Headings: `Geist` (`@fontsource-variable/geist` or `@fontsource/geist-sans`)
  - Body: `Inter` (`@fontsource-variable/inter`)
  - Code, dates, hashes & research metadata: `IBM Plex Mono` (`@fontsource/ibm-plex-mono`)
- **Styling & Design System:**
  - Token-based CSS custom properties (`src/styles/tokens.css` & `src/styles/global.css`) implementing exact light and dark palettes, fluid `clamp()` type scale, 4px/8px spacing rhythm, 6–12px radii, 12/8/4-column responsive grids, print stylesheet (`@media print`), and `prefers-reduced-motion` media queries.
- **Technical Writing & Research Rendering:**
  - Astro Content Collections (`src/content/writing/*.md`) with **Shiki** syntax highlighting, **remark-math** + **rehype-katex** build-time math rendering (HTML + MathML, zero client JS), GFM tables, footnotes, auto-generated Table of Contents, reading time calculation, and `/rss.xml`.
- **Data Layer & Governance (`data/*.json` + `src/schemas/`):**
  - Structured JSON repositories validated at build and test time with **Zod**:
    - `data/profile.json`
    - `data/research.json`
    - `data/contributions.json`
    - `data/github-snapshot.json`
    - `data/projects.json`
    - `data/experience.json`
    - `data/recognition.json`
  - Every factual record supports `sourceUrl`, `verifiedAt`, `status`, `lastUpdated`, and `visibility` (`public` vs `draft`/`hidden`), failing closed if draft/placeholder content leaks to public routes.
- **GitHub Synchronization & Maintenance Scripts (`scripts/`):**
  - `scripts/sync-github.mjs`: Server/CLI synchronization against official `https://api.github.com` & `https://api.github.com/graphql` (when `GITHUB_TOKEN` is available in CI) for user `Alhibb`, restricting featured upstream counts to configured repositories (`exmergo/dex`, `niceberginc/agentipy`, `sunlabuiuc/PyHealth`, `aaif-goose/goose`, `bshelby88/raen-bounties`), excluding self-owned forks, handling pagination/deduplication, caching responses, and preserving the last valid `data/github-snapshot.json` on network/rate-limit failure.
  - `.github/workflows/sync-github-snapshot.yml`: Scheduled every 24 hours (`0 5 * * *`) + `workflow_dispatch`, running `sync-github.mjs` and `validate-content.mjs` before committing updated snapshots.
  - `scripts/validate-content.mjs`: Schema validation, contrast ratio verification (WCAG 2.2 AA), placeholder/draft leak detection, and asset existence checks.
  - `scripts/check-links.mjs`: Crawls all generated HTML files in `dist/` to verify internal routes, fragment anchors (`#id`), images, downloadable PDFs, canonical tags, and JSON-LD validity.
  - `scripts/freshness-report.mjs`: Generates a maintainer freshness audit (`docs/CONTENT_FRESHNESS.md` / CLI output) flagging stale `verifiedAt` timestamps.

---

## 2. Information Architecture & Route Map

| Route | Purpose & Key Modules |
| --- | --- |
| `/` | Homepage: Hero, Evidence of Impact (dated Nov 30, 2026), Featured Research (`AgentConform`, `EvidenceShift`), Selected Open-Source (`Goose`, `Dex`, `AgentiPY`, `PyHealth`, `RAEN`), Selected Engineering Projects, Recognition, Currently Working On, Collaboration CTA. Preserves legacy `#about`, `#skills`, `#projects`, `#experience`, `#contact` anchors for backwards compatibility. |
| `/research` | Research Landing Page: Editorial headline, 10 primary research interests, active investigations, completed experiments, experimental protocols, reproducibility standards, explicit methodological limitations, and source code links. |
| `/research/agentconform` | Full Research Monograph Page: Abstract, Motivation, Research Question, Three-Layer Drift Model & 8-Step Workflow SVG, Related Work (`Margrave`, `ACtests`, `HarnessSecurity-Bench`, `OWASP`), Methodology (config inspection vs end-to-end dispatch), Phase 1 Results (`AC-001`, `AC-002`, `AC-003`) & Phase 2 (`AC-004`, `AC-005`), Limitations, SHA-256 Reproducibility & Commands, References, BibTeX Copy. |
| `/research/evidenceshift` | Full Research Monograph Page: Abstract, Motivation, Research Question, Experimental Design (Initial Pilot vs Counterfactual Challenge v2), Accessible SVG Charts & Tables (`100%` ceiling vs `79.2% / 83.3% / 75.0%` pair accuracy + token overhead), Construct-Validity & Abstention Analysis, Explicit Limitations, Offline Reproducibility, BibTeX Copy. |
| `/open-source` | Evidence-Driven Contribution Explorer: Upstream summary table, interactive search + project/type/status filtering + date sorting, expandable reliability case studies (`Goose` `#13741`, `#13863`, `#13296`, `#13547`, `#13777`; `Stay-Safe` `#109` 3 accepted challenges; `Dex` `#1175`, `#1144`, `#1242`; `AgentiPY` `#69`, `#114`, `#137`, `#138`; `PyHealth` `#1517`, `#1530`; `RAEN` `#28`). |
| `/projects` | Categorized Engineering Projects Index across 7 domains + secondary initiatives (`AI Reliability Academy` marked *In Development*). |
| `/projects/[slug]` | 6 Deep-Dive Case Studies (`cloudcompass-ai`, `hakkina`, `tradeguard`, `ai-tutoring-rag`, `cognicode-mcts`, `hausa-topic-classifier`) implementing all 14 case-study sections and authentic screenshots/architecture SVGs. |
| `/experience` | Chronological Professional Timeline (`DevClans Solution Ltd`, `Independent Research`, `AgentiPY`, `BT-HUB Innovation & Technology Center` [previous], `Independent Software Engineering`) + structured 6-domain Technical Capabilities matrix linked to real work. |
| `/recognition` | Evidence-Based Achievements, Security Findings & Certifications (`Tempo × Contra 1st Place`, `Stay-Safe #109`, `Lendvest HackenProof`, `Upstream OSS`, `MIEE & Technical Credentials`) with verification statuses and evidence URLs. |
| `/writing` | Technical Writing & Research Notes Index: Published source-verified reproducibility notes + explicitly labeled *Proposed & Forthcoming Research Topics* queue + `/rss.xml` link. |
| `/writing/[slug]` | Long-form reading layout (`680–800px`), TOC, reading progress, reading time, Shiki code blocks with copy button, KaTeX math, footnotes, citations, and provenance notice. |
| `/about` | Extended first-person engineering & research biography, research philosophy, Nigerian engineering context, DevClans leadership, and academic background. |
| `/resume` | ATS-friendly semantic HTML résumé with dedicated print CSS + verified downloadable `Ibrahim_Rabiu_CV_2026.pdf` (plus legacy redirect from `Ibrahim_Rabiu_CV_v4.pdf`). |
| `/contact` | Concise collaboration invitation across 7 categories, direct `mailto:alhibb01@gmail.com` links, optional client-side mailto draft helper (honestly labeled), and verified social channels. |
| `/colophon` | Design tokens, typography, accessibility conformance, sustainability/performance budget, verification workflow, and open-source stack credits. |

---

## 3. Design System & Contrast Validation Plan

### 3.1 Color Tokens
- **Dark Theme (`[data-theme="dark"]`, default when system prefers dark):**
  - `--bg-primary: #0B1018` | `--bg-secondary: #111827` | `--bg-elevated: #151E2B`
  - `--text-primary: #F1F5F9` (Contrast vs `#0B1018`: **16.7:1** AAA; vs `#151E2B`: **14.2:1** AAA)
  - `--text-secondary: #94A3B8` (Contrast vs `#0B1018`: **7.0:1** AAA; vs `#151E2B`: **5.9:1** AA)
  - `--text-muted: #8793A5` (Contrast vs `#0B1018`: **5.8:1** AA; vs `#151E2B`: **4.9:1** AA — passes WCAG 2.2 AA `4.5:1` everywhere!)
  - `--border-default: #263244`
  - `--accent-primary: #8BAAF5` (Contrast vs `#0B1018`: **8.3:1** AAA; vs `#151E2B`: **7.0:1** AAA; button text on `#8BAAF5` uses `#0B1018`)
  - `--accent-research: #69D6AB` (Contrast vs `#0B1018`: **10.6:1** AAA; vs `#151E2B`: **9.0:1** AAA)
- **Light Theme (`[data-theme="light"]`):**
  - `--bg-primary: #FAFAF8` | `--bg-secondary: #F1F3F5` | `--bg-elevated: #FFFFFF`
  - `--text-primary: #111827` (Contrast vs `#FAFAF8`: **17.1:1** AAA)
  - `--text-secondary: #475569` (Contrast vs `#FAFAF8`: **7.2:1** AAA; vs `#F1F3F5`: **6.7:1** AA)
  - `--text-muted: #526075` (Tuned for light mode so muted labels achieve **5.9:1** AA against `#FAFAF8` and **5.5:1** AA against `#F1F3F5`)
  - `--border-default: #DDE2E8`
  - `--accent-primary: #2447B2` (Contrast vs `#FAFAF8`: **8.2:1** AAA; button text uses `#FFFFFF`)
  - `--accent-research: #176B50` (Contrast vs `#FAFAF8`: **6.3:1** AA)

---

## 4. Execution Phases
1. **Scaffold & Dependencies:** Initialize `package.json`, Astro 5, TypeScript, Zod, KaTeX, Fontsource WOFF2 packages, Vitest, Playwright, and `@axe-core/playwright`. Preserve `Ibrahim_Rabiu_CV_2026.pdf` and `Ibrahim_Rabiu_Resumee.pdf` in `public/`.
2. **Design System & Core Layouts:** Implement CSS token system, theme switcher (zero-FOUC inline script + persistent `localStorage`), responsive header + accessible mobile drawer + `Ctrl/Cmd+K` command palette, breadcrumbs, skip-link, footer, and dynamic SVG Open Graph social cards (`/og/[slug].svg`).
3. **Validated Data Layer & Maintenance Tooling:** Populate `data/*.json` from verified audit records; implement Zod schemas, `sync-github.mjs`, `.github/workflows/sync-github-snapshot.yml`, `validate-content.mjs`, `check-links.mjs`, and `freshness-report.mjs`.
4. **Core Routes Implementation:** Build `/`, `/research`, `/research/agentconform`, `/research/evidenceshift`, `/open-source`, `/projects`, `/projects/[slug]`, `/experience`, `/recognition`, `/writing`, `/writing/[slug]`, `/about`, `/resume`, `/contact`, `/colophon`, `/404`, `/rss.xml`, `/robots.txt`, and `.htaccess`.
5. **Testing, Visual Comparison & Root Sync:** Run `vitest` unit/schema/contrast tests, `validate:content`, `astro build`, `check:links`, and `playwright` E2E + responsive (`320px`–`1920px`) + `axe-core` WCAG 2.2 AA tests (light & dark themes) + before/after screenshot verification. Sync built static output cleanly for Apache/WAMP readiness.
