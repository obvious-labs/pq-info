// SSL checker API for pq.info — proxied through the SSL Labs public API (v3).
// Cached READY results for 30 minutes so repeated checks and scrapers do not
// burn SSL Labs' per-IP scan budget. Scanning states pass through uncached so
// the client can poll.

const API_BASE = 'https://api.ssllabs.com/api/v3/analyze';
const DOMAIN_RE = /^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)*\.[a-z]{2,}$/;

function json(data, status) {
  return new Response(JSON.stringify(data), {
    status: status || 200,
    headers: { 'content-type': 'application/json; charset=utf-8' },
  });
}

function pickCert(d, endpoints) {
  const certs = d.certs || [];
  for (const ep of endpoints || []) {
    const chains = ep.details && ep.details.certChains;
    const leafId = chains && chains.length && chains[0].certIds && chains[0].certIds[0];
    const cert = leafId && certs.find((c) => c.id === leafId);
    if (cert) return cert;
  }
  return certs.find((c) => c.commonNames && c.commonNames.length) || null;
}

function cleanIssuer(s) {
  return s ? String(s).replace(/^\s*CN\s*=\s*/i, '').replace(/\\,/, ', ') : null;
}

// key-exchange group names only (signature schemes never appear in namedGroups)
const PQ_RE = /mlkem|ml-kem|kyber/i;

function pqGroups(det) {
  const list = (det.namedGroups && det.namedGroups.list) || [];
  return [...new Set(list
    .filter((g) => g.namedGroupType === 'PQC' || PQ_RE.test(g.name || ''))
    .map((g) => g.name))];
}

function normalize(d, domain) {
  const endpoints = (d.endpoints || []).map((ep) => {
    const det = ep.details || {};
    const tls = [...new Set((det.protocols || [])
      .filter((p) => p.name === 'TLS')
      .map((p) => 'TLS ' + p.version))];
    const classical = (det.namedGroups && det.namedGroups.list || [])
      .filter((g) => !PQ_RE.test(g.name || '') && g.namedGroupType !== 'PQC')
      .map((g) => g.name);
    return {
      ip: ep.ipAddress,
      grade: ep.grade || null,
      pq: pqGroups(det),
      classical,
      tls,
      note: ep.statusMessage || ep.statusDetailsMessage || null,
    };
  });
  const cert = pickCert(d, d.endpoints) || {};
  const ms = (v) => (typeof v === 'number' ? v : Number(v) || NaN);
  const validTo = ms(cert.notAfter) > 0 ? new Date(ms(cert.notAfter)).toISOString() : null;
  const validFrom = ms(cert.notBefore) > 0 ? new Date(ms(cert.notBefore)).toISOString() : null;
  const daysLeft = validTo ? Math.max(0, Math.ceil((ms(cert.notAfter) - Date.now()) / 86400000)) : null;
  const graded = endpoints.filter((e) => e.grade);
  // endpoints SSL Labs could actually test (failed ones report no groups at all)
  const tested = endpoints.filter((e) => e.pq.length || e.classical.length);
  const pqEndpoints = endpoints.filter((e) => e.pq.length);
  return {
    status: 'ready',
    domain,
    pq: pqEndpoints.length > 0,
    // some tested endpoints support hybrid key exchange and some do not
    pqPartial: pqEndpoints.length > 0 && pqEndpoints.length < tested.length,
    pqGroups: [...new Set(endpoints.flatMap((e) => e.pq))],
    grade: graded.length ? graded.map((e) => e.grade).sort()[0] : null,
    endpoints,
    cert: {
      issuedBy: cleanIssuer(cert.issuerSubject),
      subject: (cert.commonNames && cert.commonNames[0]) || cert.subject || null,
      validFrom,
      validTo,
      daysLeft,
      altNames: cert.altNames ? cert.altNames.length : 0,
      keyAlg: cert.keyAlg || null,
      keySize: cert.keySize || null,
      sigAlg: cert.sigAlg || null,
    },
  };
}

export async function onRequestGet({ request }) {
  const url = new URL(request.url);
  const domain = (url.searchParams.get('domain') || '').toLowerCase().trim().replace(/^https?:\/\//, '').replace(/\/.*$/, '');
  if (!DOMAIN_RE.test(domain) || domain.length > 253) {
    return json({ status: 'error', error: 'Enter a valid hostname, e.g. api.yourdomain.com' }, 400);
  }

  const cache = caches.default;
  const cacheKey = new Request('https://pq.info/_ssl-cache/' + domain, { method: 'GET' });
  const hit = await cache.match(cacheKey);
  if (hit) return json(await hit.json());

  const api = new URL(API_BASE);
  api.searchParams.set('host', domain);
  api.searchParams.set('fromCache', 'on');
  api.searchParams.set('maxAge', '48');
  api.searchParams.set('all', 'on');
  api.searchParams.set('publish', 'off');

  let d;
  try {
    const r = await fetch(api, { headers: { accept: 'application/json' } });
    if (!r.ok) return json({ status: 'error', error: 'SSL Labs is unavailable right now (HTTP ' + r.status + ')' }, 502);
    d = await r.json();
  } catch (e) {
    return json({ status: 'error', error: 'Could not reach the scan service. Try again in a moment.' }, 502);
  }

  if (d.status === 'READY') {
    const payload = normalize(d, domain);
    await cache.put(cacheKey, new Response(JSON.stringify(payload), {
      headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=1800' },
    }));
    return json(payload);
  }
  if (d.status === 'ERROR') {
    const msg = (d.statusMessage || 'scan failed').replace(/^assessment failed:\s*/i, '').replace(/^unable to resolve domain:\s*/i, 'Hostname could not be resolved: ');
    return json({ status: 'error', error: msg });
  }
  // DNS, IN_PROGRESS, etc. — the scan just started; the client polls.
  return json({ status: 'scanning', domain });
}
