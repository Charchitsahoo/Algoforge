// Thin wrappers around the problem and progress endpoints. All requests go through api(), so they get
// the same cookie handling and the wake-up retries for Render's free plan.
import { api } from './api.js';
import { createSwrCache } from './cache.js';

export const DIFFICULTIES = ['easy', 'medium', 'hard'];
export const LANGUAGES = [
  { key: 'cpp', label: 'C++' },
  { key: 'python', label: 'Python' },
  { key: 'javascript', label: 'JavaScript' },
];

// Recent answers are kept for a minute (lists) or five (problems) so going back to a page shows it at once while a
// fresh copy loads. `who` keeps one person's marks (solved, attempted) from ever being shown to another.
const listCache = createSwrCache({ ttlMs: 60000, max: 60 });
const problemCache = createSwrCache({ ttlMs: 300000, max: 40 });
const listKey = (params, who) => JSON.stringify([who, Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '').sort(([a], [b]) => (a < b ? -1 : 1))]);

export const peekList = (params, who = 'out') => listCache.get(listKey(params, who));
export const peekProblem = (slug) => problemCache.get(slug);

export async function listProblems(params, signal, who = 'out') {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== null && v !== '') qs.set(k, String(v));
  const s = qs.toString();
  const data = await api(`/problems${s ? `?${s}` : ''}`, { signal });
  listCache.set(listKey(params, who), data);
  return data;
}

export async function getProblem(slug, signal) {
  const data = await api(`/problems/${encodeURIComponent(slug)}`, { signal });
  problemCache.set(slug, data);
  return data;
}

// Warms the cache and the code editor when someone is about to open a problem. Failures are ignored on purpose.
let editorWarmed = false;
export function preloadEditor() {
  if (editorWarmed) return;
  editorWarmed = true;
  import('../components/CodeEditor.jsx').then((m) => m.preloadEditor?.()).catch(() => { editorWarmed = false; });
}
export function preloadProblem(slug) {
  if (!peekProblem(slug)?.fresh) getProblem(slug).catch(() => {});
  preloadEditor();
}
export const getProgress = (slug, signal) => api(`/progress/${encodeURIComponent(slug)}`, { signal });
export const getSummary = (signal) => api('/progress/summary', { signal });

// Topic names and counts change only when the catalogue does, so one request per page load is enough.
let metaPromise = null;
export function getMeta() {
  if (!metaPromise) {
    metaPromise = api('/problems/meta').catch((err) => {
      metaPromise = null; // let the next caller try again
      throw err;
    });
  }
  return metaPromise;
}

// Code execution. All three need a signed-in user; the server enforces that and the daily limits.
export const runCode = (body) => api('/execute/run', { method: 'POST', body });
export const submitCode = (body) => api('/execute/submit', { method: 'POST', body });
export const runCustom = (body) => api('/execute/custom', { method: 'POST', body });
export const getHistory = (slug, signal) => api(`/submissions/${encodeURIComponent(slug)}`, { signal });

// Streaks, practice calendar, recent submissions, weak topics and a suggested problem. `tz` is the browser's
// offset from UTC in minutes (east positive) so the server counts "today" in the user's own day.
export const getStats = (signal) => api(`/progress/stats?tz=${-new Date().getTimezoneOffset()}`, { signal });

// AI tutor. Needs sign-in; the server enforces per-user daily limits. mode: 'hint' (level 1-3) or 'debug'.
export const getAiHint = (body, signal) => api('/ai/hint', { method: 'POST', body, signal });
