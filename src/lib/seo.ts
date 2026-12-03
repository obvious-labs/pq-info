// Search metadata and structured data shared by every page.
import { chapters, type PageId, utilities, agentPages } from './chapters';
import { lastModified } from './modified';

export const SITE = 'https://pq.info';
export const SITE_NAME = 'pq.info';
export const LICENSE_URL = 'https://creativecommons.org/licenses/by/4.0/';
const ORG = { '@type': 'Organization', '@id': `${SITE}/#org`, name: 'Obvious', url: 'https://obvious.ai/' };

/** Source files of each page: the newest commit among them is the page's dateModified. */
export const pageSources: Record<PageId, string[]> = {
  priority: ['src/pages/index.astro', 'src/content/home', 'src/content/priorities'],
  checklist: ['src/pages/checklist.astro', 'src/content/checklist', 'src/content/phases'],
  systems: ['src/pages/systems/index.astro', 'src/content/systems'],
  audit: ['src/pages/audit.astro', 'src/content/probes', 'src/content/prompts'],
  compromise: ['src/pages/compromise.astro', 'src/content/vectors'],
  deadlines: ['src/pages/deadlines.astro', 'src/content/deadlines'],
  'ssl-check': ['src/pages/ssl-check.astro', 'src/components/SslChecker.svelte'],
  badges: ['src/pages/badges.astro', 'src/data/badges.ts'],
  agents: ['src/pages/agents.astro', 'src/skills'],
};

export const pageModified = (screen: PageId) => lastModified(...pageSources[screen]);

/** Name and address of a page, for breadcrumbs. */
export function pageCrumb(screen: PageId): { name: string; href: string } {
  const c = chapters.find((x) => x.screen === screen);
  if (c) return { name: c.title, href: c.href };
  const u = [...utilities, ...agentPages].find((x) => x.id === screen)!;
  return { name: u.title, href: u.href };
}

export interface SchemaInput {
  url: string;
  title: string;
  headline: string;
  description: string;
  modified: string;
  image: string;
  /** after Home; the current page last */
  crumbs: { name: string; href: string }[];
  type: 'home' | 'article' | 'app';
  faq?: { q: string; a: string }[];
}

/** One JSON-LD graph: site, publisher, the page, its breadcrumbs, and an FAQ where the page has one. */
export function schemaGraph(p: SchemaInput) {
  const website = {
    '@type': 'WebSite',
    '@id': `${SITE}/#website`,
    url: `${SITE}/`,
    name: SITE_NAME,
    alternateName: 'Post Quantum: readiness field guide',
    inLanguage: 'en',
    publisher: { '@id': ORG['@id'] },
  };
  const page: Record<string, unknown> = {
    '@type': p.type === 'article' ? 'TechArticle' : 'WebPage',
    '@id': `${p.url}#page`,
    url: p.url,
    name: p.title,
    headline: p.headline,
    description: p.description,
    inLanguage: 'en',
    isPartOf: { '@id': website['@id'] },
    dateModified: p.modified,
    image: p.image,
    author: { '@id': ORG['@id'] },
    publisher: { '@id': ORG['@id'] },
    license: LICENSE_URL,
  };
  const graph: Record<string, unknown>[] = [ORG, website, page];
  if (p.crumbs.length) {
    const items = [{ name: 'Home', href: '/' }, ...p.crumbs];
    page.breadcrumb = { '@id': `${p.url}#breadcrumb` };
    graph.push({
      '@type': 'BreadcrumbList',
      '@id': `${p.url}#breadcrumb`,
      itemListElement: items.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: new URL(c.href, SITE).href })),
    });
  }
  if (p.type === 'app') {
    graph.push({
      '@type': 'WebApplication',
      name: 'pq.info SSL check',
      url: p.url,
      applicationCategory: 'SecurityApplication',
      operatingSystem: 'Any',
      description: p.description,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      publisher: { '@id': ORG['@id'] },
    });
  }
  if (p.faq?.length) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${p.url}#faq`,
      mainEntity: p.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    });
  }
  return { '@context': 'https://schema.org', '@graph': graph };
}
