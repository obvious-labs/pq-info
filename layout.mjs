// Field-guide page chrome: sidebar navigation, chapter footer, section anchors.
// Used by build.mjs; can also be applied to already-built pages (idempotent
// only on pages that still carry the old top-nav header).

export const OBVIOUS_URL =
  'https://obvious.ai/?utm_source=pq.info&amp;utm_medium=referral&amp;utm_campaign=pq_field_guide&amp;utm_content=logo'

export const CHAPTERS = [
  { screen: 'priority', num: '01', title: 'Priorities', sub: 'What to migrate first', href: '/' },
  { screen: 'checklist', num: '02', title: 'Checklist', sub: 'Twelve changes, scored', href: '/checklist/' },
  { screen: 'systems', num: '03', title: 'Systems', sub: 'Copy-ready configurations', href: '/systems/' },
  { screen: 'audit', num: '04', title: 'Audit &amp; Agents', sub: 'Check live endpoints', href: '/audit/' },
  { screen: 'compromise', num: '05', title: 'Compromise Vectors', sub: 'How failures play out', href: '/compromise/' },
]

// In-page sections listed under the active chapter. `match` is the exact
// opening markup of the element that receives the id.
const SECTIONS = {
  priority: [
    { id: 'principles', label: 'Three principles', match: '<div class="axioms">' },
    { id: 'migration-order', label: 'Migration order', match: '<div class="toolbar">\n      <h2 class="toolbar-title">Migration Order' },
  ],
  checklist: [
    { id: 'phase-a', label: 'A · Transit key exchange', match: '<div class="phase-section">\n      <div class="toolbar">\n        <h2 class="toolbar-title text-urgent">' },
    { id: 'phase-b', label: 'B · Tokens &amp; signatures', match: '<div class="phase-section">\n      <div class="toolbar">\n        <h2 class="toolbar-title text-warn">' },
    { id: 'phase-c', label: 'C · At-rest &amp; CI gates', match: '<div class="phase-section">\n      <div class="toolbar">\n        <h2 class="toolbar-title text-safe">' },
  ],
  systems: [
    { sys: 'tls', pri: 'P0', cls: 'text-urgent', label: 'Edge &amp; ALB TLS' },
    { sys: 'ssh', pri: 'P0', cls: 'text-urgent', label: 'OpenSSH' },
    { sys: 'jwt', pri: 'P1', cls: 'text-warn', label: 'JWTs &amp; auth' },
    { sys: 'runtimes', pri: 'P1', cls: 'text-warn', label: 'App runtimes' },
    { sys: 'databases', pri: 'P1', cls: 'text-warn', label: 'Databases &amp; KMS' },
    { sys: 'vpns', pri: 'P2', cls: '', label: 'WireGuard &amp; VPN' },
    { sys: 'signing', pri: 'P3', cls: '', label: 'Auto-updaters' },
    { sys: 'pki', pri: 'P4', cls: 'text-safe', label: 'X.509 PKI &amp; mTLS' },
  ],
  audit: [
    { id: 'probes', label: 'Endpoint probes', match: '<div class="toolbar">\n      <h2 class="toolbar-title">1. ' },
    { id: 'ssl-check', label: 'Live SSL check', match: '<div class="toolbar">\n      <h2 class="toolbar-title">2. ' },
    { id: 'agent-prompts', label: 'Coding-agent prompts', match: '<div class="toolbar">\n      <h2 class="toolbar-title">3. ' },
  ],
  compromise: [],
}

const MARK_PATH = 'M6.45326 0.866703C8.52047 -0.321899 10.9714 -0.248765 12.9071 0.846198C14.8426 -0.247932 17.293 -0.320672 19.3597 0.867635C21.4258 2.0557 22.5874 4.2048 22.6041 6.42063C24.5256 7.54229 25.8159 9.62032 25.8159 11.9986L25.8153 12.0822C25.7855 14.4248 24.5037 16.4665 22.6058 17.5753C22.5905 19.7926 21.4287 21.9436 19.3612 23.1324L19.2882 23.1737C17.2365 24.3191 14.8204 24.2345 12.9074 23.1524C10.9714 24.2485 8.51944 24.3225 6.45149 23.1335L6.37922 23.091C4.35631 21.8936 3.22155 19.7661 3.20713 17.5739C1.28826 16.4516 0 14.375 0 11.9986C3.12297e-05 9.62168 1.2888 7.5445 3.20838 6.42239C3.22421 4.20555 4.38617 2.05525 6.45326 0.866703Z'

