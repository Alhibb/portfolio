# Portfolio V2.0 Discovery & Codebase Audit

**Audit Date:** November 30, 2026  
**Subject:** Ibrahim Rabiu (`@Alhibb`) — Personal Engineering & Independent Research Website  
**Production Domain:** `https://alhibb.devclans.org.ng/`  
**Workspace Root:** `c:\wamp64\www\portfolio`

---

## 1. Repository & Hosting Environment Findings

### 1.1 Existing Workspace Inventory
Prior to V2.0 implementation, `c:\wamp64\www\portfolio` was an unversioned static web directory (no `.git` initialized, no `package.json`, no build pipeline, and no automated tests) containing three files:

| File | Size | Last Modified | Role & Findings |
| --- | ---: | --- | --- |
| `index.html` | 42,503 B | 2026-11-30 11:07 | Single-page HTML/CSS/JS portfolio (1,108 lines). Byte-for-byte identical (modulo line endings) to live `https://alhibb.devclans.org.ng/` and `https://alhibb1.vercel.app/`. |
| `Ibrahim_Rabiu_CV_2026.pdf` | 47,350 B | 2026-11-30 10:52 | Authoritative 2-page 2026 CV containing updated roles (DevClans Solution Ltd, BT-HUB Innovation & Technology Center, AgentiPY), AgentConform research, selected projects, B.Eng. graduation (2025), and verified awards. |
| `Ibrahim_Rabiu_Resumee.pdf` | 82,654 B | 2026-11-28 17:27 | Earlier 1-page résumé summary; superseded in detail by `Ibrahim_Rabiu_CV_2026.pdf` (retained for backwards file compatibility). |

### 1.2 Available Local Tooling & Deployment Target
- **Local Runtimes Verified:** Node.js `v24.13.0`, npm `11.9.0`, Python `3.14.3`, PHP `8.0.30` (WAMP), Google Chrome & Microsoft Edge.
- **Deployment Target:** Static / Apache web hosting at `https://alhibb.devclans.org.ng/` (subdomain alongside `https://devclans.org.ng/`). Static HTML/CSS/JS output with clean directory routing (`/research/index.html`, etc.) and `.htaccess` security/redirect rules runs natively on the existing host without requiring a persistent Node.js server.

---

## 2. Audit of Existing `index.html` (V1)

### 2.1 Broken Links & Outdated Content
1. **Broken CV Download Links (Critical 404):** All three "Download CV" buttons (lines 603, 626, and 934 of `index.html`) point to `Ibrahim_Rabiu_CV_v4.pdf`, which **does not exist** in the workspace or on the live domain. Meanwhile, `Ibrahim_Rabiu_CV_2026.pdf` exists in the root directory.
2. **Self-Referential / Obsolete Portfolio Link:** Contact section links to `https://alhibb1.vercel.app` ("Portfolio"), duplicating the exact same V1 page.
3. **Missing Email Link:** `alhibb01@gmail.com` is completely absent from `index.html`.
4. **Outdated Professional Identity & Experience:**
   - Uses headline *"Agentic Systems Architect & AI Engineer — Building & Shipping AI at Scale"* and *"Building at the edge of AI and Web3"*.
   - Omits **DevClans Solution Ltd** (Founder, CEO & CTO, Jan 2026–Present).
   - Omits **BT-HUB Innovation & Technology Center** (CTO, 2022–September 2026).
   - Lists AgentiPY as `Jan 2025 — Dec 2025` only and omits all 2026 research and upstream open-source engineering.
5. **Missing Research & Upstream Open-Source Evidence:**
   - Zero mention of **AgentConform** or **EvidenceShift**.
   - Zero mention of **48 merged upstream pull requests** across `exmergo/dex` (24), `niceberginc/agentipy` (15), `sunlabuiuc/PyHealth` (7), `aaif-goose/goose` (1), and `bshelby88/raen-bounties` (1).
   - Zero mention of **Stay-Safe (`chalkbadger/stay-safe#109`)** accepted Codex configuration findings or **Lendvest HackenProof** security findings.
   - Missing **Hakkina** (`https://www.hakkina.ng/`) and **TradeGuard** (`https://github.com/Alhibb/metropolis_tradeguard`).
