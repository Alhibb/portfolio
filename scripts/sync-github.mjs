#!/usr/bin/env node
/**
 * Server-side / CI GitHub Synchronization Utility
 * Queries official GitHub REST & GraphQL APIs for @Alhibb, restricts upstream merged PR
 * statistics to explicitly configured external repositories, excludes self-owned forks,
 * deduplicates paginated results, caches responses, and preserves the last valid snapshot
 * if synchronization fails or hits rate limits.
 *
 * Never embeds or logs tokens. Reads optional GITHUB_TOKEN from process.env on server/CI only.
 */
import fs from 'node:fs/promises';
import path from 'node:path';

const ACCOUNT = 'Alhibb';
const SNAPSHOT_PATH = path.resolve('data/github-snapshot.json');
const CACHE_PATH = path.resolve('.cache/github-sync-cache.json');

const CONFIGURED_UPSTREAM = [
  { project: 'Dex', repo: 'exmergo/dex' },
  { project: 'AgentiPY', repo: 'niceberginc/agentipy' },
  { project: 'PyHealth', repo: 'sunlabuiuc/PyHealth' },
  { project: 'Goose', repo: 'aaif-goose/goose' },
  { project: 'RAEN', repo: 'bshelby88/raen-bounties' },
];

function getHeaders() {
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'Alhibb-Portfolio-Sync/2.0',
    'X-GitHub-Api-Version': '2022-11-28',
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }
  return headers;
}

async function fetchPaginatedSearch(query) {
  const seen = new Map();
  let page = 1;
  while (page <= 10) {
    const url = `https://api.github.com/search/issues?q=${encodeURIComponent(query)}&per_page=100&page=${page}`;
    const res = await fetch(url, { headers: getHeaders() });
    if (!res.ok) {
      throw new Error(`GitHub Search HTTP ${res.status}`);
    }
    const body = await res.json();
    const items = Array.isArray(body.items) ? body.items : [];
    for (const item of items) {
      if (item && item.html_url) {
        seen.set(item.html_url, item);
      }
    }
    if (items.length < 100) break;
    page += 1;
  }
  return Array.from(seen.values());
}

async function fetchRollingYearCalendarContributions(existingCount) {
  if (!process.env.GITHUB_TOKEN) {
    return existingCount;
  }
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      ...getHeaders(),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      query: `query($login: String!) {
        user(login: $login) {
          contributionsCollection {
            contributionCalendar {
              totalContributions
            }
          }
        }
      }`,
      variables: { login: ACCOUNT },
    }),
  });
  if (!res.ok) return existingCount;
  const payload = await res.json();
  const total = payload?.data?.user?.contributionsCollection?.contributionCalendar?.totalContributions;
  return typeof total === 'number' && total >= 0 ? total : existingCount;
}

async function main() {
  const rawExisting = await fs.readFile(SNAPSHOT_PATH, 'utf8');
  const existing = JSON.parse(rawExisting);

  if (process.argv.includes('--dry-run')) {
    console.log(`[sync:github] Dry run — verified existing snapshot dated ${existing.snapshotDate} (${existing.metrics.mergedUpstreamPrs} merged upstream PRs).`);
    return;
  }

  try {
    const mergedItems = await fetchPaginatedSearch(`author:${ACCOUNT} is:pr is:merged`);
    const openItems = await fetchPaginatedSearch(`author:${ACCOUNT} is:pr is:open`);
    const gooseBugs = await fetchPaginatedSearch(`author:${ACCOUNT} repo:aaif-goose/goose is:issue`);

    const configuredSet = new Set(CONFIGURED_UPSTREAM.map((u) => u.repo.toLowerCase()));

    // Strictly exclude self-owned repos / forks and count only configured upstream repositories
    const upstreamMergedByRepo = new Map();
    const upstreamOpenByRepo = new Map();

    for (const pr of mergedItems) {
      const repoName = String(pr.repository_url || '').replace('https://api.github.com/repos/', '');
      if (repoName.toLowerCase().startsWith(`${ACCOUNT.toLowerCase()}/`)) continue;
      if (configuredSet.has(repoName.toLowerCase())) {
        const key = repoName.toLowerCase();
        upstreamMergedByRepo.set(key, (upstreamMergedByRepo.get(key) || 0) + 1);
      }
    }

    for (const pr of openItems) {
      const repoName = String(pr.repository_url || '').replace('https://api.github.com/repos/', '');
      if (repoName.toLowerCase().startsWith(`${ACCOUNT.toLowerCase()}/`)) continue;
      if (configuredSet.has(repoName.toLowerCase())) {
        const key = repoName.toLowerCase();
        upstreamOpenByRepo.set(key, (upstreamOpenByRepo.get(key) || 0) + 1);
      }
    }

    const updatedRepos = existing.upstreamRepositories.map((entry) => {
      const key = entry.repo.toLowerCase();
      return {
        ...entry,
        mergedPrs: upstreamMergedByRepo.get(key) ?? entry.mergedPrs,
        openPrs: upstreamOpenByRepo.get(key) ?? entry.openPrs,
        reportedIssues: key === 'aaif-goose/goose' ? gooseBugs.length : entry.reportedIssues,
      };
    });

    const totalMerged = updatedRepos.reduce((acc, r) => acc + r.mergedPrs, 0);
    const totalFeaturedOpen = updatedRepos.reduce((acc, r) => acc + r.openPrs, 0);
    const rollingYear = await fetchRollingYearCalendarContributions(existing.metrics.rollingYearContributions);
    const nowIso = new Date().toISOString();

    const updatedSnapshot = {
      ...existing,
      snapshotDate: nowIso.slice(0, 10),
      lastSyncedAt: nowIso,
      metrics: {
        mergedUpstreamPrs: totalMerged,
        rollingYearContributions: rollingYear,
        featuredUpstreamProjects: CONFIGURED_UPSTREAM.length,
        reportedGooseBugs: gooseBugs.length,
        openPullRequests: totalFeaturedOpen,
      },
      upstreamRepositories: updatedRepos,
    };

    await fs.mkdir(path.dirname(CACHE_PATH), { recursive: true });
    await fs.writeFile(CACHE_PATH, JSON.stringify({ syncedAt: nowIso, totalMerged }, null, 2), 'utf8');
    await fs.writeFile(SNAPSHOT_PATH, JSON.stringify(updatedSnapshot, null, 2) + '\n', 'utf8');
    console.log(`[sync:github] Synchronized snapshot at ${nowIso}: ${totalMerged} merged upstream PRs.`);
  } catch (err) {
    console.warn(`[sync:github] Synchronization unavailable (${err.message}). Preserving last validated snapshot (${existing.lastSyncedAt}).`);
    process.exitCode = 0;
  }
}

await main();
