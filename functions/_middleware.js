// Search for agents: GET /.well-known/search?q=... returns the most relevant
// sections of the guide as Markdown, from /data/search-index.json.
//
// public/_routes.json limits Functions to /api/* and /.well-known/search, so
// pages and static files never run this. Markdown for `Accept: text/markdown`
// comes from Cloudflare's Markdown for Agents setting on the zone, not from here.

export async function onRequest({ request, env, next }) {
  const url = new URL(request.url);
  if (url.pathname === '/.well-known/search') return search(url, env);
  return next();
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
