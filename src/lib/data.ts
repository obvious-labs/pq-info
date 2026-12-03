// Loads the Markdown collections in src/content/ and shapes them for the pages.
// Build-time only: islands receive the results as props.
import { getCollection } from 'astro:content';
import type { AgentPrompt, CodeSample, Deadline, Phase, Priority, SystemBlueprint, Vector, VectorCard } from '../data/types';
import { blocks, inline, parseBody, prose } from './markdown';

const byOrder = <T extends { data: { order: number } }>(a: T, b: T) => a.data.order - b.data.order;
const pad = (n: number) => String(n).padStart(2, '0');

function need<T>(value: T | null | undefined, what: string, id: string): T {
  if (value === null || value === undefined || value === '') throw new Error(`src/content: ${id} is missing ${what}`);
  return value;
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
  return phases.map((p) => ({
    id: `phase-${p.id}`,
    title: p.data.title,
    tone: p.data.tone,
    note: (p.body ?? '').trim(),
    items: items
      .filter((it) => it.data.phase === p.id)
      .map((it) => {
        const parsed = parseBody(it.body ?? '');
        return {
          id: it.id,
          title: it.data.title,
          descHtml: prose(need(parsed.intro, 'a description', `checklist/${it.id}`)),
          cmd: parsed.code,
          owner: it.data.owner,
          group: it.data.group,
          core: it.data.core,
        };
      }),
  }));
}

/** Checklist item ids in display order (the sidebar readiness meter needs only these). */
export async function getChecklistIds(): Promise<string[]> {
  return (await getPhases()).flatMap((p) => p.items.map((i) => i.id));
}

export async function getSystems(): Promise<SystemBlueprint[]> {
  return (await getCollection('systems')).sort(byOrder).map((e) => {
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
      leadHtml: prose(lead),
      introHtml: blocks(rest.join('\n\n')),
      code: { label: e.data.codeLabel, text: need(parsed.code, 'a code block', `systems/${e.id}`) },
      explainHtml: blocks(parsed.after),
      notes: parsed.sections.map((s) => ({ heading: s.heading, tone: s.tone, bodyHtml: prose(s.body) })),
    };
  });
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
  return (await getCollection('probes')).sort(byOrder).map((e, i) => ({
    label: `${i + 1}. ${e.data.label}`,
    code: need(parseBody(e.body ?? '').code, 'a code block', `probes/${e.id}`),
  }));
}

export async function getPrompts(): Promise<AgentPrompt[]> {
  return (await getCollection('prompts')).sort(byOrder).map((e, i) => {
    const parsed = parseBody(e.body ?? '');
    return {
      title: `${pad(i + 1)} · ${e.data.title}`,
      descHtml: prose(need(parsed.intro, 'a description', `prompts/${e.id}`)),
      label: e.data.label,
      code: need(parsed.code, 'a prompt in a code block', `prompts/${e.id}`),
    };
  });
}
