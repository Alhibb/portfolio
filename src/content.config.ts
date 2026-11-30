import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const writing = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/writing' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    category: z.enum([
      'AI reliability',
      'Agent security',
      'Research notes',
      'Open-source engineering',
      'Developer tooling',
      'Applied AI',
      'Reproducibility',
    ]),
    publishedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    lastUpdated: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    verifiedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    status: z.enum(['published', 'draft']),
    visibility: z.enum(['public', 'draft', 'hidden']).default('public'),
    noteKind: z.enum(['Protocol & Reproducibility Note', 'Engineering Investigation Note']),
    provenanceNotice: z.string(),
    sourceUrl: z.string().url(),
    tags: z.array(z.string()).default([]),
    relatedSlugs: z.array(z.string()).default([]),
    citations: z
      .array(
        z.object({
          id: z.string(),
          text: z.string(),
          url: z.string().url().optional(),
        })
      )
      .default([]),
  }),
});

export const collections = { writing };
