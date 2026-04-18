export type Track = 'IC' | 'EM';

export type ICSubtrack =
  | 'frontend'
  | 'product'
  | 'fullstack'
  | 'techlead'
  | 'platform'
  | 'generic';

export type EMSubtrack =
  | 'generic'
  | 'frontend'
  | 'fullstack'
  | 'product'
  | 'platform'
  | 'growth'
  | 'director';

export type BulletTag =
  | 'frontend'
  | 'product'
  | 'fullstack'
  | 'platform'
  | 'ai'
  | 'growth'
  | 'em'
  | 'infra'
  | 'mentor';

export interface Bullet {
  text: string;
  tags: BulletTag[];
}

export interface Role {
  company: string;
  location: string;
  title: string;
  dates: string;
  lead?: string;
  bullets: Bullet[];
  stack?: string;
}

export interface SkillCategory {
  name: string;
  items: string[];
}

export interface Contact {
  location: string;
  phone: string;
  email: string;
  links: string[];
}

export interface Profile {
  track: Track;
  name: string;
  contact: Contact;
  years: number;
  i140Line: string;
  skills: SkillCategory[];
  fullStackSkillOrder?: string[];
  roles: Role[];
  education: string[];
  roleBulletBudget: Record<string, number>;
  lockedSummary?: string;
  selectedProjects?: string[];
}

export interface JDContext {
  targetTitle: string;
  company: string;
  rawText: string;
}

export interface KeywordExtraction {
  top: string[];
  priorities: string[];
  namedTools: string[];
  aiSignals: boolean;
  platformSignals: boolean;
  productSignals: boolean;
  fullstackSignals: boolean;
  growthSignals: boolean;
}

export interface TailoredResume {
  profile: Profile;
  jd: JDContext;
  track: Track;
  subtrack: string;
  headline: [string, string, string];
  summaryNounPhrase: string;
  summary: string;
  skills: SkillCategory[];
  roles: Role[];
  keywords: KeywordExtraction;
  keywordMatch: { hit: number; total: number; hits: string[]; misses: string[] };
  missingSignals: string[];
  titleMirror: string;
  fullStackReweighted: boolean;
}

export type Severity = 'high' | 'medium' | 'low';

export interface Finding {
  severity: Severity;
  note: string;
  location?: string;
}

export interface VerificationReport {
  overallScore: number;
  summary: string;
  fabrications: Finding[];
  jdMisalignment: Finding[];
  atsIssues: Finding[];
  topFixes: string[];
  raw?: string;
}
