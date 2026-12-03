// The agent skills as one archive. Sources: src/skills/ plus references
// generated from the guide content (see skillFiles in src/lib/agent-docs.ts).
import type { APIRoute } from 'astro';
import { strToU8, zipSync, type Zippable } from 'fflate';
import { skillFiles } from '../../lib/agent-docs';

export const GET: APIRoute = async () => {
  const entries: Zippable = {};
  // a fixed timestamp keeps the archive identical between builds of the same content
  for (const [path, text] of Object.entries(await skillFiles())) entries[path] = [strToU8(text), { mtime: new Date('2026-01-01T00:00:00Z') }];
  return new Response(zipSync(entries, { level: 9 }), { headers: { 'content-type': 'application/zip' } });
};
