// The files of the skill archive, served individually under /skills/.
import type { APIRoute, GetStaticPaths } from 'astro';
import { skillFiles } from '../../lib/agent-docs';

export const getStaticPaths: GetStaticPaths = async () =>
  Object.entries(await skillFiles()).map(([file, text]) => ({ params: { file }, props: { text } }));

export const GET: APIRoute = ({ props }) =>
  new Response(props.text as string, { headers: { 'content-type': 'text/markdown; charset=utf-8' } });
