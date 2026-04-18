import { ICSubtrack, EMSubtrack } from '../types';

export type Headline = [string, string, string];

export const IC_HEADLINES: Record<string, Headline> = {
  'Frontend Engineer': ['Frontend Engineer', 'Senior Frontend Engineer', 'Frontend Tech Lead'],
  'Senior Frontend Engineer': [
    'Senior Frontend Engineer',
    'Staff Frontend Engineer',
    'Frontend Tech Lead',
  ],
  'Staff Frontend Engineer': [
    'Staff Frontend Engineer',
    'Senior Staff Frontend Engineer',
    'Frontend Tech Lead',
  ],
  'Senior Staff Frontend Engineer': [
    'Senior Staff Frontend Engineer',
    'Staff Product Engineer',
    'Principal Frontend Engineer',
  ],
  'Principal Frontend Engineer': [
    'Principal Frontend Engineer',
    'Senior Staff Frontend Engineer',
    'Frontend Platform Architect',
  ],

  'Product Engineer': ['Product Engineer', 'Senior Product Engineer', 'Full Stack Engineer'],
  'Senior Product Engineer': [
    'Senior Product Engineer',
    'Staff Product Engineer',
    'Full Stack Engineer',
  ],
  'Staff Product Engineer': [
    'Staff Product Engineer',
    'Senior Staff Product Engineer',
    'Principal Full Stack Engineer',
  ],
  'Senior Staff Product Engineer': [
    'Senior Staff Product Engineer',
    'Principal Product Engineer',
    'Staff Full Stack Engineer',
  ],
  'Principal Product Engineer': [
    'Principal Product Engineer',
    'Senior Staff Product Engineer',
    'Staff Full Stack Engineer',
  ],

  'Full Stack Engineer': [
    'Full Stack Engineer',
    'Senior Full Stack Engineer',
    'Product Engineer',
  ],
  'Senior Full Stack Engineer': [
    'Senior Full Stack Engineer',
    'Staff Full Stack Engineer',
    'Staff Product Engineer',
  ],
  'Staff Full Stack Engineer': [
    'Staff Full Stack Engineer',
    'Senior Staff Full Stack Engineer',
    'Staff Product Engineer',
  ],
  'Principal Full Stack Engineer': [
    'Principal Full Stack Engineer',
    'Staff Full Stack Engineer',
    'Staff Product Engineer',
  ],

  'Software Engineer': [
    'Software Engineer',
    'Senior Software Engineer',
    'Tech Lead, Frontend Platform',
  ],
  'Web Platform Engineer': [
    'Web Platform Engineer',
    'Staff Frontend Engineer',
    'Frontend Platform Tech Lead',
  ],

  'Front End Tech Lead': [
    'Front End Tech Lead',
    'Senior Staff Frontend Engineer',
    'Principal Frontend Engineer',
  ],
  'Frontend Tech Lead': [
    'Frontend Tech Lead',
    'Senior Staff Frontend Engineer',
    'Principal Frontend Engineer',
  ],
  'Staff Frontend Tech Lead': [
    'Staff Frontend Tech Lead',
    'Senior Staff Frontend Engineer',
    'Principal Frontend Engineer',
  ],
  'Principal Frontend Tech Lead': [
    'Principal Frontend Tech Lead',
    'Principal Frontend Engineer',
    'Staff Frontend Engineer',
  ],
  'Full Stack Tech Lead': [
    'Full Stack Tech Lead',
    'Staff Full Stack Engineer',
    'Principal Full Stack Engineer',
  ],
  'Staff Full Stack Tech Lead': [
    'Staff Full Stack Tech Lead',
    'Staff Product Engineer',
    'Principal Full Stack Engineer',
  ],
  'Principal Full Stack Tech Lead': [
    'Principal Full Stack Tech Lead',
    'Principal Full Stack Engineer',
    'Staff Product Engineer',
  ],
  'Software Engineer Tech Lead': [
    'Software Engineer Tech Lead',
    'Staff Product Engineer',
    'Principal Full Stack Engineer',
  ],
  'Software Tech Lead': [
    'Software Tech Lead',
    'Staff Product Engineer',
    'Principal Full Stack Engineer',
  ],
};

