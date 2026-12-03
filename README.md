# pq.info — Post Quantum

A post-quantum readiness field guide for engineering teams migrating to
post-quantum cryptography. Live at https://pq.info.

Chapters and utility pages:

| Path | Contents |
|------|----------|
| `/` | The changes to make first, ranked P0–P3, and what changed in December 2026 |
| `/checklist/` | Migration checklist in phases, with readiness scoring and links to the relevant guides |
| `/systems/` | Copy-ready configurations by system (proxies, cloud load balancers, SSH, runtimes, cloud SDKs, databases, secrets, Kubernetes, VPNs, signing, JWTs, PKI) |
| `/audit/` | CLI endpoint probes and coding-agent audit prompts |
| `/compromise/` | How compromise scenarios would play out |
| `/deadlines/` | Dates set by governments and large vendors, with sources |
| `/ssl-check/` | Utility: live SSL checker with a post-quantum verdict |
| `/badges/` | Utility: "post-quantum ready" badges with embed code |
| `/agents/` | For agents: downloadable skills and the machine-readable editions of the guide |

## Structure

An [Astro](https://astro.build) site with [Svelte](https://svelte.dev) islands
for the interactive parts. It builds to static HTML in `dist/`.

```
src/
├── layouts/Guide.astro        # page shell: head/meta, sidebar, chapter footer
├── pages/                     # one .astro file per chapter (index, checklist, systems, audit, compromise, deadlines) plus ssl-check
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
├── content/                   # the guide's content, as Markdown (see "Content" below)
├── content.config.ts          # collection schemas: a typo in front matter fails the build
├── data/types.ts              # shapes the pages render
├── lib/data.ts                # loads the Markdown collections for the pages
├── lib/markdown.ts            # body parsing and inline Markdown rendering
├── lib/chapters.ts            # chapter list, sidebar sections and the Utilities list
├── lib/agent-docs.ts          # Markdown editions of the pages, llms.txt, checklist JSON, skill archive
├── skills/                    # agent skills (SKILL.md per skill); references are generated at build
├── lib/highlight.ts           # build-time syntax highlighting (Shiki)
├── lib/stores.ts              # shared state (checklist progress, active blueprint, theme)
└── styles/global.css
public/                        # og.png, favicon.svg, robots.txt, sitemap.xml
public/badges/                 # badge SVGs (regenerate with scripts/make-badges.py)
functions/api/ssl-check.js     # Cloudflare Pages Function
```

Checklist progress (by item id) and theme persist in `localStorage`
(`pq-checklist`, `pq-theme`); the sidebar readiness meter reads the same state on every page.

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

## For agents

Every page is also built as Markdown from the same content files, so agents
do not need to parse the HTML:

| Path | Contents |
|------|----------|
| `/llms.txt` | Index of every page with a one-line summary |
| `/llms-full.txt` | The whole guide in one file |
| `/<page>.md` | One page (`/index.md`, `/checklist.md`, `/systems/tls.md`, …) |
| `/data/checklist.json` | The checklist as data |
| `/downloads/pq-readiness-skills.zip` | The agent skills: `pq-inventory`, `pq-migrate`, `pq-verify` |
| `/skills/…` | The same skill files, served individually |

`src/lib/agent-docs.ts` builds all of these. The skills' instructions are in
`src/skills/<name>/SKILL.md`; their `references/` folders are filled from the
guide content at build time. Each HTML page links its Markdown edition in the
`<head>`, in the footer, and in a `Link` header (`public/_headers`). When you
add a page, add it to `getDocs()` and to `public/_headers`.

## Content

All guide content is Markdown in `src/content/`, one file per item. Front
matter holds the fields; the body holds the prose and code. Hero copy is in the
`.astro` pages.

| Folder | One file per | Body |
|--------|--------------|------|
| `home/` | Section of the home page (principles, update, sources) | `## Heading` parts; sources are `- ` lists of links |
| `priorities/` | Row on the home page | Description |
| `phases/` | Checklist phase (`a.md` … `e.md`) | The short note shown beside the phase title |
| `checklist/` | Checklist item; `phase:` names its phase | Description, then an optional code block for the command |
| `systems/` | Blueprint on the Systems page | Lead paragraph, intro paragraph(s), one code block, a `- ` bullet walk-through of that code, then `## Heading` notes |
| `vectors/` | Compromise scenario | Intro, `## Kicker :: Heading` step cards, `### Heading` note cards |
| `deadlines/` | Authority or group of dates | Intro, then one `## Date` section per milestone |
| `probes/` | CLI probe on the Audit page | One code block |
| `prompts/` | Coding-agent prompt | Description, then the prompt in a code block |

Conventions:

- `order:` sets the position within a collection. Blueprint and scenario
  numbers are derived from it.
- A heading can carry a tone: `## Heading {urgent}`, `{warn}` or `{safe}`.
- Prose supports `` `code` ``, `**bold**`, `*emphasis*` and `[links](url)`.
- A checklist item's file name is its id. Visitors' saved progress is keyed by
  it, so do not rename a checklist file; add a new one instead.
- Every checklist item lists the pages that cover it in `guides:`, for example
  `guides: ["systems/tls", "vectors/ecdh", "audit/probes"]`. A reference is
  `systems/<file name>`, `vectors/<file name>`, `audit/probes`,
  `audit/prompts`, `deadlines` or `ssl-check`; an unknown one fails the build.
- Name the language on a code fence (` ```sh `, ` ```nginx `, …) to get syntax
  highlighting. Token colours are the `--shiki-token-*` variables in
  `src/styles/global.css`.
- `deadlines/` entries set `sourced: primary` only when the dates were read on
  the issuing body's own page; otherwise `reported`.
- When you change a version number or identifier, check it against the
  project's own release notes and update the "verified" date on the home page.

## Deployment

The site deploys to Cloudflare Pages (project `pq-info`), served at pq.info,
www.pq.info, and pq-info.pages.dev. Build with `npm run build` and upload
`dist/` from the repository root so the `functions/` directory is included:

```bash
npx wrangler pages deploy dist --project-name pq-info
```

Custom domains and DNS are managed in the Cloudflare dashboard.
