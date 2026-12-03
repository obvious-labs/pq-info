// Guide content lives in src/content/ as Markdown: front matter for the fields,
// body for the prose and code. See README.md for the conventions each
// collection uses. src/lib/data.ts turns entries into what the pages render.
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const tone = z.enum(['urgent', 'warn', 'safe']).nullish().transform((t) => t ?? null);
const md = (dir: string) => glob({ pattern: '*.md', base: `./src/content/${dir}` });

export const collections = {
  home: defineCollection({
    loader: md('home'),
    schema: z.object({ order: z.number(), title: z.string(), note: z.string().optional() }),
  }),
  priorities: defineCollection({
    loader: md('priorities'),
    schema: z.object({
      order: z.number(),
      title: z.string(),
      pri: z.string(),
      tone,
      role: z.enum(['Infra', 'Backend', 'Client', 'Security']),
      meta: z.string(),
      delta: z.string(),
      link: z.object({ href: z.string(), label: z.string() }),
    }),
  }),
  phases: defineCollection({
    loader: md('phases'),
    schema: z.object({ order: z.number(), title: z.string(), tone }),
  }),
  checklist: defineCollection({
    loader: md('checklist'),
    schema: z.object({
      phase: z.string(),
      order: z.number(),
      title: z.string(),
      owner: z.string(),
      group: z.enum(['base', 'hndl', 'auth']),
      core: z.boolean().default(false),
      /** Related pages: "systems/<id>", "vectors/<id>", "audit/probes", "audit/prompts", "deadlines", "ssl-check". */
      guides: z.array(z.string()).min(1),
    }),
  }),
  systems: defineCollection({
    loader: md('systems'),
    schema: z.object({
      order: z.number(),
      label: z.string(),
      pri: z.string(),
      tone,
      kicker: z.string(),
      title: z.string(),
      codeLabel: z.string(),
      /** the page's <title>, written for search: what someone would type */
      seoTitle: z.string().max(70),
      /** the meta description: one or two sentences, under 160 characters */
      description: z.string().max(170),
    }),
  }),
  vectors: defineCollection({
    loader: md('vectors'),
    schema: z.object({
      order: z.number(),
      tag: z.string(),
      tone,
      title: z.string(),
      sub: z.string(),
      kicker: z.string(),
      headline: z.string(),
    }),
  }),
  deadlines: defineCollection({
    loader: md('deadlines'),
    schema: z.object({
      order: z.number(),
      title: z.string(),
      who: z.string(),
      /** "primary": read on the issuing body's own page. "reported": from secondary coverage. */
      sourced: z.enum(['primary', 'reported']),
      source: z.object({ label: z.string(), href: z.string() }),
    }),
  }),
  probes: defineCollection({
    loader: md('probes'),
    schema: z.object({ order: z.number(), label: z.string() }),
  }),
  prompts: defineCollection({
    loader: md('prompts'),
    schema: z.object({ order: z.number(), title: z.string(), label: z.string() }),
  }),
};
