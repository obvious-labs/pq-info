// Search for agents: GET /.well-known/search?q=... returns the most relevant
// sections of the guide as Markdown, from /data/search-index.json.
//
// public/_routes.json limits Functions to /api/*, /mcp and /.well-known/search,
// so pages and static files never run this. Markdown for `Accept: text/markdown`
// comes from Cloudflare's Markdown for Agents setting on the zone, not from here.
import { loadSections, rank, render } from './_lib/search.js';

export async function onRequest({ request, env, next }) {
  const url = new URL(request.url);
  if (url.pathname === '/.well-known/search') return search(url, env);
  return next();
}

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
  let sections;
  try {
    sections = await loadSections(env, url);
  } catch {
    return new Response('Search index unavailable', { status: 503, headers: { 'retry-after': '30' } });
  }
  return markdown(render(query, rank(sections, query)));
}
