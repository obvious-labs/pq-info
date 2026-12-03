import type { APIRoute } from 'astro';
import { llmsTxt } from '../lib/agent-docs';

export const GET: APIRoute = async () => new Response(await llmsTxt(), { headers: { 'content-type': 'text/plain; charset=utf-8' } });
