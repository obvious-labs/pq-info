// What the MCP server at /mcp serves (functions/mcp.js): the pages, the
// systems, the audit prompts and the skills with their file digests. The
// function reads the files themselves from the built site, so this manifest
// and the files always come from the same build.
import { createHash } from 'node:crypto';
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { parse } from 'yaml';
import { SITE, getDocs, mdUrl, skillFiles } from '../../lib/agent-docs';
import { parseBody } from '../../lib/markdown';

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const GET: APIRoute = async () => {
  const docs = (await getDocs()).map((d) => ({ path: d.path, uri: mdUrl(d.path), page: SITE + d.page, title: d.title, summary: d.summary, group: d.group }));

  const systems = (await getCollection('systems'))
    .sort((a, b) => a.data.order - b.data.order)
    .map((s) => ({ id: s.id, label: s.data.label, priority: s.data.pri, title: s.data.seoTitle, description: s.data.description }));

  const prompts = (await getCollection('prompts'))
    .sort((a, b) => a.data.order - b.data.order)
    .map((p) => {
      const parsed = parseBody(p.body ?? '');
      if (!parsed.code) throw new Error(`src/content/prompts/${p.id}.md has no prompt code block`);
      return { name: slug(p.data.title), title: p.data.title, description: parsed.intro, text: parsed.code };
    });

  const files = await skillFiles();
  const skills = Object.keys(files)
    .filter((path) => /^[^/]+\/SKILL\.md$/.test(path))
    .map((skillPath) => {
      const dir = skillPath.split('/')[0];
      const front = files[skillPath].match(/^---\n([\s\S]*?)\n---/)?.[1];
      const frontmatter = front ? parse(front) : null;
      if (!frontmatter?.name || !frontmatter?.description) throw new Error(`${skillPath} needs name and description in its frontmatter`);
      if (frontmatter.name !== dir) throw new Error(`${skillPath}: name must equal the folder name`);
      return {
        name: dir,
        frontmatter,
        files: Object.entries(files)
          .filter(([path]) => path.startsWith(dir + '/'))
          .map(([path, text]) => {
            const bytes = Buffer.from(text, 'utf8');
            return { path: path.slice(dir.length + 1), digest: 'sha256:' + createHash('sha256').update(bytes).digest('hex'), size: bytes.length };
          })
          .sort((a, b) => (a.path === 'SKILL.md' ? -1 : b.path === 'SKILL.md' ? 1 : a.path.localeCompare(b.path))),
      };
    });

  return new Response(JSON.stringify({ docs, systems, prompts, skills }), { headers: { 'content-type': 'application/json; charset=utf-8' } });
};
