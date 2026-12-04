# Contributing to pq.info

pq.info is a field guide for moving systems off RSA and elliptic-curve
cryptography. It is only useful if it is right, and the details it depends on
(version numbers, policy names, dates) change every few weeks. Corrections are
the most valuable thing you can send.

By contributing, you agree that your contribution is licensed under the same
terms as the part of the repository it changes: [CC BY 4.0](LICENSE-CONTENT)
for content and [MIT](LICENSE) for code.

## Ways to help

- **Report something wrong or out of date.** Open an issue with the page, what
  it says now, what it should say, and a link to the source: the project's
  release notes or documentation, the RFC, or the issuing body's own page.
- **Fix it yourself.** Every page has an "Edit this page on GitHub" link in its
  footer. A text fix can be made in the browser and opened as a pull request
  from there.
- **Add coverage.** A system that has no blueprint yet, a checklist item, a
  probe, a deadline, or a compromise scenario. Open an issue first for anything
  larger than one file, so we can agree on where it goes.
- **Improve the site.** Layout, accessibility, the SSL check function, the MCP
  server, or the Markdown and skill editions for agents.

## What a good change looks like

**Sourced.** Check every version number, identifier, policy name and date
against the project's own release notes or documentation, or the issuing body's
own page, and link that source in the pull request. Blog posts and secondary
coverage are fine as pointers, not as proof. For a deadline you could not read
at the source, set `sourced: reported`.

**Copy-ready.** Configuration should work when pasted. Test it where you can,
and say in the pull request how you checked it. Use exact names; do not
approximate a policy or group name.

**Consistent with the guide's advice.** Recommend hybrid key exchange with the
classical groups kept as a fallback, and say plainly when a change removes that
fallback and will refuse older clients. Symmetric cryptography (AES-256,
SHA-256 and up) stays as it is.