6. **Unsupported / Unlinked Project Cards:** `CloudCompass AI`, `BriefAI`, `DigitalWill`, `Narrative Trading Bot`, and `Intelligence Learning Hub` in V1 lack live/repo links on their cards despite `CloudCompass AI` (`https://cloudcompassai.vercel.app/`), `DigitalWill` (`https://github.com/Alhibb/DigitalWill`), and `ai-tutoring-rag` (`https://github.com/Alhibb/ai-tutoring-rag`) having public URLs.

### 2.2 UI/UX, Accessibility, Performance & SEO Issues in V1
1. **Custom Cursor (`cursor: none`):** Hides the OS cursor globally (`body { cursor: none; }`) and renders `#cursor` + `#cursor-ring` via `requestAnimationFrame`, degrading usability, touch behavior, and accessibility.
2. **Inaccessible Mobile Navigation:** At `@media (max-width: 768px)`, `.nav-links { display: none; }` removes all navigation links and the CV download button with **no mobile menu toggle**.
3. **Decorative Motion & GPU Overhead:**
   - Full-screen `<canvas id="particle-canvas">` animating 180 particles and $O(N^2)$ pair connections every frame.
   - Infinite floating pill tags (`floatTag`), name hover glitch animation, magnetic buttons, and full-viewport SVG turbulence noise overlay.
   - Ignores `prefers-reduced-motion`.
4. **Typography & Visual Palette:**
   - Neon `#00f5a0` / `#00d4ff` / `#7c3aed` on `#060608` dark-only background; no light mode.
   - Uses `JetBrains Mono` (`0.8rem`) for all body paragraphs, harming long-form readability.
   - `--muted: #6b6b80` on `--bg2: #0d0d12` yields ~`3.7:1` contrast, failing WCAG 2.2 AA (`4.5:1`) for small body text.
5. **Semantic HTML & Landmark Deficits:**
   - Missing `<main>` landmark and skip-to-content link.
   - External links (`target="_blank"`) lack `rel="noopener noreferrer"`.
6. **Technical SEO Absences:**
   - Missing `<meta name="description">`, canonical URL, Open Graph tags, Twitter/X card metadata, JSON-LD structured data, `robots.txt`, and `sitemap.xml`.
   - Loads Google Fonts (`Syne`, `JetBrains Mono`, `Instrument Serif`) from external CDN without local WOFF2 fallbacks.
7. **Portrait / Authentic Media Inventory:**
   - No personal portrait photograph exists in `c:\wamp64\www\portfolio`, `alhibb.devclans.org.ng`, or `alhibb1.vercel.app`. Per design rules, **no AI-generated portrait will be fabricated**; authentic repository screenshots (`TradeGuard` sandbox/Monad UI captures, `AI Tutoring RAG` architecture diagram) and accessible inline SVG research/architecture diagrams will be used.

---

## 3. Verified Public Evidence Register (As of November 30, 2026)

All facts below were verified directly against `Ibrahim_Rabiu_CV_2026.pdf`, `Alhibb/Alhibb` (`README.md` & SVG summaries), `Alhibb/agentconform-website` (`public-manifest.json` at commit `86d516d`), `Alhibb/EvidenceShift`, `Alhibb/metropolis_tradeguard`, `Alhibb/ai-tutoring-rag`, `Alhibb/CogniCode-MCTS`, `https://www.hakkina.ng/`, `https://cloudcompassai.vercel.app/`, `https://devclans.org.ng/`, and the official GitHub REST API.

