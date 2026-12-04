// Markdown editions of the guide for agents and other programs: one document
// per page (served at <page>.md), llms.txt, llms-full.txt and the skill
// archive. Built from the same src/content/ files as the HTML pages.
import { getCollection } from 'astro:content';
import { parseBody } from './markdown';

export const SITE = 'https://pq.info';

export interface Doc {
  /** Path without extension: "index", "checklist", "systems/tls". Served at /<path>.md */
  path: string;
  /** The HTML page this document mirrors. */
  page: string;
  title: string;
  /** One line for llms.txt. */
  summary: string;
  group: 'Guide' | 'Systems' | 'Tools';
  /** Markdown body, starting below the title. */
  body: string;
}

const byOrder = <T extends { data: { order: number } }>(a: T, b: T) => a.data.order - b.data.order;
const pad = (n: number) => String(n).padStart(2, '0');

export const mdUrl = (path: string) => `${SITE}/${path}.md`;

/** A site link as agents should follow it: the Markdown edition of the page. */
function mdHref(href: string): string {
  if (!href.startsWith('/')) return href;
  const [path, hash] = href.split('#');
  const page = path.replace(/^\/|\/$/g, '');
  if (page === 'systems' && hash && hash !== 'blueprints') return mdUrl(`systems/${hash}`);
  if (page.startsWith('api/')) return SITE + href;
  return mdUrl(page || 'index') + (hash && page === 'compromise' ? `#${hash}` : '');
}

/** Content-file Markdown to plain Markdown: no tone tags, absolute links. */
function clean(src: string, opts: { demote?: boolean } = {}): string {
  let fence = false;
  return src
    .split('\n')
    .map((line) => {
      if (/^`{3,}/.test(line)) {
        fence = !fence;
        // a tab of a multi-system sample: name it, then a plain fence
        const t = line.match(/^(`{3,}[\w-]*)\s+title="([^"]*)"/);
        return t ? `**${t[2]}**\n\n${t[1]}` : line;
      }
      if (fence) return line;
      let l = line.replace(/^(#{2,3}\s+.*?)\s*\{(urgent|warn|safe)\}\s*$/, '$1').replace(/^(#{2,3}\s+.*?) :: /, '$1: ');
      if (opts.demote) l = l.replace(/^(#{2,3})\s/, '#$1 ');
      return l.replace(/\]\((\/[^)\s]*)\)/g, (_, href: string) => `](${mdHref(href)})`);
    })
    .join('\n')
    .trim();
}

const fenced = (code: string, lang: string | null) => '```' + (lang ?? '') + '\n' + code + '\n```';

async function reviewed(): Promise<string> {
  const update = (await getCollection('home')).find((e) => e.id === 'update');
  return (update?.data.note ?? '').replace(/^Last reviewed\s+/i, '');
}

const guideRefs: Record<string, [string, string]> = {
  'audit/probes': ['Endpoint probes', mdUrl('audit')],
  'audit/prompts': ['Coding-agent prompts', mdUrl('audit')],
  deadlines: ['Deadlines', mdUrl('deadlines')],
  'ssl-check': ['SSL Check API', mdUrl('ssl-check')],
};

