import { derived, writable } from 'svelte/store';

// Shared between islands on the same page (sidebar readiness meter, checklist,
// systems index). Checklist state persists across pages in localStorage.

const CHECKS_KEY = 'pq-checklist';
const THEME_KEY = 'pq-theme';

// Progress is saved by checklist item id (the file name in src/content/checklist/).
// Saves from the original twelve-item list were keyed by position; this maps them.
const LEGACY_ORDER = [
  'edge-tls', 'origin-tls', 'ssh-kex', 'runtime-tls', 'vpn-psk', 'jwt-hmac',
  'updater-dual', 'header-buffers', 'cert-automation', 'symmetric-baseline', 'inventory', 'ci-assert',
];

export type Checks = Record<string, boolean>;

function loadChecks(): Checks | null {
  try {
    const saved = JSON.parse(localStorage.getItem(CHECKS_KEY) || 'null');
    if (!saved || typeof saved !== 'object') return null;
    const keys = Object.keys(saved);
    const legacy = keys.length > 0 && keys.every((k) => /^\d+$/.test(k));
    const entries = legacy ? LEGACY_ORDER.map((id, i) => [id, saved[i]]) : Object.entries(saved);
    return Object.fromEntries(entries.filter(([, v]) => v === true));
  } catch {
    return null;
  }
}

/** Ticked item ids. null until the visitor has a checklist on this device (never opened it). */
export const checks = writable<Checks | null>(null);

/** Every checklist item id, set by whichever island mounts first. */
const itemIds = writable<string[]>([]);

let loaded = false;
export function initChecks(ids: string[], withDefaults: boolean) {
  itemIds.set(ids);
  if (!loaded) {
    loaded = true;
    checks.set(loadChecks());
  }
  // nothing is ticked until the visitor ticks it
  if (withDefaults) checks.update((c) => c ?? {});
}

export function setChecks(next: Checks) {
  checks.set(next);
  try {
    localStorage.setItem(CHECKS_KEY, JSON.stringify(next));
  } catch {
    /* storage unavailable: state lives for this page only */
  }
}

export const percent = (c: boolean[]) => Math.round((c.filter(Boolean).length / (c.length || 1)) * 100);

export const readiness = derived([checks, itemIds], ([c, ids]) => (c && ids.length ? percent(ids.map((id) => c[id] === true)) : null));

/** Active blueprint on the systems page. */
export const activeSystem = writable('tls');

export type Theme = 'light' | 'dark';

/** The visitor's saved choice, or null if they have never picked one. */
export function savedTheme(): Theme | null {
  try {
    const t = localStorage.getItem(THEME_KEY);
    return t === 'dark' || t === 'light' ? t : null;
  } catch {
    return null;
  }
}

export function systemTheme(): Theme {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function currentTheme(): Theme {
  return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
}

export function applyTheme(t: Theme) {
  document.documentElement.setAttribute('data-theme', t);
  try {
    localStorage.setItem(THEME_KEY, t);
  } catch {
    /* ignore */
  }
}