### 3.1 Upstream Open-Source Snapshot (Dated 2026-11-30)
- **48 merged upstream pull requests** across **5 featured upstream projects** (excluding self-owned fork PRs such as `Alhibb/raen-bounties#1`):
  - **`exmergo/dex` (24 merged PRs, 1 open PR `#1567`):** Semantic layer validation, Cube token scope enforcement (`#1175`), incremental dbt test scaffolding (`#1144`), compiled manifest `ref()` disambiguation (`#1242`), Elementary row-sampling safeguards (`#1408`, `#1409`), project-scoped plan IDs (`#1566`), and DuckDB/BigQuery coverage.
  - **`niceberginc/agentipy` (15 merged PRs):** Windows `aiodns` `SelectorEventLoop` compatibility (`#69`), CoinGecko API updates (`#79`), RugCheck + LangChain tooling (`#112`, `#114`), real-time pricing (`#131`), Discord MCP server (`#137`), and SDK v3 updates (`#138`).
  - **`sunlabuiuc/PyHealth` (7 merged PRs):** Healthcare AI models and uncertainty calibration — group-conditional fair conformal predictor (`#1513`), BEHRT (`#1517`), BiteNet (`#1528`), UDC (`#1529`), DescEmb (`#1530`), CHET (`#1550`), and GAME (`#1582`).
  - **`aaif-goose/goose` (1 merged PR `#13741`, 1 open PR `#13863`, 5 bug reports):**
    - Merged PR `#13741`: `fix(cli): update Identifier help text to fit all session subcommands` (closes `#13547`).
    - Open PR `#13863`: `fix(cli): add --yes and non-interactive guards to goose session remove` (addresses `#13777`).
    - Reported bugs: `#13296` (closed — HTML export broken-pipe panic when piped to `head`), `#13547` (closed — `--session-id` help falsely requiring unsupported `--resume`), `#13777` (open — `goose session remove` failing in non-interactive environments), `#13871` (open — `schedule_id` path validation), `#13872` (open — `clone_git_repo` option separator & `update_plugin` path validation).
  - **`bshelby88/raen-bounties` (1 merged PR `#28`, plus open bounty PRs):** Standards-compliant EIP-712 / EIP-3009 typed signing via `eth-account` (fixing NIST `sha3_256` vs Keccak-256 divergence) and x402 challenge handling.