export async function getDocs(): Promise<Doc[]> {
  const [home, priorities, phases, checklist, systems, vectors, deadlines, probes, prompts] = await Promise.all([
    getCollection('home'),
    getCollection('priorities'),
    getCollection('phases'),
    getCollection('checklist'),
    getCollection('systems'),
    getCollection('vectors'),
    getCollection('deadlines'),
    getCollection('probes'),
    getCollection('prompts'),
  ]);
  for (const c of [home, priorities, phases, checklist, systems, vectors, deadlines, probes, prompts]) c.sort(byOrder);
  const docs: Doc[] = [];
  const systemLabel = new Map(systems.map((s) => [s.id, s.data.label]));
  const vectorTitle = new Map(vectors.map((v) => [v.id, v.data.title]));

  // ---- home
  const section = (id: string) => home.find((e) => e.id === id)!;
  docs.push({
    path: 'index',
    page: '/',
    title: 'Post-quantum readiness field guide: priorities',
    summary: 'Principles, what changed in December 2026, the changes to make first ranked P0 to P3, common questions, and sources.',
    group: 'Guide',
    body: [
      'A guide to moving systems off RSA and elliptic-curve cryptography. Key exchange comes first, because it protects data in transit, including traffic that may be recorded now. Signatures and certificates follow; they take longer to replace. Symmetric encryption such as AES-256 does not need to change.',
      '## Principles\n\n' + clean(section('principles').body ?? '', { demote: true }),
      `## ${section('update').data.title}\n\n${section('update').data.note}.\n\n` + clean(section('update').body ?? '', { demote: true }),
      '## What to migrate first\n\n' +
        priorities
          .map(
            (p) =>
              `### ${p.data.pri} · ${p.data.title}\n\n- Owner: ${p.data.meta}\n- Change: ${p.data.delta}\n- Guide: ${mdHref(p.data.link.href)}\n\n${clean(p.body ?? '')}`,
          )
          .join('\n\n'),
      `## ${section('faq').data.title}\n\n` + clean(section('faq').body ?? '', { demote: true }),
      `## Sources\n\n${section('sources').data.note}.\n\n` + clean(section('sources').body ?? '', { demote: true }),
    ].join('\n\n'),
  });

  // ---- checklist
  let n = 0;
  docs.push({
    path: 'checklist',
    page: '/checklist/',
    title: 'Migration checklist',
    summary: 'Every change, in phases, each with an owner, a command and links to the pages that cover it.',
    group: 'Guide',
    body:
      `Start with the inventory: you cannot migrate what you have not found. Items marked core are P0/P1 work to finish first. The same list is available as JSON at ${SITE}/data/checklist.json.\n\n` +
      phases
        .map((p) => {
          const items = checklist.filter((it) => it.data.phase === p.id);
          return (
            `## ${p.data.title}\n\n${(p.body ?? '').trim()}.\n\n` +
            items
              .map((it) => {
                const parsed = parseBody(it.body ?? '');
                const guides = it.data.guides.map((ref) => {
                  const [dir, id] = ref.split('/');
                  if (guideRefs[ref]) return `[${guideRefs[ref][0]}](${guideRefs[ref][1]})`;
                  if (dir === 'systems') return `[${systemLabel.get(id)}](${mdUrl(`systems/${id}`)})`;
                  return `[${vectorTitle.get(id)}](${mdUrl('compromise')}#${id})`;
                });
                return [
                  `### ${++n}. ${it.data.title}`,
                  `- Id: \`${it.id}\`\n- Owner: ${it.data.owner}\n- Core (P0/P1): ${it.data.core ? 'yes' : 'no'}\n- Guides: ${guides.join(', ')}`,
                  clean(parsed.intro),
                  parsed.code ? fenced(parsed.code, parsed.lang) : '',
                ]
                  .filter(Boolean)
                  .join('\n\n');
              })
              .join('\n\n')
          );
        })
        .join('\n\n'),
  });

  // ---- systems
  docs.push({
    path: 'systems',
    page: '/systems/',
    title: 'System configurations',
    summary: 'Index of the per-system configuration pages.',
    group: 'Guide',
    body:
      'Configuration changes by system. Each page has a sample, a walk-through of the sample, and the caveats.\n\n' +
      systems.map((s) => `- [${s.data.label}](${mdUrl(`systems/${s.id}`)}) (${s.data.pri}): ${s.data.title.replace(/`/g, '')}`).join('\n'),
  });
  for (const s of systems) {
    docs.push({
      path: `systems/${s.id}`,
      page: `/systems/${s.id}/`,
      title: `${s.data.label}: ${s.data.title.replace(/`/g, '')}`,
      summary: `${s.data.pri}. ${s.data.kicker}.`,
      group: 'Systems',
      body: `Priority ${s.data.pri} · ${s.data.kicker}. Sample: ${s.data.codeLabel}.\n\n` + clean(s.body ?? ''),
    });
  }

  // ---- audit
  docs.push({
    path: 'audit',
    page: '/audit/',
    title: 'Audit: endpoint probes and coding-agent prompts',
    summary: 'Command-line probes for live TLS and SSH endpoints, and repository audit prompts for coding agents.',
    group: 'Guide',
    body:
      '## Live endpoint probes\n\nEach probe shows the output that means pass and the output that means fail.\n\n' +
      probes
        .map((p, i) => {
          const parsed = parseBody(p.body ?? '');
          return `### ${i + 1}. ${p.data.label}\n\n${fenced(parsed.code ?? '', parsed.lang)}`;
        })
        .join('\n\n') +
      `\n\nWithout a terminal, the SSL Check API runs the TLS test on any public hostname: ${mdUrl('ssl-check')}\n\n` +
      '## Coding-agent prompts\n\nEach prompt is written to be run by a coding agent inside the repository named.\n\n' +
      prompts
        .map((p, i) => {
          const parsed = parseBody(p.body ?? '');
          return `### ${pad(i + 1)} · ${p.data.title}\n\n${clean(parsed.intro)} Where to run it: ${p.data.label.replace(/^Paste into coding agent\s*/i, '')}.\n\n${fenced(parsed.code ?? '', 'text')}`;
        })
        .join('\n\n'),
  });

  // ---- compromise
  docs.push({
    path: 'compromise',
    page: '/compromise/',
    title: 'Compromise vectors: what breaks when a primitive fails',
    summary: 'For each primitive family: what an attacker can do if it breaks, what stays unaffected, and which change mitigates it.',
    group: 'Guide',
    body: vectors
      .map(
        (v) =>
          `<a id="${v.id}"></a>\n\n## ${pad(v.data.order)} ${v.data.title}: ${v.data.headline}\n\n${v.data.tag} · ${v.data.kicker} · ${v.data.sub}\n\n` +
          clean(v.body ?? '', { demote: true }),
      )
      .join('\n\n'),
  });

  // ---- deadlines
  docs.push({
    path: 'deadlines',
    page: '/deadlines/',
    title: 'Deadlines: dates that are already set',
    summary: 'Dates set by governments and large vendors, each with its source.',
    group: 'Guide',
    body:
      'No one has published a date by which RSA or elliptic curves will fail. These are the dates by which governments and large vendors have committed to stop relying on them. Use the earliest one that applies to you or your customers as your own.\n\n' +
      deadlines
        .map(
          (d) =>
            `<a id="${d.id}"></a>\n\n## ${d.data.title}\n\n${d.data.who}\n\n${clean(d.body ?? '', { demote: true })}\n\n` +
            (d.data.sourced === 'primary' ? 'Source: ' : 'As reported in secondary coverage; confirm against: ') +
            `[${d.data.source.label}](${d.data.source.href})`,
        )
        .join('\n\n'),
  });

  // ---- tools
  docs.push({
    path: 'ssl-check',
    page: '/ssl-check/',
    title: 'SSL Check API',
    summary: 'JSON API that reports whether a public hostname supports hybrid ML-KEM key exchange, with certificate and per-endpoint details.',
    group: 'Tools',
    body: sslCheckDoc,
  });
  docs.push({
    path: 'badges',
    page: '/badges/',
    title: 'Post-quantum ready badges',
    summary: 'Badge images and embed code for sites that have moved to post-quantum key exchange.',
    group: 'Tools',
    body: badgesDoc,
  });
  docs.push({
    path: 'agents',
    page: '/agents/',
    title: 'For agents',
    summary: 'The MCP server, the skill archive, the Markdown and JSON editions of the guide, and how to use them.',
    group: 'Tools',
    body: agentsDoc(await reviewed()),
  });
  return docs;
}

