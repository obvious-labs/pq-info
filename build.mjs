import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from 'fs'
import { applyLayout, FONTS_HREF, OBVIOUS_URL, LAYOUT_CSS, LAYOUT_JS } from './layout.mjs'

const SRC = '/home/user/work/site/index.html'
const OUT = '/home/user/work/site/deploy'
const ORIGIN = 'https://pq.info'

const html = readFileSync(SRC, 'utf8')

// ---- extract shared assets ----
const styleMatch = html.match(/<style>\n?([\s\S]*?)<\/style>/)
if (!styleMatch) throw new Error('style block not found')
const css = styleMatch[1].trim()

const scriptMatch = html.match(/<script>\n(\(function\(\) \{[\s\S]*?\}\)\(\);)\n<\/script>/)
if (!scriptMatch) throw new Error('site script not found')
const siteJs = scriptMatch[1]

// ---- extract screens ----
const screens = {}
const re = /<section data-obvious-screen="([a-z]+)"[^>]*>/g
const starts = [...html.matchAll(re)]
starts.forEach((m, i) => {
  const name = m[1]
  const from = m.index
  const to = i + 1 < starts.length ? starts[i + 1].index : html.indexOf('<script>', from)
  if (to < 0) throw new Error('section end not found for ' + name)
  screens[name] = html.slice(from, to)
})
const expected = ['priority', 'checklist', 'systems', 'audit', 'compromise']
if (Object.keys(screens).length !== 5 || expected.some(s => !screens[s])) {
  throw new Error('expected 5 screens, got ' + Object.keys(screens).join(','))
}

// ---- transform a screen into standalone page body ----
const HREF_MAP = {
  '#priority': '/',
  '#checklist': '/checklist/',
  '#systems': '/systems/',
  '#audit': '/audit/',
  '#compromise': '/compromise/',
}

