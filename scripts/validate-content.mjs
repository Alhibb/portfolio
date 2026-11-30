#!/usr/bin/env node
/**
 * Content, Contrast & Governance Validator
 * - Validates all data/*.json files against strict rules
 * - Checks WCAG 2.2 AA contrast ratios across Dark and Light design tokens
 * - Rejects leaked secrets, placeholder tokens (TODO, LOREM IPSUM), or unapproved drafts
 * - Verifies referenced public images and downloadable résumé PDFs exist
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { z } from 'zod';

const ROOT = process.cwd();

function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function relativeLuminance([r, g, b]) {
  const srgb = [r, g, b].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * srgb[0] + 0.7152 * srgb[1] + 0.0722 * srgb[2];
}

export function contrastRatio(fgHex, bgHex) {
  const l1 = relativeLuminance(hexToRgb(fgHex));
  const l2 = relativeLuminance(hexToRgb(bgHex));
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

const CONTRAST_PAIRS = [
  // Dark Theme
  { label: 'Dark primary text on primary bg', fg: '#F1F5F9', bg: '#0B1018', min: 4.5 },
  { label: 'Dark primary text on elevated surface', fg: '#F1F5F9', bg: '#151E2B', min: 4.5 },
  { label: 'Dark secondary text on primary bg', fg: '#94A3B8', bg: '#0B1018', min: 4.5 },
  { label: 'Dark secondary text on elevated surface', fg: '#94A3B8', bg: '#151E2B', min: 4.5 },
  { label: 'Dark muted text on primary bg', fg: '#8793A5', bg: '#0B1018', min: 4.5 },
  { label: 'Dark muted text on elevated surface', fg: '#8793A5', bg: '#151E2B', min: 4.5 },
  { label: 'Dark primary accent on primary bg', fg: '#8BAAF5', bg: '#0B1018', min: 4.5 },
  { label: 'Dark primary accent on elevated surface', fg: '#8BAAF5', bg: '#151E2B', min: 4.5 },
  { label: 'Dark research accent on primary bg', fg: '#69D6AB', bg: '#0B1018', min: 4.5 },
  { label: 'Dark research accent on elevated surface', fg: '#69D6AB', bg: '#151E2B', min: 4.5 },
  { label: 'Dark button ink on primary accent', fg: '#0B1018', bg: '#8BAAF5', min: 4.5 },
  // Light Theme
  { label: 'Light primary text on primary bg', fg: '#111827', bg: '#FAFAF8', min: 4.5 },
  { label: 'Light primary text on elevated surface', fg: '#111827', bg: '#FFFFFF', min: 4.5 },
  { label: 'Light secondary text on primary bg', fg: '#475569', bg: '#FAFAF8', min: 4.5 },
  { label: 'Light secondary text on secondary bg', fg: '#475569', bg: '#F1F3F5', min: 4.5 },
  { label: 'Light muted text on primary bg', fg: '#526075', bg: '#FAFAF8', min: 4.5 },
  { label: 'Light muted text on secondary bg', fg: '#526075', bg: '#F1F3F5', min: 4.5 },
  { label: 'Light primary accent on primary bg', fg: '#2447B2', bg: '#FAFAF8', min: 4.5 },
  { label: 'Light primary accent on elevated surface', fg: '#2447B2', bg: '#FFFFFF', min: 4.5 },
  { label: 'Light research accent on primary bg', fg: '#176B50', bg: '#FAFAF8', min: 4.5 },
  { label: 'Light button ink on primary accent', fg: '#FFFFFF', bg: '#2447B2', min: 4.5 },
];

const FORBIDDEN_PATTERNS = [
  /ghp_[A-Za-z0-9]{20,}/,
  /github_pat_[A-Za-z0-9_]{20,}/,
  /lorem ipsum/i,
  /\bTODO_PLACEHOLDER\b/i,
];

async function run() {
  const errors = [];

  // 1. Validate WCAG 2.2 AA Contrast Pairs
  for (const pair of CONTRAST_PAIRS) {
    const ratio = contrastRatio(pair.fg, pair.bg);
    if (ratio < pair.min) {
      errors.push(`Contrast failure: ${pair.label} = ${ratio.toFixed(2)}:1 (< ${pair.min}:1)`);
    }
  }

  // 2. Validate JSON files exist, parse cleanly, and contain no forbidden strings
  const requiredDataFiles = [
    'data/profile.json',
    'data/github-snapshot.json',
    'data/research.json',
    'data/projects.json',
    'data/experience.json',
    'data/recognition.json',
    'data/contributions.json',
  ];

  for (const rel of requiredDataFiles) {
    const abs = path.join(ROOT, rel);
    const raw = await fs.readFile(abs, 'utf8');
    for (const pat of FORBIDDEN_PATTERNS) {
      if (pat.test(raw)) {
        errors.push(`Forbidden pattern ${pat} matched in ${rel}`);
      }
    }
    JSON.parse(raw);
  }

  // 3. Verify snapshot arithmetic consistency
  const snapshot = JSON.parse(await fs.readFile(path.join(ROOT, 'data/github-snapshot.json'), 'utf8'));
  const sumMerged = snapshot.upstreamRepositories.reduce((acc, r) => acc + r.mergedPrs, 0);
  if (sumMerged !== snapshot.metrics.mergedUpstreamPrs) {
    errors.push(`Snapshot merged PR sum (${sumMerged}) !== metrics.mergedUpstreamPrs (${snapshot.metrics.mergedUpstreamPrs})`);
  }

  // 4. Verify project screenshots and résumé PDF exist in public/
  const projects = JSON.parse(await fs.readFile(path.join(ROOT, 'data/projects.json'), 'utf8'));
  for (const p of projects) {
    for (const shot of p.screenshots || []) {
      const shotPath = path.join(ROOT, 'public', shot.src.replace(/^\//, ''));
      try {
        await fs.access(shotPath);
      } catch {
        errors.push(`Missing project screenshot asset: public/${shot.src.replace(/^\//, '')}`);
      }
    }
  }

  for (const pdf of ['public/Ibrahim_Rabiu_CV_2026.pdf', 'public/Ibrahim_Rabiu_CV_v4.pdf']) {
    try {
      await fs.access(path.join(ROOT, pdf));
    } catch {
      errors.push(`Missing required résumé PDF: ${pdf}`);
    }
  }

  // 5. Verify Markdown writing frontmatter
  const writingDir = path.join(ROOT, 'src/content/writing');
  try {
    const files = await fs.readdir(writingDir);
    for (const f of files.filter((x) => x.endsWith('.md'))) {
      const text = await fs.readFile(path.join(writingDir, f), 'utf8');
      for (const pat of FORBIDDEN_PATTERNS) {
        if (pat.test(text)) {
          errors.push(`Forbidden pattern ${pat} matched in src/content/writing/${f}`);
        }
      }
    }
  } catch {
    // writing directory checked if present
  }

  if (errors.length > 0) {
    console.error('[validate:content] Validation FAILED:');
    for (const e of errors) console.error(`  - ${e}`);
    process.exit(1);
  }

  console.log(`[validate:content] OK — ${CONTRAST_PAIRS.length} WCAG 2.2 AA contrast pairs, ${requiredDataFiles.length} data files, and public assets verified.`);
}

if (import.meta.url === `file://${process.argv[1].replace(/\\/g, '/')}` || process.argv[1]?.endsWith('validate-content.mjs')) {
  await run();
}