const sslCheckDoc = `Checks a public hostname through the Qualys SSL Labs API and returns a normalized result. No key is needed. Cross-origin requests are not enabled; call it from a server or a command line.

\`\`\`sh
curl -s "${SITE}/api/ssl-check?domain=example.com"
\`\`\`

## Request

\`GET ${SITE}/api/ssl-check?domain=<hostname>\`

\`domain\` is a bare public hostname. A scheme or path is stripped. An invalid hostname returns HTTP 400.

## Response

The \`status\` field says which of three shapes you have.

**\`scanning\`**: a scan has started and is not finished. Wait about 6 seconds and send the same request again. A fresh scan can take a minute or more; give up after about five.

\`\`\`json
{ "status": "scanning", "domain": "example.com" }
\`\`\`

**\`error\`**: the hostname did not resolve, the scan failed, or the scan service is unavailable. \`error\` is a message for a person.

\`\`\`json
{ "status": "error", "error": "Hostname could not be resolved: example.invalid" }
\`\`\`

**\`ready\`**: the result. The values below are an example.

\`\`\`json
{
  "status": "ready",
  "domain": "example.com",
  "pq": true,
  "pqPartial": false,
  "pqGroups": ["X25519MLKEM768"],
  "grade": "A",
  "endpoints": [
    { "ip": "203.0.113.10", "grade": "A", "pq": ["X25519MLKEM768"], "classical": ["x25519", "secp256r1"], "tls": ["TLS 1.2", "TLS 1.3"], "note": null }
  ],
  "cert": {
    "issuedBy": "Example CA", "subject": "example.com",
    "validFrom": "2026-11-01T00:00:00.000Z", "validTo": "2027-01-30T00:00:00.000Z", "daysLeft": 58,
    "altNames": 2, "keyAlg": "EC", "keySize": 256, "sigAlg": "SHA256withECDSA"
  }
}
\`\`\`

| Field | Meaning |
|-------|---------|
| \`pq\` | At least one endpoint supports a post-quantum (ML-KEM) key exchange group. |
| \`pqPartial\` | Some tested endpoints support one and some do not. Treat as a failure to fix. |
| \`pqGroups\` | The post-quantum groups seen across all endpoints. |
| \`grade\` | The lowest-ranked SSL Labs grade among endpoints, or \`null\`. It measures general TLS configuration, not post-quantum readiness. |
| \`endpoints[]\` | One entry per IP address: its groups (\`pq\`, \`classical\`), TLS versions, grade and any scanner note. |
| \`cert\` | The leaf certificate. An RSA or EC key here is expected today and does not make key exchange unsafe; see ${mdUrl('systems/pki')}. |

## Limits

- Ready results are cached for 30 minutes.
- Supported groups are what the server accepts, not what any one client negotiates. To see a negotiated group, run the probes in ${mdUrl('audit')}.
- Only public hostnames on port 443. For internal endpoints, SSH, or databases, use the probes.
- Scans are run by SSL Labs and count against a shared budget. Check hostnames you have a reason to check, one at a time.`;

