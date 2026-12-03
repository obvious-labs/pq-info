// Agent Skills discovery index (https://github.com/cloudflare/agent-skills-discovery-rfc).
// Each SKILL.md is served under /skills/; its references resolve relative to it.
import { createHash } from 'node:crypto';
import type { APIRoute } from 'astro';
import { skillFiles } from '../../../lib/agent-docs';

export const GET: APIRoute = async () => {
  const files = await skillFiles();
  const skills = Object.entries(files)
    .filter(([path]) => /^[^/]+\/SKILL\.md$/.test(path))
    .map(([path, text]) => {
      const front = text.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? '';
      const field = (k: string) => front.match(new RegExp(`^${k}:\\s*(.+)$`, 'm'))?.[1].trim() ?? '';
      return {
        name: field('name'),
        type: 'skill-md',
        description: field('description'),
        url: `/skills/${path}`,
        digest: 'sha256:' + createHash('sha256').update(text).digest('hex'),
      };
    });
  const index = { $schema: 'https://schemas.agentskills.io/discovery/0.2.0/schema.json', skills };
  return new Response(JSON.stringify(index, null, 2) + '\n', { headers: { 'content-type': 'application/json' } });
};
