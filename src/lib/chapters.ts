export type Screen = 'priority' | 'checklist' | 'systems' | 'audit' | 'compromise' | 'deadlines';
export type UtilityId = 'ssl-check' | 'badges';
export type AgentPageId = 'agents';
export type PageId = Screen | UtilityId | AgentPageId;

export interface Chapter {
  screen: Screen;
  num: string;
  title: string;
  /** one line, for the table of contents on the home page */
  blurb: string;
  href: string;
  /** Repo file holding most of this chapter's content ("Edit this page"). */
  source: string;
  /** In-page sections listed under the active chapter in the sidebar. */
  sections: { id: string; label: string }[];
}

export const OBVIOUS_URL =
  'https://obvious.ai/?utm_source=pq.info&utm_medium=referral&utm_campaign=pq_field_guide&utm_content=logo';

/** The "Authored by" credit in the sidebar. */
export const OBVIOUS_AUTHOR_URL =
  'https://obvious.ai/?utm_source=pq.info&utm_medium=referral&utm_campaign=pq_field_guide&utm_content=authored_by';

export const REPO_URL = 'https://github.com/obvious-labs/pq-info';
/** Files open in GitHub's editor; content folders open as a file list. */
export const editUrl = (path: string) => `${REPO_URL}/${path.endsWith('/') ? 'tree' : 'edit'}/main/${path}`;

export const chapters: Chapter[] = [
  {
    screen: 'priority', blurb: 'What to change first, ranked P0 to P3', num: '01', title: 'Priorities', href: '/', source: 'src/pages/index.astro',
    sections: [
      { id: 'principles', label: 'Principles' },
      { id: 'december-2026', label: 'December 2026 update' },
      { id: 'migration-order', label: 'What to migrate first' },
      { id: 'sources', label: 'Sources' },
    ],
  },
  {
    screen: 'checklist', blurb: 'Every change in phases, with progress saved on this device', num: '02', title: 'Checklist', href: '/checklist/', source: 'src/content/checklist/',
    sections: [
      { id: 'phase-a', label: 'A · Inventory' },
      { id: 'phase-b', label: 'B · Transit key exchange' },
      { id: 'phase-c', label: 'C · Public-key-encrypted data' },
      { id: 'phase-d', label: 'D · Tokens, signatures & certificates' },
      { id: 'phase-e', label: 'E · Baseline & regression gates' },
    ],
  },
  // systems lists its blueprints through the SystemsToc island instead
  { screen: 'systems', blurb: 'Configuration for proxies, load balancers, SSH, runtimes and PKI', num: '03', title: 'Systems', href: '/systems/', source: 'src/content/systems/', sections: [] },
  {
    screen: 'audit', blurb: 'Probes for live endpoints and prompts for coding agents', num: '04', title: 'Audit & Agents', href: '/audit/', source: 'src/pages/audit.astro',
    sections: [
      { id: 'probes', label: 'Endpoint probes' },
      { id: 'agent-prompts', label: 'Coding-agent prompts' },
    ],
  },
  { screen: 'compromise', blurb: 'What would break if each family of algorithms failed', num: '05', title: 'Compromise Vectors', href: '/compromise/', source: 'src/content/vectors/', sections: [] }, // sections come from the content files
  // deadlines lists its sections from the content files (see pages/deadlines.astro)
  { screen: 'deadlines', blurb: 'Dates set by governments and large vendors', num: '06', title: 'Deadlines', href: '/deadlines/', source: 'src/content/deadlines/', sections: [] },
];

export interface Utility {
  id: UtilityId | AgentPageId;
  title: string;
  href: string;
  source: string;
  blurb: string;
}

/** Standalone tools, listed in their own sidebar section. */
export const utilities: Utility[] = [
  { id: 'ssl-check', blurb: 'Test a hostname for post-quantum key exchange', title: 'SSL Check', href: '/ssl-check/', source: 'src/pages/ssl-check.astro' },
  { id: 'badges', blurb: 'Post-quantum ready badges with embed code', title: 'Badges', href: '/badges/', source: 'src/pages/badges.astro' },
];

/** Pages for agents and other programs, in their own sidebar section. */
export const agentPages: Utility[] = [
  { id: 'agents', blurb: 'Agent skills and Markdown editions of the guide', title: 'Skills & Markdown', href: '/agents/', source: 'src/pages/agents.astro' },
];

/** Every page in reading order: the chapters, then the utilities and agent pages. */
export const pageOrder = [
  ...chapters.map((c) => ({ id: c.screen as PageId, title: `${c.num} ${c.title}`, href: c.href })),
  ...[...utilities, ...agentPages].map((u) => ({ id: u.id as PageId, title: u.title, href: u.href })),
];