const badgesDoc = `Badges for sites and projects that have moved to post-quantum key exchange. Displaying one is a claim the site makes about its own systems; pq.info does not test, verify or certify it. A reasonable bar: the public hostnames negotiate hybrid post-quantum key exchange and the checklist has been worked through.

| Badge | Size | Light | Dark |
|-------|------|-------|------|
| Strip | 264×32 | ${SITE}/badges/pq-ready-strip.svg | ${SITE}/badges/pq-ready-strip-dark.svg |
| Seal | 128×128 | ${SITE}/badges/pq-ready-seal.svg | ${SITE}/badges/pq-ready-seal-dark.svg |
| Card | 276×80 | ${SITE}/badges/pq-ready-card.svg | ${SITE}/badges/pq-ready-card-dark.svg |

\`\`\`html
<a href="${SITE}/">
  <img src="${SITE}/badges/pq-ready-strip.svg" alt="Post-quantum ready" width="264" height="32" />
</a>
\`\`\`

\`\`\`markdown
[![Post-quantum ready](${SITE}/badges/pq-ready-strip.svg)](${SITE}/)
\`\`\``;

const agentsDoc = (reviewedOn: string) => `Everything on pq.info is available without a browser. Content last reviewed ${reviewedOn}.

## MCP server

${SITE}/mcp is a remote MCP server (Streamable HTTP, no key). It speaks protocol revision 2026-07-28 and the earlier revisions that start with \`initialize\`.

- Tools: \`search_guide\` (answer a question from the guide), \`get_system_config\` (the configuration for one system), \`get_checklist\` (the checklist, filtered by phase, owner or core items), \`get_page\` (any page as Markdown) and \`check_host\` (whether a public hostname negotiates hybrid ML-KEM key exchange).
- Prompts: the coding-agent audit prompts from ${mdUrl('audit')}.
- Resources: every page's Markdown edition and the checklist JSON.
- Skills: the three skills below, as \`skill://pq-inventory/SKILL.md\`, \`skill://pq-migrate/SKILL.md\` and \`skill://pq-verify/SKILL.md\`, through the MCP Skills extension (\`io.modelcontextprotocol/skills\`).

Claude Code: \`claude mcp add --transport http pq-info ${SITE}/mcp\`. Other clients take the URL ${SITE}/mcp as a remote (HTTP) server.

## Read the guide

- ${SITE}/llms.txt: index of every page, with a one-line summary of each.
- ${SITE}/llms-full.txt: the whole guide in one Markdown file.
- Any page as Markdown: the address is the page's path with \`.md\` on the end (\`/checklist/\` is \`/checklist.md\`, the home page is \`/index.md\`). Each system has its own file, for example ${mdUrl('systems/tls')}.
- Content negotiation: request any page with \`Accept: text/markdown\` and you get its Markdown edition instead of HTML.
- ${SITE}/.well-known/search?q=<query>: search the guide with keywords or a question. It returns the most relevant sections as Markdown.
- ${SITE}/data/checklist.json: the checklist as data, with stable item ids.

The HTML pages carry the same text. Each system has its own page, such as ${SITE}/systems/ssh/.

The endpoints are described in ${SITE}/openapi.json and listed in ${SITE}/.well-known/api-catalog.

## Skills

${SITE}/downloads/pq-readiness-skills.zip holds three agent skills in the Agent Skills format (a folder with a \`SKILL.md\` and a \`references/\` folder):

- \`pq-inventory\`: find every use of RSA and elliptic-curve cryptography in a repository and report it as a cryptographic bill of materials.
- \`pq-migrate\`: plan and make the changes in priority order, using the checklist and the per-system configurations.
- \`pq-verify\`: confirm what live endpoints negotiate and catch regressions.

Unzip it into the skills directory your agent reads (for Claude Code, \`.claude/skills/\` in a project or \`~/.claude/skills/\`). The individual files are also served on their own, starting at ${SITE}/skills/README.md, and listed with their digests in ${SITE}/.well-known/agent-skills/index.json.

## Check a hostname

${mdUrl('ssl-check')} documents a JSON API that reports whether a public hostname supports hybrid ML-KEM key exchange.

## Using this guide well

- Version numbers and identifiers here were checked against each project's own documentation on the review date above. They move quickly; confirm a version against the vendor's release notes before you depend on it.
- Dates in ${mdUrl('deadlines')} are marked as read from the issuing body's own page or as reported in secondary coverage.
- The guide recommends hybrid schemes with a classical fallback. Removing the fallback is a separate, deliberate step.
- Corrections are welcome at https://github.com/obvious-labs/pq-info.
- The content is licensed under CC BY 4.0: reuse it with credit to pq.info. The code is MIT. See https://github.com/obvious-labs/pq-info/blob/main/LICENSE-CONTENT.`;

