// Build-time syntax highlighting with Shiki. Token colours are CSS variables
// (--shiki-token-*, set in global.css) so one render serves both themes.
import { codeToHtml, createCssVariablesTheme, bundledLanguages, bundledLanguagesAlias } from 'shiki';

const theme = createCssVariablesTheme({ name: 'pq', variablePrefix: '--shiki-', fontStyle: true });

/** Names used in content fences that Shiki calls something else. */
const aliases: Record<string, string> = { sshconfig: 'ssh-config' };

const known = (lang: string) => lang in bundledLanguages || lang in bundledLanguagesAlias;

/**
 * Highlighted code as inline HTML (spans and newlines) to place inside a <pre>.
 * No language, "text", or an unknown language gives escaped plain text.
 */
export async function highlight(code: string, lang: string | null | undefined): Promise<string> {
  const name = lang ? (aliases[lang] ?? lang) : 'text';
  const html = await codeToHtml(code, { lang: known(name) ? name : 'text', theme });
  // keep only what is inside <pre><code>…</code></pre>
  return html.replace(/^<pre[^>]*><code[^>]*>/, '').replace(/<\/code><\/pre>\s*$/, '');
}