**Plainly written.** Say what to do and why, in short sentences. Avoid alarm
and marketing language. Do not announce lists with counts ("there are three
steps"); just give the steps. Spell out what an abbreviation means the first
time a page uses it, unless it is a protocol name readers will search for.

**Small.** One topic per pull request is easiest to review and to check.

**Agent-assisted is welcome.** If a coding agent drafted the change, check its
version numbers and identifiers against the sources yourself. Agents are often
confidently wrong about exactly these details.

## Run it locally

You need Node.js 22.23 or later.

```bash
npm install
```

```bash
npm run dev
```

The dev server prints a local address. `npm run build` writes the static site
to `dist/`, and `npm run check` type-checks the `.astro`, `.svelte` and `.ts`
files. The SSL check and the MCP server are Cloudflare Pages Functions, so they
do not run in `npm run dev`. To try them, build and then serve `dist/` with the
functions:

```bash
npx wrangler pages dev dist
```

The MCP server is then at `http://localhost:8788/mcp`. SSL Labs must be
reachable for the SSL check.

## Where the content lives

All guide content is Markdown in `src/content/`, one file per item. Front
matter holds the fields and the body holds the prose and code. The schemas are
in `src/content.config.ts`, so a missing or misspelled field fails the build
with the file name. Page introductions (the large text under each title) are in
`src/pages/*.astro`.

| Folder | One file per | Body |
|--------|--------------|------|
| `home/` | Section of the home page (principles, update, common questions, sources) | `## Heading` parts; sources are `- ` lists of links |
| `priorities/` | Row in "What to migrate first" on the home page | Description |
| `phases/` | Checklist phase (`a.md` … `e.md`) | The short note shown beside the phase title |
| `checklist/` | Checklist item | Description, then an optional code block for the command |
| `systems/` | System page, at `/systems/<file name>/` | Lead paragraph, more intro, the code sample, a `- ` walk-through of it, then `## Heading` notes |
| `vectors/` | Section of the Compromise Vectors page | Intro, `## Kicker :: Heading` steps, `### Heading` notes |
| `deadlines/` | Authority or group of dates | Intro, then one `## Date` section per milestone |
| `probes/` | Command-line probe on the Audit page | One code block |
| `prompts/` | Coding-agent prompt on the Audit page | Description, then the prompt in a code block |

### Conventions

- `order:` sets the position within a folder. Blueprint and scenario numbers
  come from it.
- A heading can carry a tone, which gives it an icon and a colour:
  `## Heading {urgent}`, `{warn}` or `{safe}`.
- Prose supports `` `code` ``, `**bold**`, `*emphasis*` and `[links](url)`.
  Link to other pages of the guide with site paths such as `/systems/ssh/`.
- Name the language on every code fence (` ```sh `, ` ```nginx `, ` ```yaml `)
  to get syntax highlighting. Use ` ```text ` when no language fits.
- A blueprint whose sample covers several products gets one code block per
  product, one after another, each with a title. They show as tabs:

  ````markdown
  ```nginx title="NGINX"
  ssl_ecdh_curve X25519MLKEM768/X25519:secp256r1;
  ```

  ```yaml title="Envoy"
  ecdh_curves: [X25519MLKEM768, X25519, P-256]
  ```
  ````

- A checklist item's file name is its id, and visitors' saved progress is keyed
  by it. **Do not rename a checklist file.** To replace an item, add a new file
  and delete the old one.
- Every checklist item lists the pages that cover it in `guides:`. Each entry is
  `systems/<file name>`, `vectors/<file name>`, `audit/probes`,
  `audit/prompts`, `deadlines` or `ssl-check`. An unknown entry fails the build.
- When you change a version number, identifier or date, update the "verified"
  date in `src/content/home/sources.md`.

### Adding a system blueprint

1. Create `src/content/systems/<id>.md`. Copy an existing file for the front
   matter: `order`, `label` (the sidebar name), `pri` (`P0`–`P3`), `tone`,
   `kicker`, `title`, `codeLabel`, and for search, `seoTitle` (up to 70
   characters, the words someone would search for) and `description` (up to
   170 characters).
2. Write the body in the order the table above gives. Make the first paragraph
   a direct answer: what to change and from which version. Search engines and
   AI answer engines quote it.
3. Add `systems/<id>` to the `guides:` of the checklist items it supports.
4. Render its social preview image: `node scripts/make-og-systems.cjs`.

The blueprint then gets its page at `/systems/<id>/` and appears in the
systems list, the sidebar, the sitemap, `/llms.txt`, as `/systems/<id>.md`,
in the `pq-migrate` skill's references and in the MCP server's
`get_system_config` tool. There is nothing else to register.

### Adding a checklist item

Create `src/content/checklist/<id>.md` with `phase`, `order`, `title`, `owner`
(Infra, Backend, Client or Security), `group` (`hndl` for key exchange and
stored data, `auth` for signatures and certificates, `base` for everything
else), `core` (true for P0/P1 work) and `guides`. Choose the id carefully; it
is permanent.

### Adding a page

Add the `.astro` file in `src/pages/`, with a `title` and `description`
written for search. Then list it in `src/lib/chapters.ts` (sidebar and
sitemap), its source files in `pageSources` in `src/lib/seo.ts` (its
"Updated" date), in `getDocs()` in `src/lib/agent-docs.ts` (its Markdown
edition, which the MCP server also serves), and in `public/_headers`.

## Before you open a pull request

- `npm run build` and `npm run check` both pass.
- You looked at the changed page in light and dark themes and at phone width.
- The pull request says what changed, why, and links the source for every fact
  you added or changed.

The skill instructions in `src/skills/` and the badge generator in
`scripts/make-badges.py` follow the same rules. The social preview image is
`public/og.png`, rendered from `scripts/og/og.html` by `scripts/make-og.cjs`;
the system pages' images in `public/og/systems/` come from
`scripts/make-og-systems.cjs`.
