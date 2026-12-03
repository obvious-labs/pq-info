// When a page's content last changed, from git: the date of the latest commit
// that touched any of its source files. Search engines and answer engines use
// it (dateModified, sitemap lastmod), and the page shows it.
import { execFileSync } from 'node:child_process';

const cache = new Map<string, string>();
const today = () => new Date().toISOString().slice(0, 10);

/** YYYY-MM-DD of the last commit touching any of the paths; today for uncommitted or untracked files. */
export function lastModified(...paths: string[]): string {
  const key = paths.join('\0');
  const hit = cache.get(key);
  if (hit) return hit;
  let date = '';
  try {
    // uncommitted changes to these paths are newer than any commit
    const dirty = execFileSync('git', ['status', '--porcelain', '--', ...paths], { encoding: 'utf8' }).trim();
    date = dirty ? today() : execFileSync('git', ['log', '-1', '--format=%cs', '--', ...paths], { encoding: 'utf8' }).trim();
  } catch {
    // not a git checkout
  }
  date ||= today();
  cache.set(key, date);
  return date;
}

/** "3 December 2026" */
export const longDate = (iso: string) =>
  new Date(iso + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
