import { Injectable } from '@angular/core';
import Anthropic from '@anthropic-ai/sdk';

import { env } from '../../environments/env';
import { Profile, TailoredResume, VerificationReport } from '../types';

const MODEL_STORAGE = 'ANTHROPIC_MODEL';
const DEFAULT_MODEL = 'claude-sonnet-4-6';

const SYSTEM_INSTRUCTIONS = `You are an expert resume QA reviewer for ATS job applications.

You will be given:
1. The candidate's LOCKED factual record (IMMUTABLE ground truth for companies, titles, dates, metrics, education, and skills).
2. The target job description (JD).
3. The generated tailored resume content (headline, summary, skills, roles with bullets, optional selected projects, education).

Return a structured JSON report with exactly these fields:

{
  "overallScore": <0-100 integer>,
  "summary": "<one-paragraph assessment of how well the resume fits the JD, 2-4 sentences>",
  "fabrications": [
    { "severity": "high|medium|low", "note": "<what is unsupported>", "location": "<role or section>" }
  ],
  "jdMisalignment": [
    { "severity": "high|medium|low", "note": "<JD priority or keyword under-addressed>", "location": "<where it should appear>" }
  ],
  "atsIssues": [
    { "severity": "high|medium|low", "note": "<issue, e.g., em dashes in prose, weak header, long bullet, passive voice>", "location": "<section>" }
  ],
  "topFixes": ["<up to 5 prioritized action items the candidate can apply>"]
}

Rules:
- Fabrications: anything in the resume NOT supported by the LOCKED record. Include any new company name, new metric, new date, or new title not in the record. Severity 'high' for dates/titles/metrics; 'medium' for scope/scale claims; 'low' for stylistic embellishments.
- JD misalignment: JD-named tools or responsibilities with no clear coverage in the resume.
- ATS issues: em dashes (—) or en dashes (–) in prose (date ranges are OK), overly long bullets (>35 words), passive voice, missing quantification, non-standard section headers, potential parser hazards. Call them out.
- Return ONLY valid JSON. No markdown fences. No preamble.`;

@Injectable({ providedIn: 'root' })
export class LlmVerifier {
  getApiKey(): string {
    return env.anthropicApiKey || '';
  }

  getModel(): string {
    return localStorage.getItem(MODEL_STORAGE) || env.anthropicModel || DEFAULT_MODEL;
  }

  setModel(model: string): void {
    if (model) localStorage.setItem(MODEL_STORAGE, model);
    else localStorage.removeItem(MODEL_STORAGE);
  }

  isConfigured(): boolean {
    return this.getApiKey().length > 0;
  }

  async verify(resume: TailoredResume): Promise<VerificationReport> {
    const apiKey = this.getApiKey();
    if (!apiKey) {
      throw new Error('ANTHROPIC_API_KEY missing from .env. Add it and restart the dev server.');
    }

    const client = new Anthropic({ apiKey, dangerouslyAllowBrowser: true });
    const lockedRecord = this.lockedRecord(resume.profile);
    const tailored = this.tailoredSnapshot(resume);

    const response = await client.messages.create({
      model: this.getModel(),
      max_tokens: 2048,
      system: [
        { type: 'text', text: SYSTEM_INSTRUCTIONS, cache_control: { type: 'ephemeral' } },
        {
          type: 'text',
          text: `LOCKED CANDIDATE RECORD (ground truth):\n${lockedRecord}`,
          cache_control: { type: 'ephemeral' },
        },
      ],
      messages: [
        {
          role: 'user',
          content: `JOB DESCRIPTION:\n${resume.jd.targetTitle} at ${resume.jd.company || 'unspecified'}\n\n${resume.jd.rawText || '(no JD text provided)'}\n\nGENERATED RESUME:\n${tailored}\n\nReturn the JSON report now.`,
        },
      ],
    });

    const text = this.extractText(response);
    return this.parseReport(text);
  }

  private lockedRecord(profile: Profile): string {
    return JSON.stringify(
      {
        name: profile.name,
        contact: profile.contact,
        years: profile.years,
        education: profile.education,
        roles: profile.roles.map((r) => ({
          company: r.company,
          title: r.title,
          location: r.location,
          dates: r.dates,
          lead: r.lead,
          bullets: r.bullets.map((b) => b.text),
          stack: r.stack,
        })),
        selectedProjects: profile.selectedProjects ?? [],
      },
      null,
      2,
    );
  }

  private tailoredSnapshot(resume: TailoredResume): string {
    return JSON.stringify(
      {
        headline: resume.headline,
        summary: resume.summary,
        skills: resume.skills,
        roles: resume.roles.map((r) => ({
          company: r.company,
          title: r.title,
          dates: r.dates,
          lead: r.lead,
          bullets: r.bullets.map((b) => b.text),
          stack: r.stack,
        })),
        selectedProjects: resume.profile.selectedProjects ?? [],
        education: resume.profile.education,
      },
      null,
      2,
    );
  }

  private extractText(response: Anthropic.Messages.Message): string {
    const parts = response.content
      .filter((block): block is Anthropic.Messages.TextBlock => block.type === 'text')
      .map((block) => block.text);
    return parts.join('\n').trim();
  }

  private parseReport(text: string): VerificationReport {
    const cleaned = text.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/i, '').trim();
    try {
      const parsed = JSON.parse(cleaned) as Partial<VerificationReport>;
      return {
        overallScore: Math.round(parsed.overallScore ?? 0),
        summary: parsed.summary ?? '',
        fabrications: parsed.fabrications ?? [],
        jdMisalignment: parsed.jdMisalignment ?? [],
        atsIssues: parsed.atsIssues ?? [],
        topFixes: parsed.topFixes ?? [],
      };
    } catch {
      return {
        overallScore: 0,
        summary: 'LLM did not return valid JSON. See raw output.',
        fabrications: [],
        jdMisalignment: [],
        atsIssues: [],
        topFixes: [],
        raw: cleaned,
      };
    }
  }
}
