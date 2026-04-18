import { Injectable } from '@angular/core';

import { IC_HEADLINES, EM_HEADLINES } from '../data/headlines';
import { KeywordExtraction, Track } from '../types';

const NAMED_TOOLS = [
  'React', 'Angular', 'Vue', 'Svelte', 'Next.js', 'Remix', 'Nuxt', 'Gatsby',
  'TypeScript', 'JavaScript', 'Node.js', 'Go', 'Python', 'Java', 'Rust',
  'GraphQL', 'tRPC', 'gRPC', 'REST', 'Kafka', 'Redis', 'Postgres', 'PostgreSQL',
  'MongoDB', 'DynamoDB', 'BigQuery', 'AWS', 'GCP', 'Azure', 'Lambda',
  'Cloudflare', 'Vercel', 'Kubernetes', 'Docker', 'Terraform',
  'Tailwind', 'Storybook', 'Webpack', 'Vite', 'Turbopack', 'Turborepo', 'Nx',
  'Module Federation', 'Micro-Frontend', 'BFF', 'RFC', 'Design System',
  'Playwright', 'Cypress', 'Jest', 'Vitest', 'Datadog', 'Sentry',
  'Anthropic', 'Claude', 'OpenAI', 'MCP', 'RAG', 'LLM', 'Agents', 'Vector',
  'A/B', 'Experimentation', 'Growth', 'Accessibility', 'WCAG', 'Performance',
  'Core Web Vitals', 'LCP', 'CLS', 'TTI',
];

const AI_SIGNALS = /\b(Claude|Anthropic|OpenAI|LLM|MCP|RAG|vector|pgvector|Pinecone|agent|copilot|GPT)\b/i;
const PLATFORM_SIGNALS = /\b(module federation|micro-?frontend|design system|internal developer platform|\bIDP\b|platform team|tooling|dev ?ex|developer experience)\b/i;
const PRODUCT_SIGNALS = /\b(product engineer|consumer|end-?user|user-?facing|funnel|growth|activation|retention|conversion)\b/i;
const FULLSTACK_SIGNALS = /\b(full\s*stack|full-stack|back\s*end|backend|api|service|database|postgres|dynamo)\b/i;
const GROWTH_SIGNALS = /\b(growth|experimentation|a\/b|funnel|activation|conversion|retention)\b/i;

const STOPWORDS = new Set([
  'the', 'and', 'with', 'for', 'you', 'our', 'your', 'are', 'have', 'has', 'will', 'that',
  'this', 'from', 'must', 'able', 'work', 'team', 'years', 'year', 'experience', 'strong',
  'good', 'great', 'should', 'would', 'could', 'can', 'including', 'such', 'etc', 'role',
  'position', 'candidate', 'ideal', 'nice', 'bonus', 'plus', 'opportunity', 'about', 'we',
  'us', 'an', 'to', 'of', 'in', 'on', 'at', 'is', 'be', 'or', 'as', 'a', 'by', 'who',
  'what', 'why', 'how', 'when', 'where', 'they', 'their', 'them', 'its', 'it', 'also',
]);

@Injectable({ providedIn: 'root' })
export class JdParser {
  extractKeywords(jdText: string): KeywordExtraction {
    const text = jdText || '';
    const top = this.topTokens(text, 15);
    const priorities = this.extractPriorities(text);
    const namedTools = NAMED_TOOLS.filter((t) =>
      new RegExp(`\\b${this.escape(t)}\\b`, 'i').test(text),
    );
    return {
      top,
      priorities,
      namedTools,
      aiSignals: AI_SIGNALS.test(text),
      platformSignals: PLATFORM_SIGNALS.test(text),
      productSignals: PRODUCT_SIGNALS.test(text),
      fullstackSignals: FULLSTACK_SIGNALS.test(text),
      growthSignals: GROWTH_SIGNALS.test(text),
    };
  }

  detectTrack(targetTitle: string): Track {
    const t = targetTitle.toLowerCase();
    if (/manager|director|vp|vice president|head of/.test(t)) return 'EM';
    return 'IC';
  }

  matchHeadlineKey(track: Track, targetTitle: string): string | null {
    const table = track === 'IC' ? IC_HEADLINES : EM_HEADLINES;
    const norm = this.normalize(targetTitle);
    for (const key of Object.keys(table)) {
      if (this.normalize(key) === norm) return key;
    }
    return null;
  }

  private topTokens(text: string, limit: number): string[] {
    if (!text.trim()) return [];
    const counts = new Map<string, number>();
    for (const raw of text.split(/[^A-Za-z0-9+#./-]+/)) {
      const token = raw.trim();
      if (token.length < 2) continue;
      const lower = token.toLowerCase();
      if (STOPWORDS.has(lower)) continue;
      if (/^\d+$/.test(token)) continue;
      const weighted = this.isNamedTool(token) ? 3 : 1;
      counts.set(token, (counts.get(token) ?? 0) + weighted);
    }
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, limit)
      .map(([t]) => t);
  }

  private extractPriorities(text: string): string[] {
    if (!text.trim()) return [];
    const lines = text.split(/\r?\n/);
    const bullets: string[] = [];
    let seenHeader = false;
    for (const raw of lines) {
      const line = raw.trim();
      if (!line) continue;
      if (/^(what you.?ll do|responsibilities|key responsibilities|the role|role overview)/i.test(line)) {
        seenHeader = true;
        continue;
      }
      if (seenHeader && /^(qualifications|requirements|you have|nice to have|what we look)/i.test(line)) {
        break;
      }
      if (/^[-*•]\s+/.test(line) || /^\d+[.)]\s+/.test(line)) {
        bullets.push(line.replace(/^[-*•\d.)]+\s+/, ''));
      }
      if (bullets.length >= 3 && seenHeader) break;
    }
    return bullets.slice(0, 3);
  }

  private isNamedTool(token: string): boolean {
    return NAMED_TOOLS.some((t) => t.toLowerCase() === token.toLowerCase());
  }

  private normalize(s: string): string {
    return s.replace(/[-_/]/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
  }

  private escape(s: string): string {
    return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }
}