/** One page as a complete Markdown document. */
export function render(doc: Doc): string {
  return `# ${doc.title}\n\n> ${doc.summary}\n>\n> Web page: ${SITE}${doc.page} · Index of all pages: ${SITE}/llms.txt\n\n${doc.body}\n`;
}

export async function llmsTxt(): Promise<string> {
  const docs = await getDocs();
  const list = (group: Doc['group']) =>
    docs
      .filter((d) => d.group === group)
      .map((d) => `- [${d.title}](${mdUrl(d.path)}): ${d.summary}`)
      .join('\n');
  return `# Post Quantum: readiness field guide

> A field guide for engineering teams moving off RSA and elliptic-curve cryptography: what to change first, the exact configuration for each system, how to verify it, and the dates that apply. Content last reviewed ${await reviewed()}.

Every page has a Markdown edition at its path plus \`.md\`, also served for \`Accept: text/markdown\`. The whole guide in one file is at ${SITE}/llms-full.txt. The recommendations use hybrid key exchange (\`X25519MLKEM768\` on TLS 1.3, \`mlkem768x25519-sha256\` on SSH) with a classical fallback, and leave symmetric cryptography as it is.

## Guide

${list('Guide')}

## Systems

${list('Systems')}

## Tools

${list('Tools')}
- [Checklist as JSON](${SITE}/data/checklist.json): the checklist items with ids, phases, owners, commands and guide links.
- [Agent skills](${SITE}/downloads/pq-readiness-skills.zip): zip archive of the pq-inventory, pq-migrate and pq-verify skills.
- [Search](${SITE}/.well-known/search?q=ssh): \`GET /.well-known/search?q=<query>\` returns the most relevant sections as Markdown.
- [MCP server](${SITE}/agents.md): remote MCP server at ${SITE}/mcp with search, per-system configuration, the checklist, a hostname check, the audit prompts and the skills.

## Optional

- [Whole guide in one file](${SITE}/llms-full.txt)
- [Source repository](https://github.com/obvious-labs/pq-info)
`;
}

