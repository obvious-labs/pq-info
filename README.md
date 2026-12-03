# pq.info — Post Quantum

A practical field guide for migrating engineering teams to post-quantum
cryptography. Live at https://pq.info.

Five pages:

| Path | Contents |
|------|----------|
| `/` | The seven changes to make first, ranked P0–P4 |
| `/checklist/` | Twelve-item migration checklist with readiness scoring |
| `/systems/` | Copy-ready configurations by system (TLS, SSH, JWTs, runtimes, databases, VPNs, updaters, PKI) |
| `/audit/` | Live SSL checker, CLI endpoint probes and coding-agent audit prompts |
| `/compromise/` | How five real compromise scenarios play out |

## Structure

```
deploy/
├── index.html          # Priorities (home)
├── checklist/index.html
├── systems/index.html
├── audit/index.html
├── compromise/index.html
├── styles.css          # shared stylesheet
├── site.js             # shared scripts (theme, filters, checklist, tabs, copy)
├── og.png              # social preview image (1200×630)
├── favicon.svg
├── robots.txt
└── sitemap.xml
```

`functions/api/ssl-check.js` is a Cloudflare Pages Function serving
`GET /api/ssl-check?domain=<hostname>` — it proxies the SSL Labs public API
(cached READY results for 30 minutes) and backs the "Live SSL Check" tool on
the audit page. The tool leads with a post-quantum verdict: whether the host
negotiates ML-KEM hybrid key exchange (e.g. X25519MLKEM768), followed by
certificate details, per-endpoint grades and TLS versions.

The five pages are generated from the original single-file prototype by
`build.mjs` (kept out of the deploy directory): it extracts the shared CSS and
JS, splits the five screens into standalone pages, rewrites navigation to real
URLs, and injects per-page titles, descriptions, canonicals and Open Graph /
Twitter card tags.

Legacy single-page hash links (`/#checklist`, `/#systems`, …) redirect to
their new pages. Systems blueprint links deep-link to the matching
configuration tab (`/systems/#ssh`).

## Editing

The source of truth for the content is the single-file prototype;
`build.mjs` regenerates the five pages from it. To change content, edit the
prototype, run `node build.mjs`, and deploy `deploy/`.

## Deployment

The site deploys by direct upload to Cloudflare Pages (project `pq-info`),
served at pq.info, www.pq.info, and pq-info.pages.dev. Custom domains and DNS
are managed in the Cloudflare dashboard.
