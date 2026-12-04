// The pq.info MCP server: POST https://pq.info/mcp (Streamable HTTP, stateless).
//
// It serves the guide as tools, resources and prompts, and the three agent
// skills through the Skills extension (io.modelcontextprotocol/skills). It
// speaks protocol revision 2026-07-28, where every request carries its version
// in params._meta, and the earlier revisions that open with `initialize`,
// which most clients still use. It keeps no sessions.
//
// Everything it serves comes from the built site: /data/mcp.json lists the
// pages, systems, prompts and skill files (src/pages/data/mcp.json.ts), and the
// files themselves are the static .md files. check_host runs the SSL check
// (functions/_lib/ssl-labs.js); search_guide uses the search endpoint's index.
import { checkHost, normalizeHost } from './_lib/ssl-labs.js';
import { loadSections, rank, render } from './_lib/search.js';

const SITE = 'https://pq.info';
const MODERN = ['2026-07-28'];
const LEGACY = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05'];
const SKILLS = 'io.modelcontextprotocol/skills';
const SERVER_INFO = { name: 'pq-info', title: 'pq.info', version: '1.0.0', websiteUrl: `${SITE}/agents/` };
const CAPABILITIES = { tools: {}, resources: {}, prompts: {}, extensions: { [SKILLS]: { directoryRead: true } } };
// lists and reads may be cached for five minutes by anyone; the content is public
const CACHE = { ttlMs: 300000, cacheScope: 'public' };

const INSTRUCTIONS = `pq.info is a field guide for moving systems off RSA and elliptic-curve cryptography: what to change first, copy-ready configuration for each system, how to check it, and the dates that apply.

- search_guide answers a question from the guide.
- get_system_config returns the configuration and caveats for one system (TLS proxies, cloud load balancers, SSH, runtimes, databases, Kubernetes, VPNs, JWTs, PKI and more).
- get_checklist returns the migration checklist, filtered by phase, owner or priority.
- check_host tests whether a public hostname negotiates hybrid ML-KEM key exchange.

Skills, for clients that load them: skill://pq-inventory/SKILL.md finds RSA and elliptic-curve use in a codebase, skill://pq-migrate/SKILL.md makes the changes, and skill://pq-verify/SKILL.md confirms that endpoints negotiate post-quantum key exchange.

Use exact identifiers from the guide; do not invent group names, policy names or version numbers. The content is CC BY 4.0: cite pq.info.`;

const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'POST, OPTIONS',
  'access-control-allow-headers': 'content-type, accept, authorization, mcp-protocol-version, mcp-method, mcp-name, mcp-session-id, last-event-id',
  'access-control-max-age': '86400',
};

export async function onRequest({ request, env }) {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
  if (request.method !== 'POST') {
    return new Response('pq.info MCP server. Connect an MCP client to https://pq.info/mcp (Streamable HTTP). Setup: https://pq.info/agents/\n', {
      status: 405,
      headers: { ...CORS, allow: 'POST, OPTIONS', 'content-type': 'text/plain; charset=utf-8' },
    });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return reply(error(null, -32700, 'Parse error'), 400);
  }
  const ctx = { env, request, base: new URL(request.url) };

  // JSON-RPC batches, which only the 2025-03-26 revision allowed
  if (Array.isArray(body)) {
    if (!body.length) return reply(error(null, -32600, 'Invalid Request: empty batch'), 400);
    const out = (await Promise.all(body.map((m) => handle(m, ctx)))).filter(Boolean).map((r) => r.message);
    return out.length ? reply(out, 200) : new Response(null, { status: 202, headers: CORS });
  }
  const out = await handle(body, ctx);
  return out ? reply(out.message, out.status) : new Response(null, { status: 202, headers: CORS });
}

function reply(message, status) {
  return new Response(JSON.stringify(message), { status, headers: { ...CORS, 'content-type': 'application/json' } });
}

const error = (id, code, message, data) => ({ jsonrpc: '2.0', id, error: data === undefined ? { code, message } : { code, message, data } });

class RpcError extends Error {
  constructor(code, message, status = 200, data) {
    super(message);
    Object.assign(this, { code, status, data });
  }
}
const invalidParams = (message) => new RpcError(-32602, message);