function sectionLinks(screen) {
  const items = SECTIONS[screen] || []
  if (!items.length) return ''
  const lis = items.map(s => s.sys
    ? `<li><a href="/systems/#${s.sys}" class="js-open-sys js-toc-sys" data-sys="${s.sys}"><span>${s.label}</span><span class="toc-pri${s.cls ? ' ' + s.cls : ''}">${s.pri}</span></a></li>`
    : `<li><a href="#${s.id}" class="js-toc-link">${s.label}</a></li>`).join('\n          ')
  return `
        <ol class="toc-sub">
          ${lis}
        </ol>`
}

export function sidebar(screen, markSvg) {
  const items = CHAPTERS.map(c => {
    const active = c.screen === screen
    return `      <li class="toc-item${active ? ' is-active' : ''}">
        <a href="${c.href}" class="toc-link"${active ? ' aria-current="page"' : ''}>
          <span class="toc-num">${c.num}</span>
          <span class="toc-text"><span class="toc-title">${c.title}</span><span class="toc-desc">${c.sub}</span></span>
        </a>${active ? sectionLinks(screen) : ''}
      </li>`
  }).join('\n')
  return `<aside class="sidebar js-sidebar">
    <div class="sidebar-head">
      <a href="${OBVIOUS_URL}" class="brand-mark-link" aria-label="Obvious" title="Obvious">${markSvg}</a>
      <div class="brand-block">
        <a href="/" class="brand-title">Post Quantum</a>
        <span class="brand-sub">A migration field guide</span>
      </div>
      <button type="button" class="sidebar-toggle js-sidebar-toggle" aria-expanded="false" aria-controls="sidebar-body">Contents</button>
    </div>
    <div class="sidebar-body" id="sidebar-body">
      <nav class="toc" aria-label="Chapters">
        <div class="toc-label">Contents</div>
        <ol class="toc-list">
${items}
        </ol>
      </nav>
      <div class="sidebar-foot">
        <a href="/checklist/" class="readiness">
          <span class="readiness-row"><span>Readiness</span><strong class="js-pct">0%</strong></span>
          <span class="readiness-track"><span class="readiness-fill js-pct-bar"></span></span>
        </a>
        <button type="button" class="theme-toggle js-theme-toggle">Theme: Light</button>
      </div>
    </div>
  </aside>`
}

export function chapterFooter(screen) {
  const i = CHAPTERS.findIndex(c => c.screen === screen)
  const prev = CHAPTERS[i - 1]
  const next = CHAPTERS[i + 1]
  const link = (c, dir) => c
    ? `<a href="${c.href}" class="foot-link foot-${dir}"><span class="foot-dir">${dir === 'prev' ? '← Previous' : 'Next →'}</span><span class="foot-title">${c.num} ${c.title}</span></a>`
    : '<span></span>'
  return `<footer class="foot">
      <nav class="foot-nav" aria-label="Chapter">
        ${link(prev, 'prev')}
        ${link(next, 'next')}
      </nav>
      <div class="colophon">Post Quantum · A migration field guide · Chapter ${CHAPTERS[i].num} of ${String(CHAPTERS.length).padStart(2, '0')}</div>
    </footer>`
}

// Rewrite a page (or screen) that still has the old top-nav header.
export function applyLayout(html, screen) {
  let s = html
  const header = s.match(/<header class="top-nav">[\s\S]*?<\/header>/)
  if (!header) throw new Error('top-nav header not found for ' + screen)
  const svgMatch = header[0].match(/<svg class="brand-mark"[\s\S]*?<\/svg>/)
  if (!svgMatch) throw new Error('brand mark not found for ' + screen)
  const markSvg = svgMatch[0].replace('width="16" height="15"', 'width="22" height="20"')
  s = s.replace(header[0], sidebar(screen, markSvg))

  // wrap main + footer in the content column, replace the footer
  s = s.replace('<main class="page">', '<div class="content">\n  <main class="page">')
  s = s.replace(/<footer class="foot">[\s\S]*?<\/footer>/, chapterFooter(screen) + '\n  </div>')

  // section anchors
  for (const sec of SECTIONS[screen] || []) {
    if (!sec.id) continue
    if (!s.includes(sec.match)) throw new Error(`section ${sec.id} not found for ${screen}`)
    s = s.replace(sec.match, sec.match.replace(/^<div class="([^"]+)">/, `<div class="$1" id="${sec.id}">`))
  }

  // chapter kicker
  s = s.replace(/<span class="kicker">(0\d) · /, '<span class="kicker">Chapter $1 · ')
  return s
}