export async function llmsFullTxt(): Promise<string> {
  const docs = await getDocs();
  return docs.map(render).join('\n---\n\n');
}

/** The checklist as data. */
export async function checklistJson() {
  const phases = (await getCollection('phases')).sort(byOrder);
  const items = (await getCollection('checklist')).sort(byOrder);
  let n = 0;
  return {
    source: `${SITE}/checklist/`,
    markdown: mdUrl('checklist'),
    reviewed: await reviewed(),
    phases: phases.map((p) => ({
      id: p.id,
      title: p.data.title,
      note: (p.body ?? '').trim(),
      items: items
        .filter((it) => it.data.phase === p.id)
        .map((it) => {
          const parsed = parseBody(it.body ?? '');
          return {
            number: ++n,
            id: it.id,
            title: it.data.title,
            owner: it.data.owner,
            core: it.data.core,
            group: it.data.group,
            description: parsed.intro,
            command: parsed.code,
            commandLanguage: parsed.code ? parsed.lang : null,
            guides: it.data.guides.map((ref) => {
              const [dir, id] = ref.split('/');
              if (guideRefs[ref]) return guideRefs[ref][1];
              return dir === 'systems' ? mdUrl(`systems/${id}`) : `${mdUrl('compromise')}#${id}`;
            }),
          };
        }),
    })),
  };
}

/** Files of the skill archive: path inside the archive -> text. */
export async function skillFiles(): Promise<Record<string, string>> {
  const docs = await getDocs();
  const doc = (path: string) => render(docs.find((d) => d.path === path)!);
  const raw = import.meta.glob('../skills/**/*.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
  const files: Record<string, string> = {};
  const on = await reviewed();
  for (const [file, text] of Object.entries(raw)) files[file.replace('../skills/', '')] = text.replace(/\{\{reviewed\}\}/g, on);

  const audit = doc('audit');
  const split = audit.indexOf('## Coding-agent prompts');
  const head = audit.slice(0, audit.indexOf('## Live endpoint probes'));
  files['pq-inventory/references/prompts.md'] = head + audit.slice(split);
  files['pq-inventory/references/checklist.md'] = doc('checklist');
  files['pq-inventory/references/compromise.md'] = doc('compromise');
  files['pq-migrate/references/priorities.md'] = doc('index');
  files['pq-migrate/references/checklist.md'] = doc('checklist');
  files['pq-migrate/references/deadlines.md'] = doc('deadlines');
  for (const d of docs.filter((d) => d.group === 'Systems')) files[`pq-migrate/references/${d.path}.md`] = render(d);
  files['pq-verify/references/probes.md'] = audit.slice(0, split).trimEnd() + '\n';
  files['pq-verify/references/ssl-check-api.md'] = doc('ssl-check');
  files['pq-verify/references/checklist.md'] = doc('checklist');
  return files;
}