export const EM_HEADLINES: Record<string, Headline> = {
  'Engineering Manager': [
    'Engineering Manager',
    'Frontend Engineering Manager',
    'Tech Lead, Frontend Platform',
  ],
  'Software Engineering Manager': [
    'Software Engineering Manager',
    'Engineering Manager',
    'Frontend Platform Tech Lead',
  ],
  'Frontend Engineering Manager': [
    'Frontend Engineering Manager',
    'Engineering Manager, Frontend Platform',
    'Tech Lead, Frontend Platform',
  ],
  'Full Stack Engineering Manager': [
    'Full Stack Engineering Manager',
    'Engineering Manager',
    'Tech Lead, Product Engineering',
  ],
  'Product Engineering Manager': [
    'Product Engineering Manager',
    'Engineering Manager, Product',
    'Tech Lead, Product Engineering',
  ],
  'Web Platform Engineering Manager': [
    'Web Platform Engineering Manager',
    'Engineering Manager, Frontend Platform',
    'Frontend Platform Tech Lead',
  ],
  'Growth Engineering Manager': [
    'Growth Engineering Manager',
    'Engineering Manager, Growth',
    'Product Engineering Tech Lead',
  ],
  'Director of Engineering': [
    'Director of Engineering',
    'Engineering Manager',
    'Frontend Platform Lead',
  ],
  'VP of Engineering': [
    'VP of Engineering',
    'Director of Engineering',
    'Engineering Manager',
  ],
  'Head of Engineering': [
    'Head of Engineering',
    'Director of Engineering',
    'Engineering Manager',
  ],
};

const IC_SUMMARY_NOUN: Record<string, string> = {
  'Frontend Engineer': 'Frontend engineer',
  'Senior Frontend Engineer': 'Senior frontend engineer',
  'Staff Frontend Engineer': 'Staff frontend engineer',
  'Senior Staff Frontend Engineer': 'Senior Staff / Principal frontend engineer',
  'Principal Frontend Engineer': 'Principal frontend engineer',
  'Product Engineer': 'Product engineer',
  'Senior Product Engineer': 'Senior product engineer',
  'Staff Product Engineer': 'Staff product engineer',
  'Senior Staff Product Engineer': 'Senior Staff / Principal product engineer',
  'Principal Product Engineer': 'Principal product engineer',
  'Full Stack Engineer': 'Full stack engineer',
  'Senior Full Stack Engineer': 'Senior full stack engineer',
  'Staff Full Stack Engineer': 'Staff full stack engineer',
  'Principal Full Stack Engineer': 'Principal full stack engineer',
  'Software Engineer': 'Software engineer',
  'Web Platform Engineer': 'Web platform engineer',
  'Front End Tech Lead': 'Frontend tech lead',
  'Frontend Tech Lead': 'Frontend tech lead',
  'Staff Frontend Tech Lead': 'Staff frontend tech lead',
  'Principal Frontend Tech Lead': 'Principal frontend tech lead',
  'Full Stack Tech Lead': 'Full stack tech lead',
  'Staff Full Stack Tech Lead': 'Staff full stack tech lead',
  'Principal Full Stack Tech Lead': 'Principal full stack tech lead',
  'Software Engineer Tech Lead': 'Software engineering tech lead',
  'Software Tech Lead': 'Software engineering tech lead',
};

const EM_SUMMARY_NOUN: Record<string, string> = {
  'Engineering Manager': 'Engineering manager',
  'Software Engineering Manager': 'Engineering manager',
  'Frontend Engineering Manager':
    'Engineering manager leading frontend platform and product teams',
  'Full Stack Engineering Manager':
    'Engineering manager leading full stack product teams',
  'Product Engineering Manager':
    'Engineering manager leading product engineering teams',
  'Web Platform Engineering Manager':
    'Engineering manager leading web platform teams',
  'Growth Engineering Manager':
    'Engineering manager leading growth and product engineering teams',
  'Director of Engineering': 'Engineering leader',
  'VP of Engineering': 'Engineering leader',
  'Head of Engineering': 'Engineering leader',
};

export function summaryNounPhrase(track: 'IC' | 'EM', slot1: string): string {
  const table = track === 'IC' ? IC_SUMMARY_NOUN : EM_SUMMARY_NOUN;
  return table[slot1] ?? (track === 'IC' ? 'Senior software engineer' : 'Engineering manager');
}

export function detectICSubtrack(title: string): ICSubtrack {
  const t = title.toLowerCase();
  if (/tech lead|\btl\b/.test(t)) return 'techlead';
  if (/full\s*stack/.test(t)) return 'fullstack';
  if (/product engineer/.test(t)) return 'product';
  if (/web platform|platform engineer/.test(t)) return 'platform';
  if (/frontend|front end|front-end/.test(t)) return 'frontend';
  return 'generic';
}

export function detectEMSubtrack(title: string): EMSubtrack {
  const t = title.toLowerCase();
  if (/director|vp |vice president|head of/.test(t)) return 'director';
  if (/growth/.test(t)) return 'growth';
  if (/web platform|platform/.test(t)) return 'platform';
  if (/product/.test(t)) return 'product';
  if (/full\s*stack/.test(t)) return 'fullstack';
  if (/frontend|front end|front-end/.test(t)) return 'frontend';
  return 'generic';
}
