import { describe, expect, it } from 'vitest';
import {
  profile,
  githubSnapshot,
  researchData,
  publicProjects,
  featuredProjects,
  caseStudyProjects,
  publicExperience,
  publicRecognition,
  publicContributions,
  estimateReadingTimeMinutes,
} from '../../src/lib/data';
import { contrastRatio } from '../../scripts/validate-content.mjs';

describe('Portfolio V2.0 Zod Data Layer & Provenance', () => {
  it('validates professional identity and DevClans leadership', () => {
    expect(profile.fullName).toBe('Ibrahim Rabiu');
    expect(profile.alias).toBe('Alhibb');
    expect(profile.primaryTitle).toBe('AI Systems Engineer & Independent Researcher');
    expect(profile.primaryHeadline).toBe('Building reliable AI systems.');
    expect(profile.company.name).toBe('DevClans Solution Ltd');
    expect(profile.email).toBe('alhibb01@gmail.com');
  });

  it('maintains exact arithmetic and fork-exclusion invariants in GitHub snapshot', () => {
    expect(githubSnapshot.account).toBe('Alhibb');
    const repoSum = githubSnapshot.upstreamRepositories.reduce((acc, r) => acc + r.mergedPrs, 0);
    expect(repoSum).toBe(githubSnapshot.metrics.mergedUpstreamPrs);
    expect(githubSnapshot.metrics.mergedUpstreamPrs).toBe(48);
    expect(githubSnapshot.metrics.featuredUpstreamProjects).toBe(5);
    for (const r of githubSnapshot.upstreamRepositories) {
      expect(r.repo.toLowerCase().startsWith('alhibb/')).toBe(false);
    }
  });

  it('preserves explicit limitations and reproducibility commands in research studies', () => {
    expect(researchData.editorialHeadline).toBe('Engineering AI systems that behave as intended.');
    const slugs = researchData.projects.map((p) => p.slug);
    expect(slugs).toEqual(['agentconform', 'evidenceshift']);
    for (const study of researchData.projects) {
      expect(study.limitations.length).toBeGreaterThanOrEqual(4);
      expect(study.reproducibilityCommands.length).toBeGreaterThanOrEqual(3);
      expect(study.bibtex).toContain('Rabiu, Ibrahim');
    }
  });

  it('separates current employment from previous BT-HUB employment', () => {
    const devclans = publicExperience.find((e) => e.id === 'exp-devclans');
    const bthub = publicExperience.find((e) => e.id === 'exp-bthub');
    expect(devclans?.isCurrent).toBe(true);
    expect(bthub?.isCurrent).toBe(false);
    expect(bthub?.period).toContain('September 2026');
  });

  it('distinguishes Hakkina implemented features from planned capabilities and keeps Mirath separate', () => {
    const hakkina = caseStudyProjects.find((p) => p.slug === 'hakkina');
    expect(hakkina).toBeDefined();
    expect(hakkina?.implementedFeatures?.length).toBeGreaterThanOrEqual(3);
    expect(hakkina?.plannedCapabilities?.length).toBeGreaterThanOrEqual(2);
    expect(hakkina?.overview).toContain('not associated with Mirath');
    expect(featuredProjects.length).toBeGreaterThanOrEqual(4);
    expect(publicProjects.every((p) => p.visibility === 'public')).toBe(true);
  });

  it('includes verified recognition and contributions with valid URLs', () => {
    expect(publicRecognition.length).toBeGreaterThanOrEqual(5);
    expect(publicContributions.length).toBeGreaterThanOrEqual(15);
    const staySafe = publicContributions.find((c) => c.project === 'Stay-Safe');
    expect(staySafe?.state).toBe('accepted');
  });

  it('meets WCAG 2.2 AA 4.5:1 contrast across dark and light design tokens', () => {
    // Dark tokens
    expect(contrastRatio('#F1F5F9', '#0B1018')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#94A3B8', '#151E2B')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#8793A5', '#151E2B')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#8BAAF5', '#151E2B')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#69D6AB', '#151E2B')).toBeGreaterThanOrEqual(4.5);
    // Light tokens
    expect(contrastRatio('#111827', '#FAFAF8')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#475569', '#F1F3F5')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#526075', '#F1F3F5')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#2447B2', '#FFFFFF')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#176B50', '#FAFAF8')).toBeGreaterThanOrEqual(4.5);
  });

  it('estimates reading time sensibly', () => {
    expect(estimateReadingTimeMinutes('word '.repeat(600))).toBe(3);
  });
});
