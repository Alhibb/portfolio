import type { APIRoute } from 'astro';
import { caseStudyProjects } from '../../lib/data';

interface CardSpec {
  slug: string;
  kicker: string;
  title: string;
  subtitle: string;
  accent: string;
}

const staticCards: CardSpec[] = [
  {
    slug: 'default',
    kicker: 'IBRAHIM RABIU (@ALHIBB) · NIGERIA',
    title: 'Building reliable AI systems.',
    subtitle: 'AI Systems Engineer & Independent Researcher · AgentConform · EvidenceShift · 48 Merged Upstream PRs',
    accent: '#8BAAF5',
  },
  {
    slug: 'research',
    kicker: 'INDEPENDENT RESEARCH · IBRAHIM RABIU',
    title: 'Engineering AI systems that behave as intended.',
    subtitle: 'Permission-repair regression testing, sandbox verification & conflicting-evidence evaluation.',
    accent: '#69D6AB',
  },
  {
    slug: 'agentconform',
    kicker: 'RESEARCH MONOGRAPH · AGENTCONFORM',
    title: 'Permission Repair Regression Testing for Coding Agents',
    subtitle: 'Evaluating targeted repairs vs. mode changes and resets across Codex 0.167.0 & Goose 1.57.0.',
    accent: '#69D6AB',
  },
  {
    slug: 'evidenceshift',
    kicker: 'EXPERIMENTAL STUDY · EVIDENCESHIFT',
    title: 'LLM Evaluation Under Conflicting Dates & Authority',
    subtitle: 'Zero-dependency Python evaluation harness, pre-run SHA-256 freezes & counterfactual pair analysis.',
    accent: '#69D6AB',
  },
  {
    slug: 'open-source',
    kicker: 'UPSTREAM ENGINEERING · @ALHIBB',
    title: '48 Merged Upstream Pull Requests',
    subtitle: 'Exmergo Dex (24) · AgentiPY (15) · PyHealth (7) · Goose (1 + 5 Bug Reports) · RAEN (1) · Stay-Safe (#109)',
    accent: '#8BAAF5',
  },
  {
    slug: 'projects',
    kicker: 'ENGINEERING CASE STUDIES · IBRAHIM RABIU',
    title: 'Applied AI, Civic Systems & Developer Infrastructure',
    subtitle: 'CloudCompass AI · Hakkina · TradeGuard · AI Tutoring RAG · CogniCode-MCTS',
    accent: '#8BAAF5',
  },
  {
    slug: 'writing',
    kicker: 'TECHNICAL WRITING & RESEARCH NOTES',
    title: 'Notes on AI Reliability, Agent Safety & Reproducibility',
    subtitle: 'Source-verified protocol documentation and upstream engineering investigations.',
    accent: '#69D6AB',
  },
];

const projectCards: CardSpec[] = caseStudyProjects.map((p) => ({
  slug: p.slug,
  kicker: `ENGINEERING CASE STUDY · ${p.category.toUpperCase()}`,
  title: p.title,
  subtitle: p.tagline,
  accent: '#8BAAF5',
}));

const allCards = [...staticCards, ...projectCards];

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function wrapLines(text: string, maxChars: number, maxLines: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    if ((cur + ' ' + w).trim().length <= maxChars) {
      cur = (cur + ' ' + w).trim();
    } else {
      if (cur) lines.push(cur);
      cur = w;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (cur && lines.length < maxLines) lines.push(cur);
  return lines;
}

export function getStaticPaths() {
  return allCards.map((card) => ({
    params: { slug: card.slug },
    props: { card },
  }));
}

export const GET: APIRoute = ({ props }) => {
  const card = props.card as CardSpec;
  const titleLines = wrapLines(card.title, 36, 2);
  const subLines = wrapLines(card.subtitle, 68, 2);

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg width="1200" height="630" viewBox="0 0 1200 630" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect width="1200" height="630" fill="#0B1018"/>
  <rect x="44" y="44" width="1112" height="542" rx="12" fill="#111827" stroke="#263244" stroke-width="2"/>
  <rect x="44" y="44" width="6" height="542" fill="${card.accent}"/>

  <text x="96" y="128" fill="${card.accent}" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" font-size="20" font-weight="600" letter-spacing="1.5">${escapeXml(card.kicker)}</text>

  ${titleLines
    .map(
      (line, idx) =>
        `<text x="96" y="${224 + idx * 66}" fill="#F1F5F9" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" font-size="54" font-weight="700" letter-spacing="-1">${escapeXml(line)}</text>`
    )
    .join('\n  ')}

  ${subLines
    .map(
      (line, idx) =>
        `<text x="96" y="${392 + idx * 38}" fill="#94A3B8" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" font-size="26">${escapeXml(line)}</text>`
    )
    .join('\n  ')}

  <line x1="96" y1="500" x2="1104" y2="500" stroke="#263244" stroke-width="1.5"/>
  <text x="96" y="544" fill="#F1F5F9" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" font-size="20" font-weight="600">alhibb.devclans.org.ng</text>
  <text x="1104" y="544" text-anchor="end" fill="#8793A5" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" font-size="18">Ibrahim Rabiu · DevClans Solution Ltd</text>
</svg>`;

  return new Response(svg, {
    headers: {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=86400',
    },
  });
};
