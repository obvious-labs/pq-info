// GET /api/ssl-check?domain=<hostname>: the SSL check behind /ssl-check/.
// While the result's status is 'scanning', the client polls. The check itself
// is in functions/_lib/ssl-labs.js, shared with the MCP server.
import { checkHost, normalizeHost } from '../_lib/ssl-labs.js';

function json(data, status) {
  return new Response(JSON.stringify(data), {
    status: status || 200,
    headers: { 'content-type': 'application/json; charset=utf-8' },
  });
}

export async function onRequestGet({ request }) {
  const domain = normalizeHost(new URL(request.url).searchParams.get('domain'));
  if (!domain) return json({ status: 'error', error: 'Enter a valid hostname, e.g. api.yourdomain.com' }, 400);
  const { unavailable, ...result } = await checkHost(domain);
  return json(result, unavailable ? 502 : 200);
}
