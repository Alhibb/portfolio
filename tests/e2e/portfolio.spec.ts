import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import path from 'node:path';
import fs from 'node:fs';

const ARTIFACT_SHOTS_DIR =
  'C:\\Users\\hp\\.gemini\\antigravity\\brain\\e9ba7ac3-7505-4672-a60e-e3cee0a188d2\\screenshots';
const LEGACY_HTML =
  'C:\\Users\\hp\\.gemini\\antigravity\\brain\\e9ba7ac3-7505-4672-a60e-e3cee0a188d2\\scratch\\legacy_index.html';

test.describe('Alhibb Portfolio V2.0 — Functional, Responsive, SEO & Accessibility Suite', () => {
  test('renders core routes, structured identity, research monographs, and case studies', async ({ page }) => {
    const routes = [
      { path: '/', heading: 'Building reliable AI systems.' },
      { path: '/research', heading: 'Engineering AI systems that behave as intended.' },
      { path: '/research/agentconform', heading: 'AgentConform: Permission Repair Regression Testing for AI Coding Agents' },
      { path: '/research/evidenceshift', heading: 'EvidenceShift: Language Model Evaluation Under Conflicting Dates, Authority and Incomplete Evidence' },
      { path: '/open-source', heading: 'Open-source contribution explorer' },
      { path: '/projects', heading: 'Engineering projects & case studies' },
      { path: '/projects/cloudcompass-ai', heading: 'CloudCompass AI' },
      { path: '/projects/hakkina', heading: 'Hakkina' },
      { path: '/projects/tradeguard', heading: 'TradeGuard' },
      { path: '/experience', heading: 'Professional experience' },
      { path: '/recognition', heading: 'Recognition, security research & credentials' },
      { path: '/writing', heading: 'Notes on AI reliability, agent safety & reproducibility' },
      { path: '/writing/evidenceshift-protocol-and-ceiling-notes', heading: 'EvidenceShift v2 Protocol Reference' },
      { path: '/about', heading: 'About Ibrahim Rabiu (Alhibb)' },
      { path: '/resume', heading: 'Résumé' },
      { path: '/contact', heading: 'Start a technical or research conversation' },
      { path: '/colophon', heading: 'Colophon' },
    ];

    for (const r of routes) {
      const resp = await page.goto(r.path);
      expect(resp?.status(), `HTTP status for ${r.path}`).toBe(200);
      await expect(page.locator('h1')).toContainText(r.heading);
    }
  });

  test('supports persistent theme switching, mobile navigation drawer, and command palette', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');

    // Theme switching & persistence
    const initialTheme = await page.locator('html').getAttribute('data-theme');
    await page.locator('#theme-toggle').click();
    const nextTheme = initialTheme === 'dark' ? 'light' : 'dark';
    await expect(page.locator('html')).toHaveAttribute('data-theme', nextTheme);

    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', nextTheme);

    // Mobile menu toggle & Escape close
    const menuBtn = page.locator('#mobile-menu-toggle');
    const drawer = page.locator('#mobile-nav-drawer');
    await expect(menuBtn).toBeVisible();
    await expect(drawer).toBeHidden();
    await menuBtn.click();
    await expect(drawer).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(drawer).toBeHidden();

    // Command palette
    await page.locator('#open-command-palette').click();
    const cmdDialog = page.locator('#command-palette');
    await expect(cmdDialog).toBeVisible();
    await page.locator('#cmd-search-input').fill('AgentConform');
    await expect(page.locator('#cmd-results-list .cmd-row:visible')).toHaveCount(1);
    await page.locator('#close-command-palette').click();
    await expect(cmdDialog).toBeHidden();
  });

  test('filters open-source contributions, handles empty states, and expands investigations', async ({ page }) => {
    await page.goto('/open-source');
    await expect(page.locator('.contrib-card:visible')).toHaveCount(22);

    await page.locator('#filter-project').selectOption('Goose');
    await expect(page.locator('.contrib-card:visible')).toHaveCount(5);

    // Expand investigation details
    const firstDetails = page.locator('.contrib-card:visible details').first();
    await firstDetails.locator('summary').click();
    await expect(firstDetails).toHaveAttribute('open', '');

    // Empty state & reset
    await page.locator('#filter-q').fill('zzzz-nonexistent-filter-token');
    await expect(page.locator('.contrib-card:visible')).toHaveCount(0);
    await expect(page.locator('#contributions-empty')).toBeVisible();

    await page.locator('#empty-reset-btn').click();
    await expect(page.locator('.contrib-card:visible')).toHaveCount(22);
  });

  test('renders KaTeX math, Shiki syntax highlighting, RSS, Sitemap, PDF redirect, and blocks drafts', async ({ page, request }) => {
    await page.goto('/writing/evidenceshift-protocol-and-ceiling-notes');
    await expect(page.locator('.katex').first()).toBeVisible();
    await expect(page.locator('pre.astro-code').first()).toBeVisible();
    await expect(page.locator('.code-copy-btn').first()).toBeVisible();

    // Draft governance check: _draft-governance-fixture must return 404
    const draftResp = await request.get('/writing/_draft-governance-fixture');
    expect(draftResp.status()).toBe(404);

    // RSS, Sitemap, Robots, Social Cards & CV PDF
    const rssResp = await request.get('/rss.xml');
    expect(rssResp.status()).toBe(200);
    const rssText = await rssResp.text();
    expect(rssText).toContain('<rss');
    expect(rssText).not.toContain('Unpublished Draft Governance Fixture');

    const sitemapResp = await request.get('/sitemap-index.xml');
    expect(sitemapResp.status()).toBe(200);

    const ogResp = await request.get('/og/agentconform.svg');
    expect(ogResp.status()).toBe(200);

    const cvResp = await request.get('/Ibrahim_Rabiu_CV_2026.pdf');
    expect(cvResp.status()).toBe(200);

    const legacyCvResp = await request.get('/Ibrahim_Rabiu_CV_v4.pdf', { maxRedirects: 0 });
    expect(legacyCvResp.status()).toBe(301);
  });

  test('prevents horizontal overflow across 320px, 375px, 390px, 768px, 1024px, 1440px, and 1920px viewports', async ({ page }) => {
    const widths = [320, 375, 390, 768, 1024, 1440, 1920];
    const checkPaths = ['/', '/research/agentconform', '/research/evidenceshift', '/open-source', '/resume'];

    for (const p of checkPaths) {
      await page.goto(p);
      for (const w of widths) {
        await page.setViewportSize({ width: w, height: 900 });
        const overflow = await page.evaluate(() => {
          return document.documentElement.scrollWidth > window.innerWidth + 1;
        });
        expect(overflow, `Horizontal overflow on ${p} at ${w}px`).toBe(false);
      }
    }
  });

  test('passes print stylesheet layout checks on /resume', async ({ page }) => {
    await page.goto('/resume');
    await page.emulateMedia({ media: 'print' });
    await expect(page.locator('header.site-header')).toBeHidden();
    await expect(page.locator('footer.site-footer')).toBeHidden();
    await expect(page.locator('.resume-sheet')).toBeVisible();
  });

  test('passes WCAG 2.2 AA automated axe-core audits in both Dark and Light modes', async ({ page }) => {
    const auditedRoutes = [
      '/',
      '/research/agentconform',
      '/research/evidenceshift',
      '/open-source',
      '/projects/hakkina',
      '/writing/evidenceshift-protocol-and-ceiling-notes',
      '/resume',
      '/contact',
    ];

    for (const theme of ['dark', 'light'] as const) {
      for (const route of auditedRoutes) {
        await page.goto(route);
        await page.evaluate((t) => {
          document.documentElement.setAttribute('data-theme', t);
          localStorage.setItem('alhibb_theme', t);
        }, theme);
        await page.waitForTimeout(320);

        const results = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
          .analyze();

        expect(
          results.violations,
          `Axe WCAG 2.2 AA violations on ${route} (${theme}): ${JSON.stringify(
            results.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length }))
          )}`
        ).toEqual([]);
      }
    }
  });

  test('captures before (V1) and after (V2.0) visual regression screenshots', async ({ page }) => {
    fs.mkdirSync(ARTIFACT_SHOTS_DIR, { recursive: true });

    if (fs.existsSync(LEGACY_HTML)) {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto('file:///' + LEGACY_HTML.replace(/\\/g, '/'));
      await page.waitForTimeout(400);
      await page.screenshot({ path: path.join(ARTIFACT_SHOTS_DIR, 'before-v1-desktop-1440.png') });

      await page.setViewportSize({ width: 375, height: 812 });
      await page.screenshot({ path: path.join(ARTIFACT_SHOTS_DIR, 'before-v1-mobile-375.png') });
    }

    // V2.0 Desktop Dark & Light
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await page.evaluate(() => {
      document.documentElement.setAttribute('data-theme', 'dark');
      localStorage.setItem('alhibb_theme', 'dark');
    });
    await page.waitForTimeout(220);
    await page.screenshot({ path: path.join(ARTIFACT_SHOTS_DIR, 'after-v2-home-dark-1440.png') });
    await page.evaluate(async () => {
      for (let y = 0; y <= document.body.scrollHeight; y += 520) {
        window.scrollTo({ top: y, behavior: 'instant' });
        await new Promise((r) => setTimeout(r, 90));
      }
      window.scrollTo({ top: 0, behavior: 'instant' });
    });
    await page.waitForTimeout(550);
    await page.screenshot({ path: path.join(ARTIFACT_SHOTS_DIR, 'after-v2-home-full-dark.png'), fullPage: true });

    await page.evaluate(() => {
      document.documentElement.setAttribute('data-theme', 'light');
      localStorage.setItem('alhibb_theme', 'light');
    });
    await page.waitForTimeout(220);
    await page.screenshot({ path: path.join(ARTIFACT_SHOTS_DIR, 'after-v2-home-light-1440.png') });

    // Restore dark in localStorage for remaining captures
    await page.evaluate(() => {
      document.documentElement.setAttribute('data-theme', 'dark');
      localStorage.setItem('alhibb_theme', 'dark');
    });
    await page.waitForTimeout(220);

    await page.setViewportSize({ width: 375, height: 812 });
    await page.screenshot({ path: path.join(ARTIFACT_SHOTS_DIR, 'after-v2-home-mobile-375.png') });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/research');
    await page.waitForTimeout(220);
    await page.screenshot({ path: path.join(ARTIFACT_SHOTS_DIR, 'after-v2-research-1440.png') });

    await page.goto('/projects');
    await page.waitForTimeout(220);
    await page.screenshot({ path: path.join(ARTIFACT_SHOTS_DIR, 'after-v2-projects-1440.png') });

    await page.goto('/research/agentconform');
    await page.screenshot({ path: path.join(ARTIFACT_SHOTS_DIR, 'after-v2-agentconform-1440.png') });

    await page.goto('/research/evidenceshift');
    await page.screenshot({ path: path.join(ARTIFACT_SHOTS_DIR, 'after-v2-evidenceshift-1440.png') });

    await page.goto('/open-source');
    await page.screenshot({ path: path.join(ARTIFACT_SHOTS_DIR, 'after-v2-opensource-1440.png') });

    await page.goto('/projects/tradeguard');
    await page.screenshot({ path: path.join(ARTIFACT_SHOTS_DIR, 'after-v2-tradeguard-1440.png') });

    await page.goto('/resume');
    await page.screenshot({ path: path.join(ARTIFACT_SHOTS_DIR, 'after-v2-resume-1440.png') });
  });
});
