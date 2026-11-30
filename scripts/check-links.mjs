#!/usr/bin/env node
/**
 * Static Build Link, Asset & Structured-Data Checker
 * Crawls every HTML file in dist/ to ensure:
 * - Every internal href and src resolves to an existing file in dist/
 * - Every internal #anchor resolves to an existing id="" in the target HTML
 * - Every external target="_blank" link carries rel="noopener"
 * - Every HTML page has a <title>, <meta name="description">, and <link rel="canonical">
 * - Every <script type="application/ld+json"> parses as valid JSON
 */
import fs from 'node:fs/promises';
import path from 'node:path';

const DIST = path.resolve('dist');

async function walkHtml(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const results = [];
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) {
      results.push(...(await walkHtml(full)));
    } else if (e.isFile() && e.name.endsWith('.html')) {
      results.push(full);
    }
  }
  return results;
}

async function resolveDistTarget(urlPath) {
  const clean = decodeURIComponent(urlPath.split('?')[0].split('#')[0]);
  if (!clean || clean === '/') {
    return path.join(DIST, 'index.html');
  }
  const rel = clean.replace(/^\//, '');
  const candidates = [
    path.join(DIST, rel),
    path.join(DIST, rel, 'index.html'),
    path.join(DIST, `${rel}.html`),
  ];
  for (const c of candidates) {
    try {
      const st = await fs.stat(c);
      if (st.isFile()) return c;
    } catch {}
  }
  return null;
}

async function main() {
  let htmlFiles;
  try {
    htmlFiles = await walkHtml(DIST);
  } catch {
    console.error('[check:links] dist/ directory not found. Run astro build first.');
    process.exit(1);
  }

  const idCache = new Map();
  const htmlCache = new Map();

  for (const file of htmlFiles) {
    const content = await fs.readFile(file, 'utf8');
    htmlCache.set(file, content);
    const ids = new Set();
    for (const m of content.matchAll(/\bid=["']([^"']+)["']/g)) {
      ids.add(m[1]);
    }
    idCache.set(file, ids);
  }

  const errors = [];
  let checkedLinks = 0;

  for (const [file, content] of htmlCache.entries()) {
    const relFile = path.relative(DIST, file);

    if (!/<title>[^<]+<\/title>/i.test(content)) {
      errors.push(`${relFile}: Missing non-empty <title>`);
    }
    if (!/<meta\s+[^>]*name=["']description["'][^>]*content=["'][^"']+["']/i.test(content)) {
      errors.push(`${relFile}: Missing <meta name="description">`);
    }
    if (!/<link\s+[^>]*rel=["']canonical["']/i.test(content)) {
      errors.push(`${relFile}: Missing <link rel="canonical">`);
    }

    // Validate JSON-LD blocks
    for (const m of content.matchAll(/<script\s+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
      try {
        JSON.parse(m[1]);
      } catch (e) {
        errors.push(`${relFile}: Invalid JSON-LD (${e.message})`);
      }
    }

    // Check internal href / src attributes
    for (const m of content.matchAll(/\b(href|src)=["']([^"']+)["']/g)) {
      const attr = m[1];
      const val = m[2].trim();
      if (
        val.startsWith('http://') ||
        val.startsWith('https://') ||
        val.startsWith('mailto:') ||
        val.startsWith('tel:') ||
        val.startsWith('data:') ||
        val.startsWith('javascript:')
      ) {
        continue;
      }

      checkedLinks += 1;

      if (val.startsWith('#')) {
        const anchor = val.slice(1);
        if (anchor && !idCache.get(file)?.has(anchor)) {
          errors.push(`${relFile}: Missing in-page anchor #${anchor}`);
        }
        continue;
      }

      const [pathPart, hashPart] = val.split('#');
      const resolvedPath = pathPart.startsWith('/')
        ? pathPart
        : path.posix.resolve(path.posix.dirname('/' + relFile.replace(/\\/g, '/')), pathPart);

      const targetFile = await resolveDistTarget(resolvedPath);
      if (!targetFile) {
        errors.push(`${relFile}: Broken ${attr}="${val}" (resolved: ${resolvedPath})`);
        continue;
      }

      if (hashPart && targetFile.endsWith('.html')) {
        if (!idCache.get(targetFile)?.has(hashPart)) {
          errors.push(`${relFile}: Missing target anchor ${val} in ${path.relative(DIST, targetFile)}`);
        }
      }
    }

    // Check target="_blank" safety
    for (const m of content.matchAll(/<a\s+[^>]*target=["']_blank["'][^>]*>/gi)) {
      if (!/rel=["'][^"']*noopener[^"']*["']/i.test(m[0])) {
        errors.push(`${relFile}: External target="_blank" link missing rel="noopener": ${m[0]}`);
      }
    }
  }

  if (errors.length > 0) {
    console.error(`[check:links] Found ${errors.length} issue(s):`);
    for (const e of errors) console.error(`  - ${e}`);
    process.exit(1);
  }

  console.log(`[check:links] OK — Verified ${htmlFiles.length} HTML pages, JSON-LD metadata, and ${checkedLinks} internal links/assets.`);
}

await main();