export const FONTS_HREF =
  'https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;1,6..72,400&display=swap'

// Appended to styles.css after the prototype's rules (overrides by cascade).
export const LAYOUT_CSS = String.raw`
/* ---- Field guide layout: sidebar + content column ---- */
:root,
html[data-theme="light"] {
  --sidebar-bg: #f4f3ee;
  --font-serif: "Newsreader", "Iowan Old Style", Georgia, serif;
  --sidebar-w: 288px;
}

html[data-theme="dark"] {
  --sidebar-bg: #101012;
}

.screen {
  display: grid;
  grid-template-columns: var(--sidebar-w) minmax(0, 1fr);
  align-items: start;
}

.sidebar {
  position: sticky;
  top: 0;
  height: 100vh;
  overflow-y: auto;
  background: var(--sidebar-bg);
  border-right: 1px solid var(--hairline);
  display: flex;
  flex-direction: column;
  padding: 32px 0 24px;
}

.sidebar-head {
  padding: 0 28px 28px;
  display: flex;
  align-items: flex-start;
  gap: 12px;
  border-bottom: 1px solid var(--hairline);
}

.brand-mark-link {
  color: var(--fg);
  display: block;
  flex: none;
  margin-top: 2px;
  transition: opacity 0.15s ease;
}

.brand-mark-link:hover { opacity: 0.6; }

.brand-block {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  flex: 1;
}

.brand-title {
  font-family: var(--font-display);
  font-size: 16px;
  font-weight: 600;
  letter-spacing: -0.02em;
  line-height: 1.3;
  color: var(--fg);
  text-decoration: none;
}

.brand-sub {
  font-family: var(--font-serif);
  font-style: italic;
  font-size: 14px;
  line-height: 1.3;
  color: var(--fg-secondary);
}

.sidebar-toggle { display: none; }

.sidebar-body {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 32px;
}

.toc { padding: 24px 0 0; }

.toc-label {
  padding: 0 28px 12px;
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--fg-tertiary);
}

.toc-list, .toc-sub {
  list-style: none;
  margin: 0;
  padding: 0;
}

.toc-link {
  display: grid;
  grid-template-columns: 26px 1fr;
  gap: 6px;
  padding: 10px 28px 10px 25px;
  border-left: 3px solid transparent;
  text-decoration: none;
  color: var(--fg-tertiary);
  transition: color 0.15s ease, background-color 0.15s ease;
}

.toc-link:hover { color: var(--fg); }
.toc-link:hover .toc-title { color: var(--fg); }

.toc-num {
  font-family: var(--font-mono);
  font-size: 12px;
  line-height: 21px;
}

.toc-text { display: flex; flex-direction: column; }

.toc-title {
  font-size: 14px;
  font-weight: 500;
  line-height: 21px;
  color: var(--fg-secondary);
}

.toc-desc {
  font-size: 12.5px;
  line-height: 1.4;
  color: var(--fg-tertiary);
}

.toc-item.is-active > .toc-link {
  border-left-color: var(--fg);
  color: var(--fg);
}

.toc-item.is-active .toc-title { color: var(--fg); font-weight: 600; }

.toc-sub { padding: 2px 0 10px 57px; }

.toc-sub a {
  display: block;
  padding: 4px 28px 4px 12px;
  margin-left: -12px;
  border-left: 1px solid var(--hairline);
  font-size: 13px;
  line-height: 1.45;
  color: var(--fg-tertiary);
  text-decoration: none;
  transition: color 0.15s ease, border-color 0.15s ease;
}

.toc-sub a:hover { color: var(--fg); }

.toc-sub a.js-toc-sys {
  display: flex;
  justify-content: space-between;
  gap: 12px;
}

.toc-pri {
  font-family: var(--font-mono);
  font-size: 11px;
}

.toc-sub a.is-current {
  color: var(--fg);
  border-left-color: var(--fg);
}

.sidebar-foot {
  padding: 20px 28px 0;
  border-top: 1px solid var(--hairline);
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.readiness {
  display: flex;
  flex-direction: column;
  gap: 8px;
  text-decoration: none;
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--fg-tertiary);
}

.readiness-row {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
}

.readiness strong { color: var(--fg); font-weight: 500; }

.readiness-track {
  display: block;
  height: 3px;
  background: var(--hairline);
  border-radius: 2px;
  overflow: hidden;
}

.readiness-fill {
  display: block;
  height: 100%;
  width: 0;
  background: var(--safe);
  transition: width 0.3s ease;
}

.sidebar-foot .theme-toggle { align-self: flex-start; }

/* content column */
.content {
  min-width: 0;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.page {
  max-width: 1000px;
  margin: 0;
  padding: 72px 64px 112px;
}

h1 {
  font-family: var(--font-serif);
  font-size: 46px;
  font-weight: 500;
  letter-spacing: -0.015em;
  line-height: 1.1;
}

.lead {
  font-family: var(--font-serif);
  font-size: 19.5px;
  line-height: 1.55;
}

[id] { scroll-margin-top: 32px; }

/* chapter footer */
.foot {
  max-width: 1000px;
  margin: 0;
  padding: 0 64px 48px;
  display: block;
}

.foot-nav {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
  border-top: 1px solid var(--hairline);
  padding-top: 28px;
}

.foot-link {
  display: flex;
  flex-direction: column;
  gap: 4px;
  text-decoration: none;
}

.foot-next { text-align: right; }

.foot-dir {
  font-family: var(--font-mono);
  font-size: 11.5px;
  color: var(--fg-tertiary);
}

.foot-title {
  font-family: var(--font-serif);
  font-size: 20px;
  color: var(--fg);
}

.foot-link:hover .foot-title { text-decoration: underline; text-underline-offset: 4px; }

.colophon {
  margin-top: 40px;
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--fg-tertiary);
}

/* the sidebar lists the system blueprints, so the in-page index is only
   needed once the sidebar collapses */
@media (min-width: 961px) {
  .split-layout { grid-template-columns: minmax(0, 1fr); }
  .split-layout > .side-index { display: none; }
}

/* narrower content: tighten the three-column priority rows */
@media (max-width: 1240px) {
  .priority-row { grid-template-columns: 120px 1fr; gap: 12px 32px; }
  .priority-row .p-meta { grid-column: 2; text-align: left; }
  .priority-row .p-meta > div { display: inline; margin-right: 16px; }
}

@media (max-width: 960px) {
  .screen { display: block; }

  .sidebar {
    position: sticky;
    top: 0;
    z-index: 10;
    height: auto;
    max-height: 100vh;
    padding: 0;
    border-right: none;
    border-bottom: 1px solid var(--hairline);
  }

  .sidebar-head {
    padding: 14px 16px;
    align-items: center;
    border-bottom: none;
  }

  .brand-mark-link { margin-top: 0; }
  .brand-sub { display: none; }

  .sidebar-toggle {
    display: block;
    appearance: none;
    background: none;
    border: 1px solid var(--hairline);
    border-radius: 6px;
    padding: 6px 12px;
    font-family: var(--font-mono);
    font-size: 12px;
    color: var(--fg);
    cursor: pointer;
  }

  .sidebar-body { display: none; padding-bottom: 20px; border-top: 1px solid var(--hairline); }
  .sidebar.is-open .sidebar-body { display: flex; }
  .toc { padding-top: 16px; }
  .toc-label { padding-left: 16px; }
  .toc-link { padding: 8px 16px 8px 13px; }
  .toc-sub { padding-left: 45px; }
  .sidebar-foot { padding: 16px 16px 0; }

  .page { padding: 40px 16px 80px; }
  .foot { padding: 0 16px 40px; }
  h1 { font-size: 36px; }
  .lead { font-size: 18px; }
}

@media (max-width: 860px) {
  .priority-row { grid-template-columns: 1fr; gap: 12px; }
  .priority-row .p-meta { grid-column: auto; }
  .check-row { grid-template-columns: 24px minmax(0, 1fr); gap: 4px 16px; }
  .check-row .p-meta { grid-column: 2; text-align: left; }
  .check-cmd { overflow-wrap: anywhere; }
  .split-layout { grid-template-columns: 1fr; }
}
`

