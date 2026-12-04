# pq.info — Post Quantum

A field guide for engineering teams moving their systems off RSA and
elliptic-curve cryptography: what to change first, the configuration for each
system, how to check it, and the dates that apply. Live at https://pq.info.

## Contributing

Corrections and additions are welcome, especially when a version number, a
policy name or a date has changed.

- **Spotted something wrong?** [Open an issue](https://github.com/obvious-labs/pq-info/issues/new)
  with the page, the fix, and a link to the source.
- **Want to fix it?** Use the "Edit this page on GitHub" link at the bottom of
  any page, or clone the repository and run it locally (below).
- **Read [CONTRIBUTING.md](CONTRIBUTING.md) first.** It covers the sourcing
  rules, the writing style, and where each kind of content lives.

Most changes are to one Markdown file in `src/content/`. You do not need to
touch the code to correct or add guidance.

## Run it locally

You need Node.js 22.23 or later.

```bash
npm install
```

```bash
npm run dev
```

| Command | What it does |
|---------|--------------|
| `npm run dev` | Local dev server with live reload |
| `npm run build` | Static build to `dist/` |
| `npm run check` | Type-checks `.astro`, `.svelte` and `.ts` files |

## What is on the site

| Path | Contents | Edit in |
|------|----------|---------|
| `/` | Principles, what changed in December 2026, the changes to make first ranked P0–P3, common questions, sources | `src/content/home/`, `src/content/priorities/` |
| `/checklist/` | Every change, in phases, with readiness scoring and links to the guides | `src/content/checklist/`, `src/content/phases/` |
| `/systems/`, `/systems/<id>/` | One page per system: proxies, cloud load balancers, SSH, runtimes, cloud SDKs, databases, secrets, Kubernetes, VPNs, signing, JWTs, PKI | `src/content/systems/` |
| `/audit/` | Command-line endpoint probes and coding-agent audit prompts | `src/content/probes/`, `src/content/prompts/` |
| `/compromise/` | What an attacker can do when each family of algorithms breaks | `src/content/vectors/` |
| `/deadlines/` | Dates set by governments and large vendors, with sources | `src/content/deadlines/` |
| `/ssl-check/` | Utility: checks a public hostname for post-quantum key exchange | `src/components/SslChecker.svelte`, `functions/api/ssl-check.js` |
| `/badges/` | Utility: "post-quantum ready" badges with embed code | `src/pages/badges.astro`, `scripts/make-badges.py` |
| `/agents/` | The MCP server, downloadable agent skills and the machine-readable editions of the guide | `src/pages/agents.astro`, `src/skills/` |
| `/mcp` | MCP server: tools, prompts, resources and the skills, for agents | `functions/mcp.js`, `src/pages/data/mcp.json.ts` |

## How it is built

An [Astro](https://astro.build) site with [Svelte](https://svelte.dev) islands
for the interactive parts, built to static HTML.

```
src/
├── content/                  # the guide, as Markdown (see CONTRIBUTING.md)
├── content.config.ts         # front matter schemas: a missing field fails the build
├── pages/                    # one .astro file per page, plus the generated .md, .txt, .json and .zip routes
├── layouts/Guide.astro       # page shell: head and meta tags, sidebar, footer
├── components/               # Sidebar, ChapterFooter, CodeBlock (tabs and copy), Notes, Checklist, SystemIndex, …
├── lib/
│   ├── data.ts               # loads the content for the pages
│   ├── markdown.ts           # parses content bodies; renders inline Markdown
│   ├── highlight.ts          # build-time syntax highlighting (Shiki)
│   ├── chapters.ts           # chapter list and sidebar sections
│   ├── seo.ts                # structured data (JSON-LD) and each page's source files
│   ├── modified.ts           # last-changed dates from git, for pages and the sitemap
│   ├── agent-docs.ts         # Markdown editions, llms.txt, checklist JSON, skill archive
│   └── stores.ts             # checklist progress and theme
├── skills/                   # agent skill instructions; references are generated at build
└── styles/global.css
public/                       # og.png, og/systems/, favicon, robots.txt, _headers, badges/
functions/_middleware.js      # /.well-known/search (Functions run only for /api/*, /mcp and this)
functions/api/ssl-check.js    # Cloudflare Pages Function behind the SSL check
functions/mcp.js              # the MCP server at /mcp
functions/_lib/               # the SSL check and the search, shared by the functions above
scripts/                      # badge and social-preview image generators
```

A few things that are not obvious from the tree:

- **Search metadata.** Each page sets its `<title>` and description. Each
  system's come from `seoTitle` and `description` in its front matter. The
  layout adds JSON-LD (site, publisher, article, breadcrumbs, and the home
  page's FAQ) and an "Updated" date: the date of the last commit to the page's
  source files, listed in `src/lib/seo.ts`. `/sitemap.xml` is generated with
  the same dates. Fonts are bundled from npm, not loaded from Google.
- **Checklist progress and theme** are stored in the visitor's browser
  (`localStorage` keys `pq-checklist` and `pq-theme`). Nothing is sent to a
  server.
- **The SSL check** calls `GET /api/ssl-check?domain=<hostname>`, which proxies
  the Qualys SSL Labs API and caches finished results for 30 minutes. It only
  runs on a Cloudflare deployment.
- **Agents** get the same content without the HTML: `/llms.txt`,
  `/llms-full.txt`, every page as `/<page>.md`, `/data/checklist.json`, and the
  skill archive at `/downloads/pq-readiness-skills.zip`. All of these are built
  from `src/content/` by `src/lib/agent-docs.ts`, so editing the content updates
  them too. `/.well-known/search?q=` searches the guide
  (`functions/_middleware.js`). Pages requested with `Accept: text/markdown` are
  converted by Cloudflare's Markdown for Agents setting on the zone, so no
  Function runs on page loads (`public/_routes.json`).
- **The MCP server** at `/mcp` (`functions/mcp.js`) is stateless Streamable
  HTTP. It speaks protocol revision 2026-07-28 and the earlier revisions that
  start with `initialize`. Its tools search the guide, return a system's
  configuration, a page or the filtered checklist, and run the SSL check. The
  audit prompts are its prompts, and the skills are served through the MCP
  Skills extension (`skill://<name>/SKILL.md`, with digests). It serves only
  what the build produced: `/data/mcp.json` lists the pages, systems, prompts
  and skill files, and the files are read from the static site, so editing the
  content updates it too. The skills are listed in
  `/.well-known/agent-skills/index.json` and the endpoints in `/openapi.json`
  and `/.well-known/api-catalog`. Unknown paths return a real 404.
- **Links** in the sidebar logo and the "Authored by" credit go to obvious.ai
  with UTM parameters (`src/lib/chapters.ts`). Old single-page links such as
  `/#checklist` redirect to the right page.

## License

The guide's content (`src/content/`, `src/skills/`, page text, badges and
images, and the editions built from them) is licensed under
[CC BY 4.0](LICENSE-CONTENT): reuse it, including commercially, with credit to
pq.info. The code is under the [MIT License](LICENSE). The Obvious name and
logo are not covered by either license.

## Deployment

For maintainers. The site is served from Cloudflare Pages (project `pq-info`)
at pq.info, www.pq.info and pq-info.pages.dev. Build, then upload `dist/` from
the repository root so that `functions/` is included:

```bash
npm run build
```

```bash
npx wrangler pages deploy dist --project-name pq-info
```

Custom domains and DNS are managed in the Cloudflare dashboard. Markdown for
Agents must be turned on for the pq.info zone there; it is a zone setting, not
part of this repository.
