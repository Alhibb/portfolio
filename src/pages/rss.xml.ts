import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
import type { APIContext } from 'astro';

export async function GET(context: APIContext) {
  const published = await getCollection('writing', ({ data }) => {
    return data.status === 'published' && data.visibility === 'public';
  });

  const sorted = published.sort((a, b) => b.data.publishedAt.localeCompare(a.data.publishedAt));

  return rss({
    title: 'Ibrahim Rabiu (Alhibb) — Technical Writing & Research Notes',
    description:
      'Protocol documentation, coding-agent permission safety investigations and reproducibility notes by Ibrahim Rabiu (@Alhibb).',
    site: context.site ?? 'https://alhibb.devclans.org.ng',
    items: sorted.map((entry) => ({
      title: entry.data.title,
      description: entry.data.description,
      pubDate: new Date(`${entry.data.publishedAt}T00:00:00Z`),
      categories: [entry.data.category, ...entry.data.tags],
      link: `/writing/${entry.id}`,
    })),
    customData: `<language>en-us</language>`,
  });
}
