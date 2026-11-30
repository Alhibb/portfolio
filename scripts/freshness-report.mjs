#!/usr/bin/env node
/**
 * Maintainer Content Freshness Report
 * Audits verifiedAt and lastUpdated timestamps across all JSON collections
 * and writes docs/CONTENT_FRESHNESS.md.
 */
import fs from 'node:fs/promises';
import path from 'node:path';

const STALE_DAYS_THRESHOLD = 90;
const now = new Date();

async function loadJson(rel) {
  return JSON.parse(await fs.readFile(path.resolve(rel), 'utf8'));
}

function daysBetween(dateStr) {
  const d = new Date(`${dateStr}T00:00:00Z`);
  return Math.max(0, Math.floor((now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24)));
}

const snapshot = await loadJson('data/github-snapshot.json');
const research = await loadJson('data/research.json');
const projects = await loadJson('data/projects.json');
const experience = await loadJson('data/experience.json');
const recognition = await loadJson('data/recognition.json');
const contributions = await loadJson('data/contributions.json');

const rows = [];
for (const r of research.projects) {
  rows.push({ group: 'Research', title: r.shortTitle, status: r.status, verifiedAt: r.verifiedAt, lastUpdated: r.lastUpdated });
}
for (const p of projects) {
  rows.push({ group: 'Project', title: p.title, status: p.status, verifiedAt: p.verifiedAt, lastUpdated: p.lastUpdated });
}
for (const e of experience) {
  rows.push({ group: 'Experience', title: `${e.role} @ ${e.organization}`, status: e.status, verifiedAt: e.verifiedAt, lastUpdated: e.lastUpdated });
}
for (const rec of recognition) {
  rows.push({ group: 'Recognition', title: rec.name, status: rec.status, verifiedAt: rec.verifiedAt, lastUpdated: rec.lastUpdated });
}

const stale = rows.filter((r) => daysBetween(r.verifiedAt) > STALE_DAYS_THRESHOLD);

const md = [
  '# Content Freshness Report',
  '',
  `- **Generated:** ${now.toISOString().slice(0, 10)}`,
  `- **GitHub Snapshot Last Synced:** \`${snapshot.lastSyncedAt}\` (${snapshot.metrics.mergedUpstreamPrs} merged upstream PRs)`,
  `- **Tracked Records Audited:** ${rows.length} (+ ${contributions.length} contribution entries)`,
  `- **Stale Verification Records (> ${STALE_DAYS_THRESHOLD} days):** ${stale.length}`,
  '',
  '| Group | Item | Status | Verified At | Last Updated | Freshness |',
  '| --- | --- | --- | --- | --- | --- |',
  ...rows.map((r) => {
    const age = daysBetween(r.verifiedAt);
    const badge = age <= STALE_DAYS_THRESHOLD ? 'Fresh' : `Review (${age}d)`;
    return `| ${r.group} | ${r.title} | \`${r.status}\` | ${r.verifiedAt} | ${r.lastUpdated} | ${badge} |`;
  }),
  '',
].join('\n');

await fs.writeFile(path.resolve('docs/CONTENT_FRESHNESS.md'), md, 'utf8');
console.log(`[report:freshness] Wrote docs/CONTENT_FRESHNESS.md — ${rows.length} records audited, ${stale.length} stale.`);
