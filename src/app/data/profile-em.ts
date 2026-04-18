import { Profile, Role } from '../types';

import { CANDIDATE_EDUCATION, CANDIDATE_NAME, EM_LOCKED_SUMMARY, I140_LINE } from './candidate';

// LOCKED EM roles. Companies, titles, dates, and metrics preserved verbatim.
const EM_ROLES: Role[] = [
  {
    company: 'Equifax',
    location: 'Austin, TX',
    title: 'Engineering Lead',
    dates: 'Aug 2022 – Present',
    bullets: [
      {
        tags: ['em', 'platform', 'frontend'],
        text: 'Led front-end architecture and program strategy, partnering with 3 cross-functional teams',
      },
      {
        tags: ['em', 'platform'],
        text: 'Directed governance for 10+ major launches with 100% on-time delivery and on-budget execution',
      },
      {
        tags: ['platform', 'frontend', 'infra'],
        text: 'Redesigned front-end architecture and developer tooling, improving scalability and user satisfaction by 50%',
      },
      {
        tags: ['em', 'product'],
        text: 'Increased project delivery efficiency by 35% through structured cross-functional coordination',
      },
      {
        tags: ['frontend', 'platform'],
        text: 'Standardized React and micro front-end platform, reducing build cycles by 25%',
      },
      {
        tags: ['em', 'product', 'mentor'],
        text: 'Bridged product, design, and engineering alignment, cutting rework by 20%',
      },
      {
        tags: ['ai', 'platform', 'em'],
        text: 'Drive AI-assisted developer workflows using Anthropic Claude, MCP, and RAG.',
      },
    ],
  },
  {
    company: 'Midigator',
    location: 'Austin, TX',
    title: 'Front End Architect',
    dates: 'Feb 2022 – Aug 2022',
    bullets: [
      {
        tags: ['em', 'frontend', 'platform'],
        text: 'Managed front-end architecture and program delivery across cross-functional teams',
      },
      {
        tags: ['frontend', 'product', 'growth'],
        text: 'Launched embeddable React UI platforms, improving user activation and time-to-market',
      },
      {
        tags: ['frontend', 'platform'],
        text: 'Implemented advanced theming and design systems in micro front-ends',
      },
      {
        tags: ['product', 'growth'],
        text: 'Cut time-to-market by 35% through rapid prototyping and workflow optimization',
      },
      {
        tags: ['em', 'mentor'],
        text: 'Cultivated collaborative engineering culture through structured mentorship',
      },
      { tags: ['em'], text: 'Managed resource planning across two teams' },
    ],
  },
  {
    company: 'TA Digital',
    location: 'Minneapolis, MN',
    title: 'UI Architect',
    dates: 'Feb 2018 – Feb 2022',
    bullets: [
      {
        tags: ['frontend', 'platform'],
        text: 'Orchestrated development of innovative single-page applications',
      },
      {
        tags: ['frontend', 'product', 'infra'],
        text: 'Improved page load speeds by 400% by standardizing SPA frameworks',
      },
      {
        tags: ['ai', 'platform', 'product'],
        text: 'Drove adoption of scalable AI solutions, boosting delivery quality and feature velocity by 30%',
      },
      {
        tags: ['em', 'product'],
        text: 'Reduced turnaround times by 25% through agile process improvements',
      },
      {
        tags: ['em', 'product'],
        text: 'Led system acceptance testing ensuring 100% technical and business alignment',
      },
    ],
  },
  {
    company: 'NowFloats Technologies Ltd.',
    location: 'India',
    title: 'Principal Engineer',
    dates: 'Mar 2017 – Feb 2018',
    bullets: [
      {
        tags: ['em', 'frontend', 'mentor'],
        text: 'Led a 12-member UX/UI engineering team delivering web applications aligned with business strategy',
      },
    ],
  },
  {
    company: 'Deloitte Digital Studio',
    location: 'Mumbai, India',
    title: 'Senior Engineer',
    dates: 'Aug 2014 – Mar 2017',
    bullets: [],
  },
  {
    company: 'Neudesic',
    location: 'Hyderabad, India',
    title: 'Consultant',
    dates: 'May 2012 – Aug 2014',
    bullets: [],
  },
];

export const EM_PROFILE: Profile = {
  track: 'EM',
  name: CANDIDATE_NAME,
  contact: {
    location: 'Austin, TX 78759',
    phone: '248-873-8929',
    email: 'dheerajsampath@proton.me',
    links: ['linkedin.com/in/evolvingdx', 'dheerajsampath.framer.website', 'github.com/turbowars'],
  },
  years: 14,
  i140Line: I140_LINE,
  lockedSummary: EM_LOCKED_SUMMARY,
  skills: [
    {
      name: 'Leadership',
      items: [
        'Hiring, leveling, performance management',
        'Quarterly planning, roadmapping',
        'Cross-functional partnership (Product, Design, Data)',
        'Incident command, on-call culture',
        'Mentorship, coaching, career growth',
      ],
    },
    {
      name: 'Team Scope',
      items: [
        'Frontend Platform',
        'Product Engineering',
        'Growth Engineering',
        'Web Platform',
        'AI / Applied ML tooling',
      ],
    },
    {
      name: 'Delivery & Process',
      items: ['RFCs', 'Trunk-based delivery', 'Incremental migrations', 'Design reviews'],
    },
    { name: 'Languages', items: ['TypeScript', 'JavaScript', 'Go', 'Python', 'Node.js'] },
    {
      name: 'Frontend & Platform',
      items: [
        'React',
        'Next.js',
        'Module Federation',
        'Design Systems',
        'Internal Developer Platforms',
      ],
    },
    {
      name: 'Backend & Data',
      items: ['GraphQL', 'BFF', 'Kafka', 'Postgres', 'DynamoDB', 'Event-driven pipelines'],
    },
    { name: 'Cloud & Infra', items: ['AWS', 'GCP', 'Cloudflare', 'Vercel', 'GitHub Actions'] },
    {
      name: 'AI & LLM',
      items: ['Anthropic Claude', 'OpenAI', 'MCP', 'RAG', 'LLM-assisted code review', 'Agents'],
    },
    { name: 'Observability, Testing', items: ['Datadog', 'Sentry', 'Playwright', 'Vitest'] },
  ],
  roles: EM_ROLES,
  education: CANDIDATE_EDUCATION,
  roleBulletBudget: {
    Equifax: 6,
    Midigator: 5,
    'TA Digital': 4,
    'NowFloats Technologies Ltd.': 2,
    'Deloitte Digital Studio': 2,
    Neudesic: 1,
  },
};
