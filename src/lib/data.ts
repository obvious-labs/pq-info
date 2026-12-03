// Loads the Markdown collections in src/content/ and shapes them for the pages.
// Build-time only: islands receive the results as props.
import { lastModified } from './modified';
import { getCollection } from 'astro:content';
import type { Tone } from '../data/types';
import type { AgentPrompt, CodeSample, Deadline, GuideLink, Phase, Priority, SystemBlueprint, Vector, VectorCard } from '../data/types';
import { highlight } from './highlight';
import { blocks, inline, parseBody, prose } from './markdown';

const byOrder = <T extends { data: { order: number } }>(a: T, b: T) => a.data.order - b.data.order;
const pad = (n: number) => String(n).padStart(2, '0');

function need<T>(value: T | null | undefined, what: string, id: string): T {
  if (value === null || value === undefined || value === '') throw new Error(`src/content: ${id} is missing ${what}`);
  return value;
}

export interface HomeSection {
  title: string;
  note: string;
  /** text: the body without Markdown, for structured data */
  parts: { heading: string; tone: Tone; html: string; text: string }[];
}

/** The home page's own sections (src/content/home/). */
export async function getHome(): Promise<Record<'principles' | 'update' | 'sources' | 'faq', HomeSection>> {
  const entries = await getCollection('home');
  const one = (id: string): HomeSection => {
    const e = need(entries.find((x) => x.id === id), 'the file', `home/${id}`);
    return {
      title: e.data.title,
      note: e.data.note ?? '',
      parts: parseBody(e.body ?? '').sections.map((s) => ({ heading: s.heading, tone: s.tone, html: blocks(s.body), text: plainText(s.body) })),
    };
  };
  return { principles: one('principles'), update: one('update'), sources: one('sources'), faq: one('faq') };
}

export async function getPriorities(): Promise<Priority[]> {
  return (await getCollection('priorities')).sort(byOrder).map((e) => ({
    role: e.data.role,
    pri: e.data.pri,
    tone: e.data.tone,
    title: e.data.title,
    descHtml: prose(need(e.body, 'a description', `priorities/${e.id}`)),
    deltaHtml: inline(e.data.delta),
    meta: e.data.meta,
    link: e.data.link,
  }));
}

export async function getPhases(): Promise<Phase[]> {
  const items = (await getCollection('checklist')).sort(byOrder);
  const phases = (await getCollection('phases')).sort(byOrder);
  for (const it of items) {
    if (!phases.some((p) => p.id === it.data.phase)) throw new Error(`src/content: checklist/${it.id} names unknown phase "${it.data.phase}"`);
  }
  const guide = await guideResolver();
  return Promise.all(
    phases.map(async (p) => ({
      id: `phase-${p.id}`,
      title: p.data.title,
      tone: p.data.tone,
      note: (p.body ?? '').trim(),
      items: await Promise.all(
        items
          .filter((it) => it.data.phase === p.id)
          .map(async (it) => {
            const parsed = parseBody(it.body ?? '');
            return {
              id: it.id,
              title: it.data.title,
              descHtml: prose(need(parsed.intro, 'a description', `checklist/${it.id}`)),
              cmd: parsed.code,
              cmdHtml: parsed.code === null ? null : await highlight(parsed.code, parsed.lang),
              guides: it.data.guides.map((ref) => guide(ref, `checklist/${it.id}`)),
              owner: it.data.owner,
              group: it.data.group,
              core: it.data.core,
            };
          }),
      ),
    })),
  );
}

/** Pages a checklist item can point at besides a blueprint or a scenario. */
const fixedGuides: Record<string, GuideLink> = {
  'audit/probes': { kind: 'Audit', label: 'Endpoint probes', href: '/audit/#probes' },
  'audit/prompts': { kind: 'Audit', label: 'Coding-agent prompts', href: '/audit/#agent-prompts' },
  deadlines: { kind: 'Chapter', label: 'Deadlines', href: '/deadlines/' },
  'ssl-check': { kind: 'Utility', label: 'SSL Check', href: '/ssl-check/' },
};

/**
 * Turns a checklist item's `guides` references into links:
 * "systems/<id>", "vectors/<id>", or a key of fixedGuides.
 * An unknown reference fails the build.
 */
async function guideResolver(): Promise<(ref: string, from: string) => GuideLink> {
  const systems = new Map((await getCollection('systems')).map((e) => [e.id, e.data.label]));
  const vectors = new Map((await getCollection('vectors')).map((e) => [e.id, e.data.title]));
  return (ref, from) => {
    const [dir, id] = ref.split('/');
    if (fixedGuides[ref]) return fixedGuides[ref];
    if (dir === 'systems' && systems.has(id)) return { kind: 'Systems', label: systems.get(id)!, href: `/systems/${id}/` };
    if (dir === 'vectors' && vectors.has(id)) return { kind: 'Compromise', label: vectors.get(id)!, href: `/compromise/#${id}` };
    throw new Error(`src/content: ${from} names unknown guide "${ref}"`);
  };
}