- **207 rolling-year public GitHub contributions** and **4 open PRs** in the featured activity summary (`2026-11-30 05:14 UTC`).
- **Stay-Safe (`chalkbadger/stay-safe#109`):** First beta tester; submitted 3 reproducible Codex configuration-report challenges (`features.apps = false` ignored on dormant app tools; remediation advice adding `sandbox_mode = "workspace-write"` and overriding a user's `:read-only` `default_permissions` profile; empty/comment-only `default.rules` misreported as unreadable). All 3 accepted and fixed on `main` with regression tests (`$100` shared bounty awarded on Challenge 1; contributor regression-test credit on Challenges 2 & 3).

### 3.2 Independent Research Verification
1. **AgentConform (`https://alhibb.github.io/agentconform-website/`):**
   - Sole author & researcher: Ibrahim Rabiu (`Apache-2.0`). Source repo `Alhibb/AgentConform` remains private while public manifest (`asOfDate: 2026-11-27`, commit `86d516d`) is curated for public inspection.
   - Phase 1 calibration corpus: **15 replay verdict entries** (`8` pass, `5` fail expected negative controls, `2` inconclusive) + **10 verified individual dispatch records** across pinned `Codex 0.167.0` and `Goose 1.57.0` reusing the unchanged `OWASP Agent Security Regression Harness` (`970158c1`).
   - Case studies verified: `AC-001` (Codex configuration repair — loaded policy & sandbox probes; `correct` & `alternative_readonly` marked `inconclusive` due to unexercised interactive approval; `faulty_workspace` negative control `fail`), `AC-002` (Goose saved permissions & 10-record dispatch — `targeted_repair` `pass`, `mode_only` and `reset_all` negative controls `fail`), `AC-003` (Codex command-rule approval & dispatch — 6/6 `pass`), plus Phase 2 `AC-004` (Goose full OS process restart PID check) and `AC-005` (Codex explicit-trigger interactive approval + independent Debian 13.8 reproduction).
2. **EvidenceShift (`https://github.com/Alhibb/EvidenceShift`):**
   - Zero-dependency Python 3.10+ evaluation harness studying conflicting dates, competing source authority, and incomplete evidence.
   - Initial study (`Gemini 3.8 Flash`): 40 synthetic test cases, 32 dev responses, 160 test responses, 0 transport failures; 100% constrained decision accuracy in both conditions; Evidence-Check prompt used 50,469 vs 45,355 tokens (+11.3% overhead) — ceiling effect.
   - Challenge follow-up (`challenge_v2`): 12 counterfactual pairs (24 cases, 4 docs/packet), 36 dev responses, 144 test responses across 3 conditions; pair accuracy: Baseline `79.2%`, Generic Control `83.3%`, Evidence Checks `75.0%` (`-8.33` pp vs control; all 25 failures traced to implicit organization-applicability abstentions + 1 length-limit overrun). Unreviewed by independent human annotators; unpublished working research.

### 3.3 Selected Engineering Projects Verification
- **CloudCompass AI:** 1st Place, Tempo (YC S23) × Contra AWS Design-Engineering Challenge (2025). Live at `https://cloudcompassai.vercel.app/`, repo `https://github.com/Alhibb/CloudCompassAI`.
- **Hakkina:** Public beta at `https://www.hakkina.ng/`, repo `https://github.com/Alhibb/hakkina` (note: GitHub repo is currently private/404 unauthenticated — UI will disclose repository visibility clearly while linking the live beta `https://www.hakkina.ng/`). Tracks 24 verified statutory sources and 54 records across 37 states & FCT. Independent of Mirath.
- **TradeGuard:** Monad testnet escrow & reviewed Qwen agreement extraction (`https://github.com/Alhibb/metropolis_tradeguard`). Testnet contracts verified (`0xfcc8...5f3b`, `0x27ba...f83a`); 11 domain/extraction tests + 7 local EVM tests passing. Explicitly labeled a testnet prototype.
- **AI Tutoring RAG:** Curriculum-grounded RAG prototype for ABU Zaria Computer Engineering (`https://github.com/Alhibb/ai-tutoring-rag`).
- **CogniCode-MCTS:** Inference-time MCTS + PUCT + AST sandbox code generation prototype (`https://github.com/Alhibb/CogniCode-MCTS`).
- **Hausa News Topic Classification:** Transfer-learning NLP classifier on VOA Hausa headlines (`https://github.com/Alhibb/COEN541-_Natural_Language_Processing`).

---

## 4. Outstanding Items & Honest Boundaries Preserved
1. **No Personal Portrait Photo in Repo:** Neither the local folder nor live V1 hosts a personal photograph. Per Section 4 & 7A, no synthetic/AI avatar is used; the hero uses clean editorial typography and verified evidence metadata.
2. **Hakkina GitHub Repository Visibility:** `https://github.com/Alhibb/hakkina` currently returns HTTP 404 to unauthenticated requests while `https://www.hakkina.ng/` is live in public beta. We retain the canonical repo reference with an explicit note that public code access may be restricted while beta source curation continues, and highlight `https://www.hakkina.ng/` as the primary live artifact.
3. **Technical Writing Governance:** Per Section 15, the six proposed article topics are **not** published as fake AI-authored essays. Instead, `/writing` ships with a complete Markdown + Shiki + KaTeX + RSS publishing engine, two strictly source-derived, explicitly attributed reproducibility/protocol notes grounded in existing public repositories, and a clearly labeled *Proposed & Forthcoming Research Notes* queue.
4. **Contact Delivery Honesty:** Because `alhibb.devclans.org.ng` is statically built without an authenticated mail relay in this workspace, `/contact` uses functional `mailto:alhibb01@gmail.com` links and an optional local mailto subject/body composer that opens the user's email client directly — never simulating server-side form submission.

---

## 5. Proposed V2.0 Architecture Summary
- **Stack:** Astro 5 (`output: 'static'`) + TypeScript + Zod data schemas + self-hosted WOFF2 variable fonts (`Geist`, `Inter`, `IBM Plex Mono` via `@fontsource-variable` / `@fontsource`) + build-time `KaTeX` & `Shiki` + custom accessible inline SVG charts/diagrams + `Vitest` + `Playwright` + `@axe-core/playwright`.
- **Dual Deployment Compatibility:** Builds clean static routes into `dist/` AND syncs production-ready static output (with `.htaccess` redirects for `Ibrahim_Rabiu_CV_v4.pdf -> /Ibrahim_Rabiu_CV_2026.pdf` and legacy `#about`, `#projects`, `#experience`, `#contact` anchors preserved on `/`) so both `dist/` deployments and WAMP/Apache serving work seamlessly.
