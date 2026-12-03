// Every HTML page, with the date its content last changed (src/lib/modified.ts).
import type { APIRoute } from 'astro';
import { chapters, utilities, agentPages, type PageId } from '../lib/chapters';
import { getSystems } from '../lib/data';
import { pageModified, SITE } from '../lib/seo';

export const GET: APIRoute = async () => {
  const pages: { loc: string; lastmod: string }[] = [
    ...chapters.map((c) => ({ loc: c.href, lastmod: pageModified(c.screen) })),
    ...(await getSystems()).map((s) => ({ loc: `/systems/${s.id}/`, lastmod: s.modified })),
    ...[...utilities, ...agentPages].map((u) => ({ loc: u.href, lastmod: pageModified(u.id as PageId) })),
  ];
  const body =
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    pages.map((p) => `  <url><loc>${SITE}${p.loc}</loc><lastmod>${p.lastmod}</lastmod></url>`).join('\n') +
    '\n</urlset>\n';
  return new Response(body, { headers: { 'content-type': 'application/xml' } });
};
