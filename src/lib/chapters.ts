export type Screen = 'priority' | 'checklist' | 'systems' | 'audit' | 'compromise';
export type UtilityId = 'ssl-check' | 'badges';
export type PageId = Screen | UtilityId;

export interface Chapter {
  screen: Screen;
  num: string;
  title: string;
  sub: string;
  href: string;
  /** Repo file holding most of this chapter's content ("Edit this page"). */
  source: string;
  /** In-page sections listed under the active chapter in the sidebar. */
  sections: { id: string; label: string }[];
}

export const OBVIOUS_URL =
  'https://obvious.ai/?utm_source=pq.info&utm_medium=referral&utm_campaign=pq_field_guide&utm_content=logo';

export const REPO_URL = 'https://github.com/obvious-labs/pq-info';
export const editUrl = (path: string) => `${REPO_URL}/edit/main/${path}`;

export const chapters: Chapter[] = [
  {
    screen: 'priority', num: '01', title: 'Priorities', sub: 'What to migrate first', href: '/', source: 'src/pages/index.astro',
    sections: [
      { id: 'principles', label: 'Three principles' },
      { id: 'migration-order', label: 'What to migrate first' },
    ],
  },
  {
    screen: 'checklist', num: '02', title: 'Checklist', sub: 'Twelve changes, scored', href: '/checklist/', source: 'src/data/checklist.ts',
    sections: [
      { id: 'phase-a', label: 'A · Transit key exchange' },
      { id: 'phase-b', label: 'B · Tokens & signatures' },
      { id: 'phase-c', label: 'C · At-rest & CI gates' },
    ],
  },
  // systems lists its blueprints through the SystemsToc island instead
  { screen: 'systems', num: '03', title: 'Systems', sub: 'Copy-ready configurations', href: '/systems/', source: 'src/data/systems.ts', sections: [] },
  {
    screen: 'audit', num: '04', title: 'Audit & Agents', sub: 'Check live endpoints', href: '/audit/', source: 'src/pages/audit.astro',
    sections: [
      { id: 'probes', label: 'Endpoint probes' },
      { id: 'agent-prompts', label: 'Coding-agent prompts' },
    ],
  },
  { screen: 'compromise', num: '05', title: 'Compromise Vectors', sub: 'How failures play out', href: '/compromise/', source: 'src/data/vectors.ts', sections: [] },
];

export interface Utility {
  id: UtilityId;
  title: string;
  sub: string;
  href: string;
  source: string;
}

/** Standalone tools, listed in their own sidebar section. */
export const utilities: Utility[] = [
  { id: 'ssl-check', title: 'SSL Check', sub: 'Test a live hostname', href: '/ssl-check/', source: 'src/pages/ssl-check.astro' },
  { id: 'badges', title: 'Badges', sub: 'PQ-ready marks to embed', href: '/badges/', source: 'src/pages/badges.astro' },
];
