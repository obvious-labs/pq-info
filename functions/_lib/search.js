// Search over the sections of the guide (/data/search-index.json), shared by
// GET /.well-known/search (functions/_middleware.js) and the search_guide tool
// of the MCP server (functions/mcp.js).

let indexPromise = null;

/** The sections of every page, fetched once per isolate from the static site. */
export async function loadSections(env, base) {
  indexPromise ??= env.ASSETS.fetch(new URL('/data/search-index.json', base)).then((r) => {
    if (!r.ok) throw new Error('search index ' + r.status);
    return r.json();
  });
  try {
    return (await indexPromise).sections;
  } catch (e) {
    indexPromise = null;
    throw e;
  }
}

/** The best-matching sections for a query, most relevant first. */
export function rank(sections, query, limit = 5) {
  const terms = [...new Set(query.toLowerCase().match(/[a-z0-9][a-z0-9.+-]*/g) || [])].filter((t) => t.length > 1 && !STOP.has(t));
  return sections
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
    .slice(0, limit)
    .map((r) => r.s);
}

/** Results as Markdown. */
export function render(query, results) {
  let out = `# Search results for: "${query}"\n\n`;
  if (!results.length) return out + 'No section matched. The index of every page is at https://pq.info/llms.txt\n';
  for (const s of results) {
    const text = s.text.length > 2400 ? s.text.slice(0, 2400).replace(/\s+\S*$/, '') + ' …' : s.text;
    out += `## ${s.title}${s.heading ? ` — ${s.heading}` : ''}\n\nPage: ${s.page} · Markdown: ${s.markdown}\n\n${text}\n\n---\n\n`;
  }
  return out;
}

function count(haystack, needle) {
  let n = 0;
  for (let i = haystack.indexOf(needle); i !== -1; i = haystack.indexOf(needle, i + needle.length)) n++;
  return n;
}

const STOP = new Set(['the', 'and', 'for', 'how', 'what', 'which', 'with', 'does', 'is', 'are', 'to', 'of', 'in', 'on', 'do', 'can', 'my', 'we', 'our', 'should', 'a', 'an', 'or', 'it', 'be', 'i']);
