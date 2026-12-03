import type { APIRoute } from 'astro';
import { checklistJson } from '../../lib/agent-docs';

export const GET: APIRoute = async () =>
  new Response(JSON.stringify(await checklistJson(), null, 2) + '\n', { headers: { 'content-type': 'application/json; charset=utf-8' } });
