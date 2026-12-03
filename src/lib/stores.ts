import { derived, writable } from 'svelte/store';
import { allItems } from '../data/checklist';

// Shared between islands on the same page (sidebar readiness meter, checklist,
// systems index). Checklist state persists across pages in localStorage.

const CHECKS_KEY = 'pq-checklist';
const THEME_KEY = 'pq-theme';

export const defaultChecks = (): boolean[] => allItems.map((i) => i.checked);

function loadChecks(): boolean[] | null {
  try {
    const saved = JSON.parse(localStorage.getItem(CHECKS_KEY) || 'null');
    if (!saved || typeof saved !== 'object') return null;
    return allItems.map((item, i) => (typeof saved[i] === 'boolean' ? saved[i] : item.checked));
  } catch {
    return null;
  }
}

/** null until the visitor has a checklist on this device (never opened it). */
export const checks = writable<boolean[] | null>(null);

let loaded = false;
export function initChecks(withDefaults: boolean) {
  if (!loaded) {
    loaded = true;
    checks.set(loadChecks());
  }
  if (withDefaults) checks.update((c) => c ?? defaultChecks());
}

export function setChecks(next: boolean[]) {
  checks.set(next);
  try {
    localStorage.setItem(CHECKS_KEY, JSON.stringify(Object.fromEntries(next.map((v, i) => [i, v]))));
  } catch {
    /* storage unavailable: state lives for this page only */
  }
}

export const percent = (c: boolean[]) => Math.round((c.filter(Boolean).length / (c.length || 1)) * 100);

export const readiness = derived(checks, (c) => (c ? percent(c) : null));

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
