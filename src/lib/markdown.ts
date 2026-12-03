// Build-time helpers for the Markdown content in src/content/.
// The guide's prose only needs inline formatting, so this renders a small,
// predictable subset: `code`, **bold**, *emphasis*, [links](url), paragraphs.
import type { Tone } from '../data/types';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Inline Markdown to HTML. */
export function inline(src: string): string {
  const codes: string[] = [];
  let s = src.trim().replace(/`([^`]+)`/g, (_, c: string) => {
    codes.push(`<code>${esc(c)}</code>`);
    return `\u0000${codes.length - 1}\u0000`;
  });
  s = esc(s)
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2" class="text-link">$1</a>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>');
  return s.replace(/\u0000(\d+)\u0000/g, (_, i: string) => codes[Number(i)]);
}

/** Block of prose: paragraphs joined with a blank line become separate paragraphs. */
export function prose(src: string): string {
  return src
    .trim()
    .split(/\n{2,}/)
    .map((p) => inline(p.replace(/\n/g, ' ')))
    .join('<br /><br />');
}

/** Prose with paragraphs and "- " bullet lists, as block-level HTML. */
export function blocks(src: string): string {
  return src
    .trim()
    .split(/\n{2,}/)
    .filter(Boolean)
    .map((chunk) => {
      const lines = chunk.split('\n');
      if (lines.every((l) => /^\s*- /.test(l) || /^\s{2,}\S/.test(l))) {
        // a list: lines indented under a bullet continue it
        const items: string[] = [];
        for (const l of lines) {
          if (/^\s*- /.test(l)) items.push(l.replace(/^\s*- /, ''));
          else items[items.length - 1] += ' ' + l.trim();
        }
        return `<ul>${items.map((i) => `<li>${inline(i)}</li>`).join('')}</ul>`;
      }
      return `<p>${inline(chunk.replace(/\n/g, ' '))}</p>`;
    })
    .join('');
}

export interface Section {
  /** 2 for "##", 3 for "###". */
  level: number;
  heading: string;
  tone: Tone;
  /** Markdown source of the section body. */
  body: string;
}

export interface CodeSample {
  /** Tab name, from `title="…"` on the fence. */
  title: string | null;
  /** Language named on the fence. */
  lang: string | null;
  code: string;
}

export interface ParsedBody {
  /** Prose before the first code block or heading. */
  intro: string;
  /** Contents of the first fenced code block, if any. */
  code: string | null;
  /** Language named on that code block's fence, if any. */
  lang: string | null;
  /**
   * The first code block and any that follow it directly (blank lines only in
   * between). Several blocks become tabs, one per system.
   */
  codes: CodeSample[];
  /** Prose between the code block and the first heading. */
  after: string;
  sections: Section[];
}

/**
 * Splits a content file's body into intro prose, its first fenced code block,
 * and "## Heading {tone}" sections. Headings inside code fences are ignored.
 */
export function parseBody(body: string): ParsedBody {
  const intro: string[] = [];
  const after: string[] = [];
  const sections: Section[] = [];
  let code: string[] | null = null;
  let lang: string | null = null;
  const codes: { title: string | null; lang: string | null; lines: string[] }[] = [];
  // true from the first code block until the first prose line after it
  let inGroup = false;
  let fence: string | null = null;
  let capturing = false;
  let current: Section | null = null;
  let bodyLines: string[] = [];

  const close = () => {
    if (current) {
      current.body = bodyLines.join('\n').trim();
      sections.push(current);
    }
    bodyLines = [];
  };

  for (const line of body.split('\n')) {
    const f = line.match(/^(`{3,})\s*([\w-]*)(?:\s+title="([^"]*)")?/);
    if (fence) {
      if (f && f[1].length >= fence.length && line.trim() === f[1]) {
        fence = null;
        capturing = false;
      } else if (capturing) codes[codes.length - 1].lines.push(line);
      else if (current) bodyLines.push(line);
      continue;
    }
    if (f) {
      fence = f[1];
      if (!current && (code === null || inGroup)) {
        codes.push({ title: f[3] ?? null, lang: f[2] || null, lines: [] });
        if (code === null) {
          code = codes[0].lines;
          lang = f[2] || null;
        }
        inGroup = true;
        capturing = true;
      }
      continue;
    }
    const h = line.match(/^(#{2,3})\s+(.*?)(?:\s*\{(urgent|warn|safe)\})?\s*$/);
    if (h) {
      close();
      current = { level: h[1].length, heading: h[2], tone: (h[3] as Tone) ?? null, body: '' };
      continue;
    }
    if (line.trim()) inGroup = false;
    if (current) bodyLines.push(line);
    else if (code === null) intro.push(line);
    else after.push(line);
  }
  close();
  return { intro: intro.join('\n').trim(), code: code ? code.join('\n') : null,
    lang,
    codes: codes.map((c) => ({ title: c.title, lang: c.lang, code: c.lines.join('\n') })),
    after: after.join('\n').trim(), sections };
}
