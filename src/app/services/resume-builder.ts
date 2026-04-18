import { Injectable, inject } from '@angular/core';

import { EM_PROFILE } from '../data/profile-em';
import { IC_PROFILE } from '../data/profile-ic';
import {
  detectEMSubtrack,
  detectICSubtrack,
  EM_HEADLINES,
  IC_HEADLINES,
  summaryNounPhrase,
  Headline,
} from '../data/headlines';
import {
  Bullet,
  BulletTag,
  JDContext,
  KeywordExtraction,
  Profile,
  Role,
  SkillCategory,
  TailoredResume,
  Track,
} from '../types';

import { JdParser } from './jd-parser';

@Injectable({ providedIn: 'root' })
export class ResumeBuilder {
  private readonly jd = inject(JdParser);

  build(jd: JDContext): TailoredResume {
    const track = this.jd.detectTrack(jd.targetTitle);
    const profile = track === 'IC' ? IC_PROFILE : EM_PROFILE;
    const keywords = this.jd.extractKeywords(jd.rawText);
    const subtrack =
      track === 'IC' ? detectICSubtrack(jd.targetTitle) : detectEMSubtrack(jd.targetTitle);

    const headline = this.pickHeadline(track, jd.targetTitle);
    const nounPhrase = summaryNounPhrase(track, headline[0]);
    const fullStackReweighted =
      track === 'IC' && (subtrack === 'fullstack' || keywords.fullstackSignals);

    const skills = fullStackReweighted ? this.reweightSkills(profile) : profile.skills.slice();
    const tagPriority = this.tagPriority(track, subtrack, keywords);
    const roles = this.selectBullets(profile, tagPriority);

    const summary = this.buildSummary(profile, jd, nounPhrase, keywords);
    const keywordMatch = this.scoreKeywordMatch(keywords, skills, roles, summary, headline);
    const missing = this.missingSignals(keywords, keywordMatch);

    return {
      profile,
      jd,
      track,
      subtrack,
      headline,
      summaryNounPhrase: nounPhrase,
      summary: this.sanitizeDashes(summary),
      skills,
      roles: roles.map((r) => ({
        ...r,
        lead: r.lead ? this.sanitizeDashes(r.lead) : r.lead,
        bullets: r.bullets.map((b) => ({ ...b, text: this.sanitizeDashes(b.text) })),
      })),
      keywords,
      keywordMatch,
      missingSignals: missing,
      titleMirror: '',
      fullStackReweighted,
    };
  }

  private pickHeadline(track: Track, targetTitle: string): Headline {
    const table = track === 'IC' ? IC_HEADLINES : EM_HEADLINES;
    const key = this.jd.matchHeadlineKey(track, targetTitle);
    if (key) return table[key];
    const fallback: Headline =
      track === 'IC'
        ? [targetTitle || 'Senior Frontend Engineer', 'Staff Frontend Engineer', 'Frontend Tech Lead']
        : [targetTitle || 'Engineering Manager', 'Engineering Manager', 'Tech Lead, Frontend Platform'];
    return fallback;
  }

  private reweightSkills(profile: Profile): SkillCategory[] {
    if (!profile.fullStackSkillOrder) return profile.skills.slice();
    const byName = new Map(profile.skills.map((s) => [s.name, s] as const));
    const ordered: SkillCategory[] = [];
    for (const name of profile.fullStackSkillOrder) {
      const cat = byName.get(name);
      if (cat) {
        ordered.push(cat);
        byName.delete(name);
      }
    }
    for (const cat of byName.values()) ordered.push(cat);
    return ordered;
  }

  private tagPriority(
    track: Track,
    subtrack: string,
    kw: KeywordExtraction,
  ): BulletTag[] {
    const priority: BulletTag[] = [];
    if (track === 'EM') priority.push('em', 'mentor');
    if (kw.aiSignals) priority.push('ai');
    if (kw.platformSignals || subtrack === 'platform' || subtrack === 'techlead') priority.push('platform');
    if (kw.fullstackSignals || subtrack === 'fullstack') priority.push('fullstack');
    if (kw.productSignals || subtrack === 'product') priority.push('product');
    if (kw.growthSignals || subtrack === 'growth') priority.push('growth');
    if (subtrack === 'frontend') priority.push('frontend');
    priority.push('frontend', 'product', 'fullstack', 'platform', 'infra', 'ai', 'mentor', 'em', 'growth');
    return Array.from(new Set(priority));
  }