/** One message in, { message, status } out, or null when nothing is returned (notifications, responses). */
async function handle(msg, ctx) {
  if (!msg || typeof msg !== 'object' || msg.jsonrpc !== '2.0') return { message: error(msg?.id ?? null, -32600, 'Invalid Request'), status: 400 };
  const isRequest = typeof msg.method === 'string' && 'id' in msg && msg.id !== null;
  if (!isRequest) {
    if (typeof msg.method === 'string' || 'result' in msg || 'error' in msg) return null;
    return { message: error(msg.id ?? null, -32600, 'Invalid Request'), status: 400 };
  }

  const params = msg.params && typeof msg.params === 'object' ? msg.params : {};
  try {
    const modern = checkVersion(msg.method, params, ctx.request.headers);
    const run = METHODS[msg.method];
    if (!run || (modern && msg.method === 'initialize')) throw new RpcError(-32601, `Method not found: ${msg.method}`, modern ? 404 : 200);
    const result = await run(params, ctx);
    return { message: { jsonrpc: '2.0', id: msg.id, result: { resultType: 'complete', ...result } }, status: 200 };
  } catch (e) {
    if (e instanceof RpcError) return { message: error(msg.id, e.code, e.message, e.data), status: e.status };
    console.error('mcp', msg.method, e);
    return { message: error(msg.id, -32603, 'Internal error'), status: 500 };
  }
}

/**
 * Revision 2026-07-28 puts the version in params._meta and mirrors it, the
 * method and the name in headers, which must match the body. Requests without
 * it are from the initialize-based revisions. Returns true for a modern request.
 */
function checkVersion(method, params, headers) {
  const version = params._meta?.['io.modelcontextprotocol/protocolVersion'];
  const header = headers.get('mcp-protocol-version');
  if (version === undefined) {
    if (header && !LEGACY.includes(header) && method !== 'initialize') {
      throw new RpcError(-32020, `Header mismatch: MCP-Protocol-Version is ${header} but the request has no io.modelcontextprotocol/protocolVersion in _meta`, 400);
    }
    return false;
  }
  if (!MODERN.includes(version)) {
    throw new RpcError(-32022, 'Unsupported protocol version', 400, { supported: [...MODERN, ...LEGACY], requested: version });
  }
  const mismatch = (what) => new RpcError(-32020, `Header mismatch: ${what}`, 400);
  if (header !== version) throw mismatch(`MCP-Protocol-Version is ${header ?? 'missing'}, _meta has ${version}`);
  if (headers.get('mcp-method') !== method) throw mismatch(`Mcp-Method is ${headers.get('mcp-method') ?? 'missing'}, the method is ${method}`);
  const named = { 'tools/call': 'name', 'prompts/get': 'name', 'resources/read': 'uri' }[method];
  if (named) {
    const raw = headers.get('mcp-name');
    if (raw === null) throw mismatch('Mcp-Name is missing');
    if (decodeHeader(raw) !== params[named]) throw mismatch(`Mcp-Name does not match params.${named}`);
  }
  return true;
}

