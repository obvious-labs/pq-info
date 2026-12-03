// Runs in front of every page (see public/_routes.json for what it skips).
//
// - Markdown negotiation: a request for a page with `Accept: text/markdown`
//   gets the page's Markdown edition (/checklist/ -> /checklist.md).
// - Search for agents: GET /.well-known/search?q=... returns the most relevant
//   sections of the guide as Markdown, from /data/search-index.json.

export async function onRequest({ request, env, next }) {
  const url = new URL(request.url);

  if (url.pathname === '/.well-known/search') return search(url, env);

  const isPage = url.pathname.endsWith('/');
  if (isPage && (request.method === 'GET' || request.method === 'HEAD') && wantsMarkdown(request.headers.get('accept'))) {
    const path = url.pathname === '/' ? '/index.md' : url.pathname.slice(0, -1) + '.md';
    const res = await env.ASSETS.fetch(new URL(path, url));
    if (res.ok) {
      const text = await res.text();
      return new Response(request.method === 'HEAD' ? null : text, {
        headers: {
          'content-type': 'text/markdown; charset=utf-8',
          'x-markdown-tokens': String(Math.ceil(text.length / 4)),
          'content-location': path,
          'access-control-allow-origin': '*',
          vary: 'Accept',
        },
      });
    }
  }

  const res = await next();
  if (!isPage) return res;
  const out = new Response(res.body, res);
  out.headers.append('vary', 'Accept');
  return out;
}

// True when text/markdown is acceptable and ranked at least as high as HTML.
function wantsMarkdown(accept) {
  if (!accept) return false;
  const q = {};
  for (const part of accept.split(',')) {
    const [type, ...params] = part.trim().toLowerCase().split(';');
    const qp = params.map((p) => p.trim()).find((p) => p.startsWith('q='));
    q[type.trim()] = qp ? parseFloat(qp.slice(2)) || 0 : 1;
  }
  const md = q['text/markdown'] ?? 0;
  const html = q['text/html'] ?? q['text/*'] ?? 0;
  return md > 0 && md >= html;
}

let indexPromise = null;

async function search(url, env) {
  const markdown = (body, status = 200) =>
    new Response(body, {
      status,
      headers: {
        'content-type': 'text/markdown; charset=utf-8',
        'access-control-allow-origin': '*',
        'cache-control': 'public, max-age=300',
      },
    });

  const query = (url.searchParams.get('q') || '').trim().slice(0, 200);
  if (!query) {
    return markdown('# Search\n\nAdd a query: `GET https://pq.info/.well-known/search?q=<keywords or a question>`\n', 400);
  }

  indexPromise ??= env.ASSETS.fetch(new URL('/data/search-index.json', url)).then((r) => r.json());
  let sections;
  try {
    ({ sections } = await indexPromise);
  } catch {
    indexPromise = null;
    return new Response('Search index unavailable', { status: 503, headers: { 'retry-after': '30' } });
  }

  const terms = [...new Set(query.toLowerCase().match(/[a-z0-9][a-z0-9.+-]*/g) || [])].filter((t) => t.length > 1 && !STOP.has(t));
  const scored = sections
    .map((s) => {
      const head = `${s.title} ${s.heading || ''}`.toLowerCase();
      const body = s.text.toLowerCase();
      let score = 0;
      let matched = 0;
      for (const t of terms) {
        const inBody = count(body, t);
        const inHead = count(head, t);
        if (inBody || inHead) matched++;
        score += Math.min(inBody, 8) + inHead * 6;
      }
      return { s, score: score * (matched / (terms.length || 1)) };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);

  let out = `# Search results for: "${query}"\n\n`;
  if (!scored.length) {
    out += 'No section matched. The index of every page is at https://pq.info/llms.txt\n';
    return markdown(out);
  }
  for (const { s } of scored) {
    const text = s.text.length > 2400 ? s.text.slice(0, 2400).replace(/\s+\S*$/, '') + ' …' : s.text;
    out += `## ${s.title}${s.heading ? ` — ${s.heading}` : ''}\n\nPage: ${s.page} · Markdown: ${s.markdown}\n\n${text}\n\n---\n\n`;
  }
  return markdown(out);
}

function count(haystack, needle) {
  let n = 0;
  for (let i = haystack.indexOf(needle); i !== -1; i = haystack.indexOf(needle, i + needle.length)) n++;
  return n;
}

const STOP = new Set(['the', 'and', 'for', 'how', 'what', 'which', 'with', 'does', 'is', 'are', 'to', 'of', 'in', 'on', 'do', 'can', 'my', 'we', 'our', 'should', 'a', 'an', 'or', 'it', 'be', 'i']);
