export type Screen = 'priority' | 'checklist' | 'systems' | 'audit' | 'compromise';

export interface Chapter {
  screen: Screen;
  num: string;
  title: string;
  sub: string;
  href: string;
  /** In-page sections listed under the active chapter in the sidebar. */
  sections: { id: string; label: string }[];
}

export const OBVIOUS_URL =
  'https://obvious.ai/?utm_source=pq.info&utm_medium=referral&utm_campaign=pq_field_guide&utm_content=logo';

export const chapters: Chapter[] = [
  {
    screen: 'priority', num: '01', title: 'Priorities', sub: 'What to migrate first', href: '/',
    sections: [
      { id: 'principles', label: 'Three principles' },
      { id: 'migration-order', label: 'Migration order' },
    ],
  },
  {
    screen: 'checklist', num: '02', title: 'Checklist', sub: 'Twelve changes, scored', href: '/checklist/',
    sections: [
      { id: 'phase-a', label: 'A · Transit key exchange' },
      { id: 'phase-b', label: 'B · Tokens & signatures' },
      { id: 'phase-c', label: 'C · At-rest & CI gates' },
    ],
  },
  // systems lists its blueprints through the SystemsToc island instead
  { screen: 'systems', num: '03', title: 'Systems', sub: 'Copy-ready configurations', href: '/systems/', sections: [] },
  {
    screen: 'audit', num: '04', title: 'Audit & Agents', sub: 'Check live endpoints', href: '/audit/',
    sections: [
      { id: 'probes', label: 'Endpoint probes' },
      { id: 'ssl-check', label: 'Live SSL check' },
      { id: 'agent-prompts', label: 'Coding-agent prompts' },
    ],
  },
  { screen: 'compromise', num: '05', title: 'Compromise Vectors', sub: 'How failures play out', href: '/compromise/', sections: [] },
];
