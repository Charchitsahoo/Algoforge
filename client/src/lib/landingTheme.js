// Theme preference for the landing page only. The choice is stored under one key and expressed as a data-lp-theme
// attribute on <html>, which exists only while the landing page is open, so no other route can pick it up.
// The small inline script in index.html repeats the read-and-apply step so the first paint is already right;
// keep the key, the attribute and the two colours the same in both places (tests/landing.test.mjs checks this).
export const THEME_KEY = 'algoforge:landing-theme';
export const THEMES = ['light', 'dark', 'system'];
export const CANVAS = { light: '#ffffff', dark: '#0b0e17' }; // page background, also the browser bar colour

const QUERY = '(prefers-color-scheme: dark)';

/** Anything unknown (nothing saved, or a damaged value) means "follow the system". */
export const cleanPref = (value) => (THEMES.includes(value) ? value : 'system');

/** The theme to show for a saved preference and the system setting. */
export const resolveTheme = (pref, systemDark) => (cleanPref(pref) === 'system' ? (systemDark ? 'dark' : 'light') : pref);

export const systemIsDark = () => typeof window !== 'undefined' && !!window.matchMedia?.(QUERY).matches;

export function readPref() {
  try { return cleanPref(window.localStorage.getItem(THEME_KEY)); } catch { return 'system'; }
}

export function savePref(pref) {
  try { window.localStorage.setItem(THEME_KEY, pref); } catch { /* private mode: the choice lasts until reload */ }
}

export const currentTheme = () => resolveTheme(readPref(), systemIsDark());

/** Calls back when the system switches between light and dark. Returns the unsubscribe function. */
export function onSystemChange(callback) {
  const mq = window.matchMedia?.(QUERY);
  if (!mq?.addEventListener) return () => {};
  const listener = (e) => callback(e.matches);
  mq.addEventListener('change', listener);
  return () => mq.removeEventListener('change', listener);
}

/** Puts the theme on the document, or takes every trace of it off again with null (when leaving the page). */
export function applyTheme(theme) {
  const root = document.documentElement;
  if (theme) root.setAttribute('data-lp-theme', theme);
  else root.removeAttribute('data-lp-theme');
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', CANVAS[theme] || CANVAS.light);
}
