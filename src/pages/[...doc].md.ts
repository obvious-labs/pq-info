// Markdown edition of every page: /index.md, /checklist.md, /systems/tls.md, …
import type { APIRoute, GetStaticPaths } from 'astro';
import { getDocs, render, type Doc } from '../lib/agent-docs';

export const getStaticPaths: GetStaticPaths = async () =>
  (await getDocs()).map((doc) => ({ params: { doc: doc.path }, props: { doc } }));

export const GET: APIRoute = ({ props }) =>
  new Response(render(props.doc as Doc), { headers: { 'content-type': 'text/markdown; charset=utf-8' } });
