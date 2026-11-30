import { z } from 'zod';

/**
 * Shared provenance & publication metadata supported across all factual items.
 */
export const ProvenanceFields = {
  sourceUrl: z.string().url().optional(),
  verifiedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  status: z.enum([
    'published',
    'verified',
    'active',
    'in_development',
    'experiment_completed',
    'validation_pending',
    'reproduction_confirmed',
    'review_pending',
    'previous',
    'draft',
    'proposed',
  ]),
  lastUpdated: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  visibility: z.enum(['public', 'draft', 'hidden']).default('public'),
};

export const SocialLinkSchema = z.object({
  id: z.string(),
  label: z.string(),
  handle: z.string().optional(),
  url: z.string().url(),
  sameAs: z.boolean().default(true),
  ...ProvenanceFields,
});

export const ProfileSchema = z.object({
  fullName: z.string(),
  alias: z.string(),
  primaryTitle: z.string(),
  secondaryIdentities: z.array(z.string()).min(1),
  primaryHeadline: z.string(),
  researchHeadline: z.string(),
  shortIntro: z.string(),
  extendedIntro: z.array(z.string()).min(2),
  location: z.string(),
  email: z.string().email(),
  website: z.string().url(),
  company: z.object({
    name: z.string(),
    role: z.string(),
    url: z.string().url(),
    locations: z.string(),
  }),
  education: z.array(
    z.object({
      qualification: z.string(),
      institution: z.string(),
      location: z.string(),
      period: z.string(),
      notes: z.string().optional(),
      ...ProvenanceFields,
    })
  ),
  certifications: z.array(
    z.object({
      id: z.string(),
      title: z.string(),
      issuer: z.string(),
      period: z.string(),
      kind: z.enum(['certification', 'coursework', 'program']),
      description: z.string(),
      ...ProvenanceFields,
    })
  ),
  currentlyWorkingOn: z.array(
    z.object({
      id: z.string(),
      title: z.string(),
      category: z.string(),
      summary: z.string(),
      dateLabel: z.string(),
      href: z.string(),
      ...ProvenanceFields,
    })
  ),
  capabilityGroups: z.array(
    z.object({
      id: z.string(),
      title: z.string(),
      summary: z.string(),
      skills: z.array(z.string()).min(3),
      evidenceLinks: z.array(
        z.object({
          label: z.string(),
          href: z.string(),
        })
      ),
    })
  ),
  socialLinks: z.array(SocialLinkSchema),
  ...ProvenanceFields,
});

export const ResearchProjectSchema = z.object({
  id: z.string(),
  slug: z.enum(['agentconform', 'evidenceshift']),
  title: z.string(),
  shortTitle: z.string(),
  subtitle: z.string(),
  researchStatusLabel: z.string(),
  versionLabel: z.string(),
  websiteUrl: z.string().url().optional(),
  repositoryUrl: z.string().url().optional(),
  protocolUrl: z.string().url().optional(),
  repositoryVisibilityNote: z.string(),
  abstract: z.string(),
  motivation: z.array(z.string()).min(1),
  researchQuestion: z.string(),
  methodologySummary: z.string(),
  keyFindingsSummary: z.array(z.string()).min(2),
  limitations: z.array(z.string()).min(3),
  reproducibilityCommands: z.array(
    z.object({
      label: z.string(),
      command: z.string(),
    })
  ),
  references: z.array(
    z.object({
      id: z.string(),
      citation: z.string(),
      url: z.string().url(),
      role: z.string(),
    })
  ),
  bibtex: z.string(),
  ...ProvenanceFields,
});

export const ResearchCollectionSchema = z.object({
  editorialHeadline: z.string(),
  overview: z.string(),
  researchInterests: z.array(
    z.object({
      title: z.string(),
      description: z.string(),
    })
  ),
  projects: z.array(ResearchProjectSchema),
});

