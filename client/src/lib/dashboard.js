// Small pure helpers for the dashboard widgets (kept out of the components so they can be tested).
export const VERDICT_LABELS = {
  accepted: 'Accepted',
  wrong_answer: 'Wrong answer',
  time_limit: 'Time limit',
  runtime_error: 'Runtime error',
  compile_error: 'Compile error',
};
export const verdictLabel = (v) => VERDICT_LABELS[v] || String(v || 'Unknown').replace(/_/g, ' ');

/** Colour level 0-4 for a calendar cell from its submission count. */
export const activityLevel = (n) => (n <= 0 ? 0 : n === 1 ? 1 : n <= 3 ? 2 : n <= 6 ? 3 : 4);

/** Groups the calendar days into week columns (Sunday first). The first column is padded with nulls. */
export function toWeeks(days) {
  if (!days?.length) return [];
  const cells = [...Array(days[0].dow).fill(null), ...days];
  const weeks = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

/** "just now", "5 min ago", "3 h ago", "yesterday", "4 days ago", else a date. */
export function timeAgo(iso, now = Date.now()) {
  const t = new Date(iso).getTime();
  if (!Number.isFinite(t)) return '';
  const s = Math.max(0, Math.round((now - t) / 1000));
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  const d = Math.floor(s / 86400);
  if (d === 1) return 'yesterday';
  if (d < 14) return `${d} days ago`;
  return new Date(t).toLocaleDateString();
}

export const LANG_LABELS = { cpp: 'C++', python: 'Python', javascript: 'JavaScript' };
