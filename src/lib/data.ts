import rawProfile from '../../data/profile.json';
import rawSnapshot from '../../data/github-snapshot.json';
import rawResearch from '../../data/research.json';
import rawProjects from '../../data/projects.json';
import rawExperience from '../../data/experience.json';
import rawRecognition from '../../data/recognition.json';
import rawContributions from '../../data/contributions.json';

import {
  ProfileSchema,
  GitHubSnapshotSchema,
  ResearchCollectionSchema,
  ProjectSchema,
  ExperienceItemSchema,
  RecognitionItemSchema,
  ContributionItemSchema,
} from '../schemas/portfolio';
import { z } from 'zod';

export const profile = ProfileSchema.parse(rawProfile);
export const githubSnapshot = GitHubSnapshotSchema.parse(rawSnapshot);
export const researchData = ResearchCollectionSchema.parse(rawResearch);

const allProjects = z.array(ProjectSchema).parse(rawProjects);
export const publicProjects = allProjects.filter((p) => p.visibility === 'public' && p.status !== 'draft');
export const featuredProjects = publicProjects.filter((p) => p.featured);
export const caseStudyProjects = publicProjects.filter((p) => p.hasCaseStudy);

const allExperience = z.array(ExperienceItemSchema).parse(rawExperience);
export const publicExperience = allExperience.filter((e) => e.visibility === 'public');

const allRecognition = z.array(RecognitionItemSchema).parse(rawRecognition);
export const publicRecognition = allRecognition.filter((r) => r.visibility === 'public');

const allContributions = z.array(ContributionItemSchema).parse(rawContributions);
export const publicContributions = allContributions.filter((c) => c.visibility === 'public');

export function estimateReadingTimeMinutes(markdown: string): number {
  const words = markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[#>*_`~\[\]()]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(2, Math.ceil(words / 210));
}