export const ProjectSchema = z.object({
  id: z.string(),
  slug: z.string(),
  title: z.string(),
  tagline: z.string(),
  category: z.enum([
    'AI and machine learning',
    'Agent systems',
    'Research tooling',
    'Developer infrastructure',
    'Web applications',
    'Blockchain and Web3',
    'Community technology',
  ]),
  featured: z.boolean().default(false),
  hasCaseStudy: z.boolean().default(true),
  year: z.string(),
  statusLabel: z.string(),
  role: z.string(),
  intendedUsers: z.string(),
  overview: z.string(),
  problemStatement: z.string(),
  architectureSummary: z.string(),
  architectureLayers: z.array(
    z.object({
      layer: z.string(),
      detail: z.string(),
    })
  ),
  techStack: z.array(z.string()).min(2),
  engineeringDecisions: z.array(z.string()).min(1),
  implementationChallenges: z.array(z.string()).min(1),
  testingStrategy: z.array(z.string()).min(1),
  demonstratedOutcomes: z.array(z.string()).min(1),
  implementedFeatures: z.array(z.string()).optional(),
  plannedCapabilities: z.array(z.string()).optional(),
  lessonsLearned: z.array(z.string()).min(1),
  screenshots: z
    .array(
      z.object({
        src: z.string(),
        alt: z.string(),
        caption: z.string(),
        width: z.number().int().positive(),
        height: z.number().int().positive(),
      })
    )
    .default([]),
  liveUrl: z.string().url().optional(),
  repoUrl: z.string().url().optional(),
  repoNote: z.string().optional(),
  recognitionBadge: z.string().optional(),
  ...ProvenanceFields,
});

export const ExperienceItemSchema = z.object({
  id: z.string(),
  organization: z.string(),
  organizationUrl: z.string().url().optional(),
  role: z.string(),
  period: z.string(),
  isCurrent: z.boolean(),
  location: z.string(),
  employmentType: z.string(),
  summary: z.string(),
  responsibilities: z.array(z.string()).min(2),
  evidenceLinks: z
    .array(
      z.object({
        label: z.string(),
        url: z.string(),
      })
    )
    .default([]),
  ...ProvenanceFields,
});

export const RecognitionItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  organization: z.string(),
  date: z.string(),
  category: z.enum(['Competition Award', 'Research Bounty & Audit', 'Security Research', 'Open-Source Impact', 'Professional Credential']),
  description: z.string(),
  verificationStatus: z.string(),
  evidenceUrl: z.string().url().optional(),
  evidenceLabel: z.string().optional(),
  ...ProvenanceFields,
});

export const ContributionItemSchema = z.object({
  id: z.string(),
  project: z.enum(['Dex', 'AgentiPY', 'PyHealth', 'Goose', 'RAEN', 'Stay-Safe']),
  repository: z.string(),
  number: z.number().int().positive(),
  title: z.string(),
  contributionType: z.enum(['Merged PR', 'Open PR', 'Bug Report', 'Accepted Challenge']),
  state: z.enum(['merged', 'open', 'closed', 'accepted']),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  url: z.string().url(),
  summary: z.string(),
  technicalScope: z.array(z.string()).default([]),
  investigation: z
    .object({
      problem: z.string(),
      environment: z.string(),
      expectedBehavior: z.string(),
      observedBehavior: z.string(),
      methodology: z.string(),
      controls: z.string(),
      rootCause: z.string(),
      maintainerResponse: z.string(),
      fixStatus: z.string(),
    })
    .optional(),
  ...ProvenanceFields,
});

export const GitHubSnapshotSchema = z.object({
  account: z.literal('Alhibb'),
  snapshotDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  lastSyncedAt: z.string(),
  syncSource: z.string(),
  methodologyNote: z.string(),
  metrics: z.object({
    mergedUpstreamPrs: z.number().int().nonnegative(),
    rollingYearContributions: z.number().int().nonnegative(),
    featuredUpstreamProjects: z.number().int().nonnegative(),
    reportedGooseBugs: z.number().int().nonnegative(),
    openPullRequests: z.number().int().nonnegative(),
  }),
  upstreamRepositories: z.array(
    z.object({
      project: z.string(),
      repo: z.string(),
      url: z.string().url(),
      mergedPrs: z.number().int().nonnegative(),
      openPrs: z.number().int().nonnegative(),
      reportedIssues: z.number().int().nonnegative().default(0),
      primaryLanguage: z.string(),
      domain: z.string(),
      summary: z.string(),
    })
  ),
});

export type Profile = z.infer<typeof ProfileSchema>;
export type ResearchCollection = z.infer<typeof ResearchCollectionSchema>;
export type ResearchProject = z.infer<typeof ResearchProjectSchema>;
export type Project = z.infer<typeof ProjectSchema>;
export type ExperienceItem = z.infer<typeof ExperienceItemSchema>;
export type RecognitionItem = z.infer<typeof RecognitionItemSchema>;
export type ContributionItem = z.infer<typeof ContributionItemSchema>;
export type GitHubSnapshot = z.infer<typeof GitHubSnapshotSchema>;