// Appended to site.js: readiness bar, sidebar toggle, section scroll-spy.
export const LAYOUT_JS = String.raw`
/* --- field guide sidebar --- */
(function () {
  // readiness on every page: live checkboxes win, otherwise saved state
  function savedPct() {
    var saved = null;
    try { saved = JSON.parse(localStorage.getItem('pq-checklist') || 'null'); } catch (e) {}
    if (!saved) return null;
    var keys = Object.keys(saved);
    if (!keys.length) return null;
    var done = keys.filter(function (k) { return saved[k] === true; }).length;
    return Math.round(done / keys.length * 100);
  }
  function syncReadiness() {
    var boxes = document.querySelectorAll('.js-check');
    var pct;
    if (boxes.length) {
      var done = 0;
      boxes.forEach(function (b) { if (b.checked) done++; });
      pct = Math.round(done / boxes.length * 100);
    } else {
      pct = savedPct();
    }
    // null: checklist never visited on this device
    document.querySelectorAll('.js-pct').forEach(function (el) { el.textContent = pct === null ? '—' : pct + '%'; });
    document.querySelectorAll('.js-pct-bar').forEach(function (el) { el.style.width = (pct || 0) + '%'; });
  }
  syncReadiness();
  document.querySelectorAll('.js-check').forEach(function (b) { b.addEventListener('change', syncReadiness); });
  ['js-mark-p0', 'js-reset-all'].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) el.addEventListener('click', syncReadiness);
  });

  // mobile contents toggle
  var sidebar = document.querySelector('.js-sidebar');
  var toggle = document.querySelector('.js-sidebar-toggle');
  function setOpen(open) {
    if (!sidebar || !toggle) return;
    sidebar.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.textContent = open ? 'Close' : 'Contents';
  }
  if (toggle) toggle.addEventListener('click', function () {
    setOpen(!sidebar.classList.contains('is-open'));
  });
  document.querySelectorAll('.js-toc-link, .js-toc-sys').forEach(function (a) {
    a.addEventListener('click', function () { setOpen(false); });
  });

  // systems: sidebar entries mirror the active blueprint tab
  function markSys(sys) {
    document.querySelectorAll('.js-toc-sys').forEach(function (a) {
      a.classList.toggle('is-current', a.getAttribute('data-sys') === sys);
    });
  }
  var sysLinks = document.querySelectorAll('.js-toc-sys');
  if (sysLinks.length) {
    var activeBtn = document.querySelector('.js-sys-btn.active');
    markSys(location.hash.replace('#', '') || (activeBtn && activeBtn.getAttribute('data-sys')) || 'tls');
    document.querySelectorAll('.js-sys-btn, .js-open-sys').forEach(function (b) {
      b.addEventListener('click', function (e) {
        var sys = b.getAttribute('data-sys');
        markSys(sys);
        if (b.classList.contains('js-toc-sys')) {
          e.preventDefault();
          history.replaceState(null, '', '#' + sys);
          var view = document.querySelector('[data-sys-view="' + sys + '"]');
          var top = (view || document.querySelector('.split-layout'));
          if (top) top.scrollIntoView({ block: 'start' });
        }
      });
    });
  }

  // scroll-spy for in-page sections
  var links = Array.prototype.slice.call(document.querySelectorAll('.js-toc-link'));
  if (!links.length || !('IntersectionObserver' in window)) return;
  var targets = links.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
  function update() {
    var current = 0;
    targets.forEach(function (t, i) {
      if (t && !t.closest('[hidden]') && t.getBoundingClientRect().top < window.innerHeight * 0.35) current = i;
    });
    links.forEach(function (a, i) { a.classList.toggle('is-current', i === current); });
  }
  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { ticking = false; update(); });
  }, { passive: true });
  update();
})();
`
