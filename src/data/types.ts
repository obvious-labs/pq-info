export type Tone = 'urgent' | 'warn' | 'safe' | null;

export const toneClass = (t: Tone) => (t ? 'text-' + t : '');
export const dotClass = (t: Tone) => (t ? 'dot dot-' + t : 'dot dot-neutral');

// Shapes the pages and islands render. Built from src/content/ by src/lib/data.ts.
// Fields ending in "Html" are rendered from Markdown at build time.

export interface Priority {
  role: 'Infra' | 'Backend' | 'Client' | 'Security';
  pri: string;
  tone: Tone;
  title: string;
  descHtml: string;
  deltaHtml: string;
  meta: string;
  link: { href: string; label: string };
}

export interface GuideLink {
  /** Where it leads, e.g. "Systems". */
  kind: string;
  label: string;
  href: string;
}

export interface CheckItem {
  /** File name in src/content/checklist/. Saved progress is keyed by it. */
  id: string;
  title: string;
  descHtml: string;
  cmd: string | null;
  /** The command, syntax-highlighted. */
  cmdHtml: string | null;
  /** Other parts of the guide that cover this item. */
  guides: GuideLink[];
  owner: string;
  group: 'base' | 'hndl' | 'auth';
  /** P0/P1 work: the items to finish first. */
  core: boolean;
}

export interface Phase {
  id: string;
  title: string;
  tone: Tone;
  note: string;
  items: CheckItem[];
}

export interface SystemNote {
  heading: string;
  tone: Tone;
  bodyHtml: string;
}

export interface SystemBlueprint {
  id: string;
  num: string;
  label: string;
  pri: string;
  tone: Tone;
  kicker: string;
  titleHtml: string;
  /** The title without Markdown, for headings outside the page and structured data. */
  titleText: string;
  seoTitle: string;
  description: string;
  /** The source file's last commit date (YYYY-MM-DD). */
  modified: string;
  /** First paragraph, shown large. */
  leadHtml: string;
  /** Remaining intro paragraphs before the code. */
  introHtml: string;
  /** The sample: one tab per system when the file has several code blocks. */
  code: { label: string; tabs: CodeTab[] };
  /** Walk-through of the code sample. */
  explainHtml: string;
  notes: SystemNote[];
}

export interface VectorCard {
  kicker: string | null;
  heading: string;
  tone: Tone;
  bodyHtml: string;
}

export interface Vector {
  id: string;
  tag: string;
  tone: Tone;
  title: string;
  sub: string;
  kicker: string;
  headline: string;
  introHtml: string;
  steps: VectorCard[];
  notes: VectorCard[];
}

export interface Deadline {
  id: string;
  title: string;
  who: string;
  sourced: 'primary' | 'reported';
  source: { label: string; href: string };
  introHtml: string;
  dates: { when: string; whatHtml: string }[];
}

export interface CodeSample {
  label: string;
  code: string;
  /** The code, syntax-highlighted. */
  html: string;
}

export interface AgentPrompt extends CodeSample {
  title: string;
  descHtml: string;
}

export interface CodeTab {
  /** Tab name; null when the sample is a single block. */
  name: string | null;
  code: string;
  /** The code, syntax-highlighted. */
  html: string;
}
