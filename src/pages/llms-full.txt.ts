import type { APIRoute } from 'astro';
import { llmsFullTxt } from '../lib/agent-docs';

export const GET: APIRoute = async () => new Response(await llmsFullTxt(), { headers: { 'content-type': 'text/plain; charset=utf-8' } });
