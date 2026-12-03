# pq.info — Post Quantum

A post-quantum readiness field guide for engineering teams migrating to
post-quantum cryptography. Live at https://pq.info.

Five chapters and a utility page:

| Path | Contents |
|------|----------|
| `/` | The seven changes to make first, ranked P0–P4 |
| `/checklist/` | Twelve-item migration checklist with readiness scoring |
| `/systems/` | Copy-ready configurations by system (TLS, SSH, JWTs, runtimes, databases, VPNs, updaters, PKI) |
| `/audit/` | CLI endpoint probes and coding-agent audit prompts |
| `/compromise/` | How five real compromise scenarios play out |
| `/ssl-check/` | Utility: live SSL checker with a post-quantum verdict |
| `/badges/` | Utility: self-attested "post-quantum ready" badges with embed code |

## Structure

An [Astro](https://astro.build) site with [Svelte](https://svelte.dev) islands
for the interactive parts. It builds to static HTML in `dist/`.

```
src/
├── layouts/Guide.astro        # page shell: head/meta, sidebar, chapter footer
├── pages/                     # one .astro file per chapter (index, checklist, systems, audit, compromise) plus ssl-check
├── components/
│   ├── Sidebar.astro          # field-guide contents, mobile drawer, section scroll-spy
│   ├── ChapterFooter.astro    # previous / next chapter
│   ├── Hero.astro, ObviousMark.astro
│   ├── PriorityList.svelte    # migration order + role filter
│   ├── Checklist.svelte       # checklist with readiness scoring
│   ├── SystemsBrowser.svelte  # blueprint tabs (deep-linkable: /systems/#ssh)
│   ├── SystemsToc.svelte      # blueprint list in the sidebar, synced with the tabs
│   ├── VectorBrowser.svelte   # compromise scenarios
│   ├── SslChecker.svelte      # live SSL check (calls /api/ssl-check)
│   ├── CodeBlock.svelte       # code sample with copy button
│   ├── Readiness.svelte, ThemeToggle.svelte
├── data/                      # page content: priorities, checklist, systems, vectors, audit prompts
├── lib/chapters.ts            # chapter list, sidebar sections and the Utilities list
├── lib/stores.ts              # shared state (checklist progress, active blueprint, theme)
└── styles/global.css
public/                        # og.png, favicon.svg, robots.txt, sitemap.xml
public/badges/                 # badge SVGs (regenerate with scripts/make-badges.py)
functions/api/ssl-check.js     # Cloudflare Pages Function
```

Checklist progress and theme persist in `localStorage` (`pq-checklist`,
`pq-theme`); the sidebar readiness meter reads the same state on every page.

The sidebar's logo mark links to Obvious with UTM parameters
(`OBVIOUS_URL` in `src/lib/chapters.ts`); the "Post Quantum" name links home.

`functions/api/ssl-check.js` is a Cloudflare Pages Function serving
`GET /api/ssl-check?domain=<hostname>` — it proxies the SSL Labs public API
(cached READY results for 30 minutes) and backs the "Live SSL Check" tool on
the SSL Check utility page. The tool leads with a post-quantum verdict: whether the host
negotiates ML-KEM hybrid key exchange (e.g. X25519MLKEM768), followed by
certificate details, per-endpoint grades and TLS versions.

Legacy single-page hash links (`/#checklist`, `/#systems`, …) redirect to
their new pages.

## Editing

```bash
npm install
npm run dev      # local dev server
npm run build    # static build to dist/
npm run check    # type-check .astro, .svelte and .ts files
```

Content lives in `src/data/` (lists, code samples, prompts) and in the
`.astro` pages (hero copy, prose). HTML-valued fields in the data files are
rendered as markup.

## Deployment

The site deploys to Cloudflare Pages (project `pq-info`), served at pq.info,
www.pq.info, and pq-info.pages.dev. Build with `npm run build` and upload
`dist/` from the repository root so the `functions/` directory is included:

```bash
npx wrangler pages deploy dist --project-name pq-info
```

Custom domains and DNS are managed in the Cloudflare dashboard.