  private selectBullets(profile: Profile, tagPriority: BulletTag[]): Role[] {
    return profile.roles.map((role) => {
      const budget = profile.roleBulletBudget[role.company] ?? role.bullets.length;
      if (!budget) return { ...role, bullets: [] };
      const scored = role.bullets
        .map((b) => ({ bullet: b, score: this.scoreBullet(b, tagPriority) }))
        .sort((a, b) => b.score - a.score);
      const picked = scored.slice(0, budget).map((s) => s.bullet);
      const ordered = role.bullets.filter((b) => picked.includes(b));
      return { ...role, bullets: ordered };
    });
  }

  private scoreBullet(b: Bullet, priority: BulletTag[]): number {
    let score = 0;
    for (let i = 0; i < priority.length; i++) {
      if (b.tags.includes(priority[i])) {
        score += priority.length - i;
      }
    }
    return score;
  }

  private buildSummary(
    profile: Profile,
    jd: JDContext,
    nounPhrase: string,
    kw: KeywordExtraction,
  ): string {
    if (profile.lockedSummary) {
      return `${profile.lockedSummary} ${profile.i140Line}`;
    }
    const years = `${profile.years}+ years`;
    const priority = jd.rawText && kw.priorities.length ? kw.priorities[0] : '';
    const toolsLine = kw.namedTools.slice(0, 5).join(', ');
    const companyRef = jd.company ? ` for teams like ${jd.company}` : '';

    const pieces: string[] = [];
    pieces.push(`${nounPhrase} with ${years} shipping production software${companyRef}.`);
    if (priority) {
      pieces.push(`Recent focus: ${this.softenPriority(priority)}.`);
    } else {
      pieces.push(
        profile.track === 'IC'
          ? 'Recent focus: frontend platform, IDP, and AI-assisted developer workflows at Equifax scale.'
          : 'Recent focus: leading frontend platform and product engineering pods through migrations, AI-engineering rollouts, and regulated launches.',
      );
    }
    if (toolsLine) {
      pieces.push(`Stack includes ${toolsLine}.`);
    }
    pieces.push(
      profile.track === 'IC'
        ? 'Operate as a force multiplier: RFCs, mentorship, and load-bearing code that lifts the teams around me.'
        : 'Hire, level, and coach engineers; partner closely with Product, Design, and Security to ship durable outcomes.',
    );
    pieces.push(profile.i140Line);
    return pieces.join(' ');
  }

  private softenPriority(p: string): string {
    const trimmed = p.replace(/\.+$/, '').trim();
    const lower = trimmed.charAt(0).toLowerCase() + trimmed.slice(1);
    return lower;
  }

  private scoreKeywordMatch(
    kw: KeywordExtraction,
    skills: SkillCategory[],
    roles: Role[],
    summary: string,
    headline: Headline,
  ): { hit: number; total: number; hits: string[]; misses: string[] } {
    const top = kw.top.slice(0, 10);
    const haystack = [
      ...skills.flatMap((s) => s.items),
      ...skills.map((s) => s.name),
      ...roles.flatMap((r) => [r.title, ...r.bullets.map((b) => b.text)]),
      summary,
      ...headline,
    ]
      .join(' \n ')
      .toLowerCase();

    const hits: string[] = [];
    const misses: string[] = [];
    for (const k of top) {
      if (haystack.includes(k.toLowerCase())) {
        hits.push(k);
      } else {
        misses.push(k);
      }
    }
    return { hit: hits.length, total: top.length, hits, misses };
  }

  private missingSignals(kw: KeywordExtraction, match: { misses: string[] }): string[] {
    const out: string[] = [];
    for (const m of match.misses) out.push(`Top JD keyword not reflected: ${m}`);
    for (const tool of kw.namedTools) {
      if (!match.misses.includes(tool)) continue;
    }
    return out;
  }

  private sanitizeDashes(text: string): string {
    if (!text) return text;
    return text
      .replace(/ — /g, '; ')
      .replace(/ – /g, '; ')
      .replace(/—/g, '; ')
      .replace(/–/g, '; ')
      .replace(/\s*;\s*;\s*/g, '; ')
      .replace(/\s+/g, ' ')
      .trim();
  }
}