function decodeHeader(value) {
  const m = value.match(/^=\?base64\?([A-Za-z0-9+/=]*)\?=$/);
  if (!m) return value;
  try {
    return new TextDecoder().decode(Uint8Array.from(atob(m[1]), (c) => c.charCodeAt(0)));
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------- the content

let manifestPromise = null;

/** /data/mcp.json, fetched once per isolate. */
async function manifest(ctx) {
  manifestPromise ??= asset(ctx, '/data/mcp.json').then(JSON.parse);
  try {
    return await manifestPromise;
  } catch (e) {
    manifestPromise = null;
    throw e;
  }
}

async function asset(ctx, path) {
  const r = await ctx.env.ASSETS.fetch(new URL(path, ctx.base));
  if (!r.ok) throw new Error(`asset ${path}: ${r.status}`);
  return r.text();
}

const skillUri = (name, path = 'SKILL.md') => `skill://${name}/${path}`;

function skillEntry(s) {
  return {
    uri: skillUri(s.name),
    frontmatter: s.frontmatter,
    resources: s.files.map((f) => ({ uri: skillUri(s.name, f.path), digest: f.digest, size: f.size })),
  };
}

function skillFileResource(s, f) {
  const main = f.path === 'SKILL.md';
  return {
    uri: skillUri(s.name, f.path),
    name: main ? s.name : f.path.split('/').pop(),
    title: main ? `Skill: ${s.name}` : `${s.name}: ${f.path}`,
    ...(main ? { description: s.frontmatter.description } : {}),
    mimeType: 'text/markdown',
    size: f.size,
  };
}

/** A resource URI to the site path that holds it, with its metadata; null if unknown. */
function locate(m, uri) {
  const doc = m.docs.find((d) => d.uri === uri);
  if (doc) return { path: `/${doc.path}.md`, mimeType: 'text/markdown' };
  if (uri === `${SITE}/data/checklist.json`) return { path: '/data/checklist.json', mimeType: 'application/json' };
  const sk = uri.match(/^skill:\/\/([^/]+)\/(.+)$/);
  if (sk) {
    const s = m.skills.find((x) => x.name === sk[1]);
    if (s?.files.some((f) => f.path === sk[2])) return { path: `/skills/${s.name}/${sk[2]}`, mimeType: 'text/markdown' };
  }
  return null;
}

// --------------------------------------------------------------------- tools

function tools(m) {
  const readOnly = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };
  return [
    {
      name: 'search_guide',
      title: 'Search the guide',
      description: 'Search pq.info, the post-quantum migration guide, with keywords or a question. Returns the most relevant sections as Markdown, with links to their pages. Use it for questions such as "does OpenSSH support ML-KEM", "which AWS load balancer policy enables post-quantum TLS" or "when do NSA CNSA 2.0 deadlines apply".',
      inputSchema: {
        type: 'object',
        properties: { query: { type: 'string', description: 'Keywords or a natural-language question.', minLength: 1, maxLength: 200 } },
        required: ['query'],
        additionalProperties: false,
      },
      annotations: { title: 'Search the guide', ...readOnly },
    },
    {
      name: 'get_system_config',
      title: 'Post-quantum configuration for a system',
      description: 'The copy-ready post-quantum configuration for one kind of system: the versions it needs, a configuration sample, what each line does, and the caveats. Systems: ' + m.systems.map((s) => `${s.id} (${s.label})`).join(', ') + '.',
      inputSchema: {
        type: 'object',
        properties: { system: { type: 'string', enum: m.systems.map((s) => s.id), description: 'The system id.' } },
        required: ['system'],
        additionalProperties: false,
      },
      annotations: { title: 'Post-quantum configuration for a system', ...readOnly },
    },
    {
      name: 'get_checklist',
      title: 'Migration checklist',
      description: 'The post-quantum migration checklist: every change in order, in phases A (inventory) to E (baseline and regression gates), each with an owner, a command where there is one, and the guide pages that cover it. Filter by phase, owner, or core items only (the P0 and P1 work).',
      inputSchema: {
        type: 'object',
        properties: {
          phase: { type: 'string', enum: ['a', 'b', 'c', 'd', 'e'], description: 'a: inventory, b: transit key exchange, c: public-key-encrypted data, d: tokens, signatures and certificates, e: baseline and regression gates.' },
          owner: { type: 'string', enum: ['Infra', 'Backend', 'Client', 'Security'] },
          core_only: { type: 'boolean', description: 'Only the core items (P0 and P1 work).' },
        },
        additionalProperties: false,
      },
      annotations: { title: 'Migration checklist', ...readOnly },
    },
    {
      name: 'get_page',
      title: 'Read a page of the guide',
      description: 'A whole page of pq.info as Markdown. Pages: ' + m.docs.map((d) => `${d.path} (${d.title})`).join(', ') + '.',
      inputSchema: {
        type: 'object',
        properties: { page: { type: 'string', enum: m.docs.map((d) => d.path) } },
        required: ['page'],
        additionalProperties: false,
      },
      annotations: { title: 'Read a page of the guide', ...readOnly },
    },
    {
      name: 'check_host',
      title: 'Check a host for post-quantum TLS',
      description: 'Check whether a public hostname negotiates hybrid post-quantum key exchange (ML-KEM, such as X25519MLKEM768) over TLS, using the Qualys SSL Labs scanner. Also reports the TLS versions, the grade and the certificate. A new scan takes one to two minutes: if the result says the scan is still running, call again with the same hostname after about 30 seconds. Results are cached for 30 minutes. Only public hostnames on port 443 can be checked; for internal hosts use the probes in get_page("audit").',
      inputSchema: {
        type: 'object',
        properties: { hostname: { type: 'string', description: 'A bare public hostname, such as example.com.', maxLength: 253 } },
        required: ['hostname'],
        additionalProperties: false,
      },
      annotations: { title: 'Check a host for post-quantum TLS', readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true },
    },
  ];
}

const text = (t, extra = {}) => ({ content: [{ type: 'text', text: t }], ...extra });
const toolError = (t) => text(t, { isError: true });

const TOOLS = {
  async search_guide(args, ctx) {
    const query = String(args.query ?? '').trim().slice(0, 200);
    if (!query) return toolError('Give a query: keywords or a question.');
    return text(render(query, rank(await loadSections(ctx.env, ctx.base), query)));
  },

  async get_system_config(args, ctx, m) {
    const s = m.systems.find((x) => x.id === args.system);
    if (!s) return toolError(`Unknown system "${args.system}". Systems: ${m.systems.map((x) => x.id).join(', ')}.`);
    return text(await asset(ctx, `/systems/${s.id}.md`));
  },

  async get_page(args, ctx, m) {
    const d = m.docs.find((x) => x.path === args.page);
    if (!d) return toolError(`Unknown page "${args.page}". Pages: ${m.docs.map((x) => x.path).join(', ')}.`);
    return text(await asset(ctx, `/${d.path}.md`));
  },

  async get_checklist(args, ctx) {
    const data = JSON.parse(await asset(ctx, '/data/checklist.json'));
    const phases = data.phases
      .filter((p) => !args.phase || p.id === args.phase)
      .map((p) => ({ ...p, items: p.items.filter((it) => (!args.owner || it.owner === args.owner) && (!args.core_only || it.core)) }))
      .filter((p) => p.items.length);
    const filters = [args.phase && `phase ${args.phase.toUpperCase()}`, args.owner && `owner ${args.owner}`, args.core_only && 'core items only'].filter(Boolean);
    let out = `# Post-quantum migration checklist${filters.length ? ` (${filters.join(', ')})` : ''}\n\nLast reviewed ${data.reviewed}. Source: ${data.source}\n`;
    if (!phases.length) return text(out + '\nNo items match these filters.\n');
    for (const p of phases) {
      out += `\n## ${p.title}\n\n${p.note}\n`;
      for (const it of p.items) {
        out += `\n### ${it.number}. ${it.title}\n\nId: \`${it.id}\` · Owner: ${it.owner}${it.core ? ' · Core' : ''}\n\n${it.description}\n`;
        if (it.command) out += `\n\`\`\`${it.commandLanguage ?? ''}\n${it.command}\n\`\`\`\n`;
        if (it.guides.length) out += `\nGuides: ${it.guides.join(', ')}\n`;
      }
    }
    return text(out);
  },

  async check_host(args) {
    const domain = normalizeHost(args.hostname);
    if (!domain) return toolError(`"${args.hostname}" is not a public hostname. Give a bare hostname such as example.com.`);
    // poll for up to about 25 seconds; SSL Labs asks clients to wait between polls
    const deadline = Date.now() + 25000;
    let r = await checkHost(domain);
    while (r.status === 'scanning' && Date.now() + 6000 < deadline) {
      await new Promise((res) => setTimeout(res, 6000));
      r = await checkHost(domain);
    }
    if (r.status === 'error') return toolError(`Could not check ${domain}: ${r.error}`);
    if (r.status === 'scanning') {
      return text(`The scan of ${domain} is still running (SSL Labs takes one to two minutes for a host it has not scanned recently). Call check_host again with the same hostname in about 30 seconds.`, {
        structuredContent: { status: 'scanning', domain },
      });
    }
    const { unavailable, ...result } = r;
    return text(describeCheck(result), { structuredContent: result });
  },
};

function describeCheck(r) {
  const verdict = r.pq ? (r.pqPartial ? 'PARTIAL: some endpoints negotiate post-quantum key exchange and some do not' : 'YES: post-quantum hybrid key exchange is supported') : 'NO: no post-quantum key exchange group was negotiated';
  const lines = [`# SSL check: ${r.domain}`, '', `Post-quantum: ${verdict}.`];
  if (r.pqGroups.length) lines.push(`Post-quantum groups: ${r.pqGroups.join(', ')}`);
  if (r.grade) lines.push(`SSL Labs grade: ${r.grade}`);
  lines.push('', '## Endpoints', '');
  for (const e of r.endpoints) {
    const parts = [e.grade ? `grade ${e.grade}` : null, e.tls.length ? e.tls.join(', ') : null, e.pq.length ? `PQ: ${e.pq.join(', ')}` : 'no PQ group', e.classical.length ? `classical: ${e.classical.join(', ')}` : null, e.note && e.note !== 'Ready' ? e.note : null].filter(Boolean);
    lines.push(`- ${e.ip}: ${parts.join('; ')}`);
  }
  const c = r.cert;
  if (c?.subject) {
    lines.push('', '## Certificate', '', `${c.subject}, issued by ${c.issuedBy ?? 'unknown'}; key ${c.keyAlg ?? '?'} ${c.keySize ?? ''}, signature ${c.sigAlg ?? '?'}; valid to ${c.validTo ?? '?'}${c.daysLeft !== null ? ` (${c.daysLeft} days)` : ''}.`);
    lines.push('Certificates on the public web are still RSA or ECDSA; that is expected. Post-quantum readiness here is about key exchange.');
  }
  if (!r.pq || r.pqPartial) lines.push('', `To enable it, see get_system_config("tls") for NGINX, HAProxy and Envoy, or get_system_config("cloud") for managed load balancers.`);
  lines.push('', `Checked through Qualys SSL Labs by ${SITE}/ssl-check/`);
  return lines.join('\n');
}

// ------------------------------------------------------------------- methods

const METHODS = {
  async initialize(params) {
    const asked = params.protocolVersion;
    return {
      protocolVersion: LEGACY.includes(asked) ? asked : LEGACY[0],
      capabilities: CAPABILITIES,
      serverInfo: SERVER_INFO,
      instructions: INSTRUCTIONS,
    };
  },

  async 'server/discover'() {
    return {
      supportedVersions: [...MODERN, ...LEGACY],
      capabilities: CAPABILITIES,
      _meta: { 'io.modelcontextprotocol/serverInfo': SERVER_INFO },
      instructions: INSTRUCTIONS,
      ...CACHE,
    };
  },

  async ping() {
    return {};
  },

  async 'tools/list'(params, ctx) {
    return { tools: tools(await manifest(ctx)), ...CACHE };
  },

  async 'tools/call'(params, ctx) {
    const run = TOOLS[params.name];
    if (!run) throw invalidParams(`Unknown tool: ${params.name}`);
    const args = params.arguments && typeof params.arguments === 'object' ? params.arguments : {};
    return run(args, ctx, await manifest(ctx));
  },

  async 'resources/list'(params, ctx) {
    const m = await manifest(ctx);
    const resources = [
      ...m.docs.map((d) => ({ uri: d.uri, name: d.path, title: d.title, description: d.summary, mimeType: 'text/markdown' })),
      { uri: `${SITE}/data/checklist.json`, name: 'checklist.json', title: 'Checklist as JSON', description: 'Every checklist item with its id, phase, owner, command and guides.', mimeType: 'application/json' },
      ...m.skills.flatMap((s) => s.files.map((f) => skillFileResource(s, f))),
    ];
    return { resources, ...CACHE };
  },

  async 'resources/templates/list'() {
    return { resourceTemplates: [], ...CACHE };
  },

  async 'resources/read'(params, ctx) {
    const uri = String(params.uri ?? '');
    const found = locate(await manifest(ctx), uri);
    if (!found) throw new RpcError(-32602, `Resource not found: ${uri}`, 200, { uri });
    return { contents: [{ uri, mimeType: found.mimeType, text: await asset(ctx, found.path) }], ...CACHE };
  },

  async 'resources/directory/read'(params, ctx) {
    const uri = String(params.uri ?? '');
    const m = await manifest(ctx);
    const parts = uri.match(/^skill:\/\/([^/]+)((?:\/[^/]+)*)$/);
    const s = parts && m.skills.find((x) => x.name === parts[1]);
    const dir = parts ? parts[2].replace(/^\//, '') : '';
    const inside = s ? s.files.filter((f) => !dir || f.path.startsWith(dir + '/')) : [];
    if (!s || !inside.length) throw invalidParams(`Not a directory: ${uri}`);
    const seen = new Set();
    const resources = [];
    for (const f of inside) {
      const rest = dir ? f.path.slice(dir.length + 1) : f.path;
      const [first, ...more] = rest.split('/');
      if (!more.length) resources.push(skillFileResource(s, f));
      else if (!seen.has(first)) {
        seen.add(first);
        resources.push({ uri: `${uri}/${first}`, name: first, mimeType: 'inode/directory' });
      }
    }
    return { resources, ...CACHE };
  },

  async 'prompts/list'(params, ctx) {
    const m = await manifest(ctx);
    return { prompts: m.prompts.map((p) => ({ name: p.name, title: p.title, description: p.description })), ...CACHE };
  },

  async 'prompts/get'(params, ctx) {
    const p = (await manifest(ctx)).prompts.find((x) => x.name === params.name);
    if (!p) throw invalidParams(`Unknown prompt: ${params.name}`);
    return { description: p.description, messages: [{ role: 'user', content: { type: 'text', text: p.text } }] };
  },

  async 'skills/list'(params, ctx) {
    return { skills: (await manifest(ctx)).skills.map(skillEntry), ...CACHE };
  },

  async 'skills/get'(params, ctx) {
    const s = (await manifest(ctx)).skills.find((x) => skillUri(x.name) === params.uri);
    if (!s) throw invalidParams(`Not a skill this server serves: ${params.uri}`);
    return { skill: skillEntry(s), ...CACHE };
  },
};