/** Checklist item ids in display order (the sidebar readiness meter needs only these). */
export async function getChecklistIds(): Promise<string[]> {
  return (await getPhases()).flatMap((p) => p.items.map((i) => i.id));
}

export async function getSystems(): Promise<SystemBlueprint[]> {
  const entries = (await getCollection('systems')).sort(byOrder);
  return Promise.all(entries.map(async (e) => {
    const parsed = parseBody(e.body ?? '');
    const [lead, ...rest] = need(parsed.intro, 'a lead paragraph', `systems/${e.id}`).split(/\n{2,}/);
    return {
      id: e.id,
      num: pad(e.data.order),
      label: e.data.label,
      pri: e.data.pri,
      tone: e.data.tone,
      kicker: `${e.data.pri} · ${e.data.kicker}`,
      titleHtml: inline(e.data.title),
      titleText: e.data.title.replace(/`/g, ''),
      seoTitle: e.data.seoTitle,
      description: e.data.description,
      modified: lastModified(`src/content/systems/${e.id}.md`),
      leadHtml: prose(lead),
      introHtml: blocks(rest.join('\n\n')),
      code: {
        label: e.data.codeLabel,
        tabs: await Promise.all(
          need(parsed.codes.length ? parsed.codes : null, 'a code block', `systems/${e.id}`).map(async (c) => {
            if (parsed.codes.length > 1 && !c.title) throw new Error(`src/content: systems/${e.id} has several code blocks; each needs title="…"`);
            return { name: parsed.codes.length > 1 ? c.title : null, code: c.code, html: await highlight(c.code, c.lang) };
          }),
        ),
      },
      explainHtml: blocks(parsed.after),
      notes: parsed.sections.map((s) => ({ heading: s.heading, tone: s.tone, bodyHtml: prose(s.body) })),
    };
  }));
}

export async function getVectors(): Promise<Vector[]> {
  return (await getCollection('vectors')).sort(byOrder).map((e) => {
    const parsed = parseBody(e.body ?? '');
    const card = (s: (typeof parsed.sections)[number]): VectorCard => {
      const [kicker, heading] = s.heading.includes(' :: ') ? s.heading.split(' :: ', 2) : [null, s.heading];
      return { kicker, heading, tone: s.tone, bodyHtml: prose(s.body) };
    };
    return {
      id: e.id,
      tag: e.data.tag,
      tone: e.data.tone,
      title: `${pad(e.data.order)} ${e.data.title}`,
      sub: e.data.sub,
      kicker: `Scenario ${pad(e.data.order)} · ${e.data.kicker}`,
      headline: e.data.headline,
      introHtml: prose(need(parsed.intro, 'an intro paragraph', `vectors/${e.id}`)),
      steps: parsed.sections.filter((s) => s.level === 2).map(card),
      notes: parsed.sections.filter((s) => s.level === 3).map(card),
    };
  });
}

export async function getDeadlines(): Promise<Deadline[]> {
  return (await getCollection('deadlines')).sort(byOrder).map((e) => {
    const parsed = parseBody(e.body ?? '');
    return {
      id: e.id,
      title: e.data.title,
      who: e.data.who,
      sourced: e.data.sourced,
      source: e.data.source,
      introHtml: prose(parsed.intro),
      dates: parsed.sections.map((s) => ({ when: s.heading, whatHtml: prose(s.body) })),
    };
  });
}

export async function getProbes(): Promise<CodeSample[]> {
  const entries = (await getCollection('probes')).sort(byOrder);
  return Promise.all(entries.map(async (e, i) => {
    const parsed = parseBody(e.body ?? '');
    const code = need(parsed.code, 'a code block', `probes/${e.id}`);
    return { label: `${i + 1}. ${e.data.label}`, code, html: await highlight(code, parsed.lang) };
  }));
}

export async function getPrompts(): Promise<AgentPrompt[]> {
  const entries = (await getCollection('prompts')).sort(byOrder);
  return Promise.all(entries.map(async (e, i) => {
    const parsed = parseBody(e.body ?? '');
    const code = need(parsed.code, 'a prompt in a code block', `prompts/${e.id}`);
    return {
      title: `${pad(i + 1)} · ${e.data.title}`,
      descHtml: prose(need(parsed.intro, 'a description', `prompts/${e.id}`)),
      label: e.data.label,
      code,
      html: await highlight(code, parsed.lang),
    };
  }));
}

/** Markdown prose as plain text, for structured data. */
function plainText(md: string): string {
  return md
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[`*_]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}
