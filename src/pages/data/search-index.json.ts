// Sections of every page, for the search endpoint in functions/_middleware.js.
import type { APIRoute } from 'astro';
import { SITE, getDocs, mdUrl } from '../../lib/agent-docs';

export const GET: APIRoute = async () => {
  const sections = [];
  for (const doc of await getDocs()) {
    const parts = doc.body.split(/^(?=## )/m);
    for (const part of parts) {
      const m = part.match(/^## (.+)\n/);
      const heading = m ? m[1].trim() : null;
      const text = (m ? part.slice(m[0].length) : part).trim();
      if (!text) continue;
      sections.push({ title: doc.title, heading, page: SITE + doc.page, markdown: mdUrl(doc.path), text });
    }
  }
  return new Response(JSON.stringify({ sections }), { headers: { 'content-type': 'application/json' } });
};