function transform(sectionHtml, screenName) {
  let s = sectionHtml
  // strip editor attributes
  s = s.replace(/ data-obvious-[a-z-]+(="[^"]*")?/g, '')
  // deep links into a systems blueprint tab
  s = s.replace(/href="#systems" class="quiet-link js-open-sys" data-sys="([a-z]+)"/g,
    (m, sys) => `href="/systems/#${sys}" class="quiet-link js-open-sys" data-sys="${sys}"`)
  // remaining anchors -> real pages
  for (const [frag, path] of Object.entries(HREF_MAP)) {
    s = s.split(`href="${frag}"`).join(`href="${path}"`)
  }
  // field-guide chrome: sidebar navigation (logo mark -> Obvious with UTM,
  // "Post Quantum" -> home), chapter footer, section anchors
  s = applyLayout(s, screenName)
  return s.trim()
}

// ---- per-page meta ----
const PAGES = {
  priority: {
    path: '', dir: '', title: 'Post Quantum — What to Migrate First',
    description: 'A practical field guide for post-quantum migration: the seven changes to make first, ranked P0 through P4, from TLS key exchange to PKI hygiene.',
  },
  checklist: {
    path: 'checklist/', dir: 'checklist', title: 'Migration checklist — Post Quantum',
    description: 'Twelve concrete post-quantum changes across network transit, tokens and signatures, and storage — with commands, owners and readiness scoring.',
  },
  systems: {
    path: 'systems/', dir: 'systems', title: 'System configurations — Post Quantum',
    description: 'Copy-ready post-quantum configurations for NGINX and AWS ALB, OpenSSH, JWT auth, app runtimes, databases, WireGuard, updaters and PKI.',
  },
  audit: {
    path: 'audit/', dir: 'audit', title: 'Audit & agent prompts — Post Quantum',
    description: 'Live SSL checks for any hostname, CLI probes for live TLS and SSH endpoints, plus copy-ready prompts that turn any coding agent into a post-quantum repository auditor.',
  },
  compromise: {
    path: 'compromise/', dir: 'compromise', title: 'Compromise vectors — Post Quantum',
    description: 'How five real post-quantum compromise scenarios play out — recorded traffic decryption, token forgery, VPN capture, update hijacks and more.',
  },
}

const FAVICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 26 24"><path fill="#2b2b2e" fill-rule="evenodd" clip-rule="evenodd" d="M6.45326 0.866703C8.52047 -0.321899 10.9714 -0.248765 12.9071 0.846198C14.8426 -0.247932 17.293 -0.320672 19.3597 0.867635C21.4258 2.0557 22.5874 4.2048 22.6041 6.42063C24.5256 7.54229 25.8159 9.62032 25.8159 11.9986L25.8153 12.0822C25.7855 14.4248 24.5037 16.4665 22.6058 17.5753C22.5905 19.7926 21.4287 21.9436 19.3612 23.1324L19.2882 23.1737C17.2365 24.3191 14.8204 24.2345 12.9074 23.1524C10.9714 24.2485 8.51944 24.3225 6.45149 23.1335L6.37922 23.091C4.35631 21.8936 3.22155 19.7661 3.20713 17.5739C1.28826 16.4516 0 14.375 0 11.9986C3.12297e-05 9.62168 1.2888 7.5445 3.20838 6.42239C3.22421 4.20555 4.38617 2.05525 6.45326 0.866703Z"/></svg>`

function page(screenName, screenHtml) {
  const meta = PAGES[screenName]
  const url = ORIGIN + '/' + meta.path
  const ogAlt = meta.title
  const extraHead = meta.dir === '' ? `
<script>
// old hash links from the single-page build -> real pages
(function () {
  var map = { checklist: '/checklist/', systems: '/systems/', audit: '/audit/', compromise: '/compromise/' };
  var h = location.hash.replace('#', '');
  if (map[h]) location.replace(map[h]);
})();
</script>` : ''
  const systemsTab = meta.dir === 'systems' ? `
<script>
window.addEventListener('load', function () {
  var h = location.hash.replace('#', '');
  if (!h) return;
  var btn = document.querySelector('.js-sys-btn[data-sys="' + h + '"]');
  if (btn) btn.click();
});
</script>` : ''
  const auditTool = meta.dir === 'audit' ? `
<script>
(function () {
  var form = document.getElementById('ssl-form');
  if (!form) return;
  var input = document.getElementById('ssl-domain');
  var statusEl = document.getElementById('ssl-status');
  var resultsEl = document.getElementById('ssl-results');
  var timer = null, tries = 0;

  function esc(s) { var d = document.createElement('div'); d.textContent = String(s); return d.innerHTML; }
  function gradeColor(g) {
    var c = (g || '?').charAt(0).toUpperCase();
    if (c === 'A') return 'var(--safe)';
    if (c === 'B' || c === 'C') return 'var(--warn)';
    return 'var(--urgent)';
  }
  function fmt(iso) { try { return new Date(iso).toISOString().slice(0, 10); } catch (e) { return String(iso); } }

  function show(kind, html) { statusEl.innerHTML = html; statusEl.className = 'ssl-status' + (kind === 'err' ? ' err' : ''); }

  function render(r) {
    var cert = r.cert || {};
    var head = '<div class="ssl-head">'
      + '<span class="ssl-grade" style="color:' + (r.pq ? 'var(--safe)' : 'var(--urgent)') + '">'
      + (r.pq ? 'PQ YES' : 'PQ NO') + '</span>'
      + '<span class="ssl-cert">'
      + (r.pq
        ? 'Post-quantum key exchange: supported &middot; ' + r.pqGroups.map(esc).join(', ')
        : 'Post-quantum key exchange: not supported &middot; connections use classical key exchange only')
      + '<br/>'
      + (cert.issuedBy || 'Certificate details unavailable')
      + (cert.validTo ? ' &middot; valid to ' + esc(fmt(cert.validTo)) + (cert.daysLeft != null ? ' (' + cert.daysLeft + ' day' + (cert.daysLeft === 1 ? '' : 's') + ' left)' : '') : '')
      + (cert.keyAlg ? ' &middot; ' + esc(cert.keyAlg) + (cert.keySize ? ' ' + esc(cert.keySize) : '') : '')
      + ' &middot; cert signature: ' + (cert.sigAlg ? esc(cert.sigAlg) + ' (classical)' : 'unknown')
      + '</span></div>'
      + '<p class="ssl-note">'
      + (r.pq
        ? 'ML-KEM hybrid key exchange protects captured traffic from harvest-now-decrypt-later collection. The certificate signature stays classical; ML-DSA certificates are not yet standard in the public web PKI.'
        : 'This hostname still negotiates classical key exchange. Captured connections today can be decrypted retroactively once a cryptographically relevant quantum computer exists. See the Systems page for server-side configuration.')
      + '</p>';
    var rows = r.endpoints.map(function (e) {
      return '<tr><td>' + esc(e.ip || '?') + '</td>'
        + '<td style="color:' + (e.pq.length ? 'var(--safe)' : 'var(--urgent)') + '">' + (e.pq.length ? esc(e.pq.join(', ')) : 'classical only' + (e.classical && e.classical.length ? ' &middot; ' + esc(e.classical.slice(0, 3).join(', ')) : '')) + '</td>'
        + '<td style="color:' + (e.grade ? gradeColor(e.grade) : 'var(--fg-tertiary)') + '">' + esc(e.grade || 'unrated') + '</td>'
        + '<td>' + (e.tls && e.tls.length ? e.tls.map(esc).join(', ') : esc(e.note || 'n/a')) + '</td></tr>';
    }).join('');
    resultsEl.innerHTML = head
      + '<table class="ssl-table"><thead><tr><th>Endpoint</th><th>PQ key exchange</th><th>Grade</th><th>TLS versions</th></tr></thead><tbody>' + rows + '</tbody></table>';
    resultsEl.hidden = false;
  }

  function poll(domain) {
    tries++;
    if (tries > 25) { show('err', 'Still scanning &mdash; fresh assessments can take a couple of minutes. Run the check again in a moment.'); return; }
    fetch('/api/ssl-check?domain=' + encodeURIComponent(domain))
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (j.status === 'ready') { render(j); show('', 'Scan complete for ' + esc(j.domain) + '.'); }
        else if (j.status === 'scanning') { timer = setTimeout(function () { poll(domain); }, 6000); }
        else { show('err', esc(j.error || 'Check failed.')); }
      })
      .catch(function () { show('err', 'Network error &mdash; try again.'); });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var d = input.value.trim().replace(/^https?:\\/\\//, '').replace(/\\/.*$/, '');
    if (!/^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)*\.[a-z]{2,}$/i.test(d)) {
      show('err', 'Enter a hostname, e.g. api.yourdomain.com');
      return;
    }
    if (timer) clearTimeout(timer);
    tries = 0;
    resultsEl.hidden = true;
    show('', 'Checking ' + esc(d) + ' &hellip;');
    poll(d);
  });
})();
</script>` : ''
  return `<!DOCTYPE html>
<html lang="en" data-theme="light">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${meta.title}</title>
<meta name="description" content="${meta.description}" />
<link rel="canonical" href="${url}" />
<meta property="og:type" content="website" />
<meta property="og:site_name" content="Post Quantum" />
<meta property="og:url" content="${url}" />
<meta property="og:title" content="${meta.title}" />
<meta property="og:description" content="${meta.description}" />
<meta property="og:image" content="${ORIGIN}/og.png" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta property="og:image:alt" content="${ogAlt}" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="${meta.title}" />
<meta name="twitter:description" content="${meta.description}" />
<meta name="twitter:image" content="${ORIGIN}/og.png" />
<link rel="icon" type="image/svg+xml" href="/favicon.svg" />
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="${FONTS_HREF}" rel="stylesheet">
<link rel="stylesheet" href="/styles.css" />${extraHead}
</head>
<body id="app-root">
${screenHtml}
<script src="/site.js" defer></script>${systemsTab}${auditTool}
</body>
</html>
`
}

// persistence shim appended to site.js
const PERSIST = `
/* --- pq.info persistence (theme + checklist state across pages) --- */
(function () {
  function persist() {
    var boxes = document.querySelectorAll('.js-check');
    if (!boxes.length) return;
    var state = {};
    boxes.forEach(function (b, i) { state[i] = b.checked; });
    try { localStorage.setItem('pq-checklist', JSON.stringify(state)); } catch (e) {}
  }
  var saved = null;
  try { saved = JSON.parse(localStorage.getItem('pq-checklist') || 'null'); } catch (e) {}
  if (saved) {
    var boxes = document.querySelectorAll('.js-check');
    var touched = false;
    boxes.forEach(function (b, i) {
      if (typeof saved[i] === 'boolean' && b.checked !== saved[i]) { b.checked = saved[i]; touched = true; }
    });
    if (touched) boxes.forEach(function (b) { b.dispatchEvent(new Event('change')); });
  }
  document.querySelectorAll('.js-check').forEach(function (b) {
    b.addEventListener('change', persist);
  });
  ['js-mark-p0', 'js-reset-all'].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) el.addEventListener('click', persist);
  });
  var savedTheme = null;
  try { savedTheme = localStorage.getItem('pq-theme'); } catch (e) {}
  if (savedTheme === 'dark' || savedTheme === 'light') {
    document.documentElement.setAttribute('data-theme', savedTheme);
    document.querySelectorAll('.js-theme-toggle').forEach(function (btn) {
      btn.textContent = savedTheme === 'dark' ? 'Theme: Dark' : 'Theme: Light';
    });
  }
  document.querySelectorAll('.js-theme-toggle').forEach(function (btn) {
    btn.addEventListener('click', function () {
      try { localStorage.setItem('pq-theme', document.documentElement.getAttribute('data-theme')); } catch (e) {}
    });
  });
})();`

// ---- write output ----
rmSync(OUT, { recursive: true, force: true })
for (const name of expected) {
  const meta = PAGES[name]
  mkdirSync(OUT + '/' + meta.dir, { recursive: true })
  writeFileSync(OUT + '/' + meta.dir + (meta.dir ? '/' : '') + 'index.html', page(name, transform(screens[name], name)))
}
writeFileSync(OUT + '/styles.css', css + '\n' + LAYOUT_CSS)
writeFileSync(OUT + '/site.js', siteJs + '\n' + PERSIST + '\n' + LAYOUT_JS)
writeFileSync(OUT + '/favicon.svg', FAVICON_SVG)
writeFileSync(OUT + '/og.png', readFileSync('/home/user/work/site/og.png'))
writeFileSync(OUT + '/robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${ORIGIN}/sitemap.xml\n`)
writeFileSync(OUT + '/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${expected.map(n => {
  const m = PAGES[n]
  return `  <url><loc>${ORIGIN}/${m.path}</loc><lastmod>2026-12-03</lastmod><changefreq>weekly</changefreq></url>`
}).join('\n')}
</urlset>
`)

// ---- sanity checks ----
for (const name of expected) {
  const meta = PAGES[name]
  const out = readFileSync(OUT + '/' + meta.dir + (meta.dir ? '/' : '') + 'index.html', 'utf8')
  if (/data-obvious/.test(out)) throw new Error('data-obvious leaked into ' + name)
  if (/href="#/.test(out) && name !== 'systems' && name !== 'priority') throw new Error('hash href leaked into ' + name)
}
console.log('build ok')
console.log('pages:', expected.map(n => PAGES[n].dir || '(root)').join(', '))
console.log('checks:')
for (const name of expected) {
  const meta = PAGES[name]
  const out = readFileSync(OUT + '/' + meta.dir + (meta.dir ? '/' : '') + 'index.html', 'utf8')
  const brandOk = out.includes('href="' + OBVIOUS_URL + '" class="brand-mark-link"') && out.includes('<a href="/" class="brand-title">')
  const canonicalOk = out.includes('<link rel="canonical" href="' + ORIGIN + '/' + meta.path + '"')
  const ogOk = out.includes('property="og:image" content="' + ORIGIN + '/og.png"')
  console.log(' ', name, 'brand:' + brandOk, 'canonical:' + canonicalOk, 'og:' + ogOk, out.length + 'B')
}
