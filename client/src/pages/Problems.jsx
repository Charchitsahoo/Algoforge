import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import DifficultyBadge from '../components/DifficultyBadge.jsx';
import { DIFFICULTIES, getMeta, listProblems, peekList, preloadEditor, preloadProblem } from '../lib/problemsApi.js';

const PAGE_SIZE = 20;
const SORTS = [
  ['order', 'Default order'],
  ['difficulty', 'Difficulty'],
  ['title', 'Title'],
];
const STATUSES = [
  ['unsolved', 'Not solved'],
  ['attempted', 'Attempted'],
  ['solved', 'Solved'],
];
const STATUS_LABEL = { solved: 'Solved', attempted: 'Attempted', unsolved: 'Not started' };
const STATUS_MARK = { solved: '✓', attempted: '•', unsolved: '' };

export default function Problems() {
  const { user, loading: authLoading } = useAuth();
  const [sp, setSp] = useSearchParams();

  const q = sp.get('q') || '';
  const topic = sp.get('topic') || '';
  const difficulty = DIFFICULTIES.includes(sp.get('difficulty')) ? sp.get('difficulty') : '';
  const status = user && STATUSES.some(([k]) => k === sp.get('status')) ? sp.get('status') : '';
  const sort = SORTS.some(([k]) => k === sp.get('sort')) ? sp.get('sort') : 'order';
  const dir = sp.get('dir') === 'desc' ? 'desc' : 'asc';
  const page = Math.min(1000, Math.max(1, parseInt(sp.get('page') || '1', 10) || 1));

  // Changing any filter returns to page 1; only the pager passes `page` explicitly.
  function update(patch) {
    const next = new URLSearchParams(sp);
    if (!('page' in patch)) next.delete('page');
    for (const [k, v] of Object.entries(patch)) {
      if (v === undefined || v === null || v === '' || (k === 'page' && v === 1)) next.delete(k);
      else next.set(k, String(v));
    }
    setSp(next);
  }

  // Search box: type freely, update the URL shortly after the last keystroke.
  const [text, setText] = useState(q);
  useEffect(() => { setText(q); }, [q]);
  useEffect(() => {
    if (text.trim() === q) return undefined;
    const t = setTimeout(() => update({ q: text.trim() }), 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  const [meta, setMeta] = useState(null);
  useEffect(() => { getMeta().then(setMeta).catch(() => {}); }, []);
  const topicNames = useMemo(() => Object.fromEntries((meta?.topics || []).map((t) => [t.key, t.name])), [meta]);

  const [state, setState] = useState({ loading: true, error: '', data: null });
  const [slow, setSlow] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const userId = user?.id || 'out';

  useEffect(() => {
    if (authLoading) return undefined; // wait, so the first request already knows who is asking
    const ctrl = new AbortController();
    const params = { topic, difficulty, q, status, sort, dir, page, limit: PAGE_SIZE };
    // Seen this list recently? Show it at once and refresh quietly behind it.
    const cached = peekList(params, userId);
    if (cached) setState({ loading: false, error: '', data: cached.data });
    else setState((s) => ({ ...s, loading: true, error: '' }));
    setSlow(false);
    const slowTimer = setTimeout(() => setSlow(true), 5000);
    listProblems(params, ctrl.signal, userId)
      .then((data) => setState({ loading: false, error: '', data }))
      .catch((err) => {
        if (err?.name === 'AbortError') return;
        setState((s) => ({ loading: false, error: cached ? '' : err.message || 'Could not load problems.', data: s.data }));
      })
      .finally(() => clearTimeout(slowTimer));
    return () => { ctrl.abort(); clearTimeout(slowTimer); };
  }, [authLoading, userId, topic, difficulty, q, status, sort, dir, page, attempt]);

  useEffect(() => { document.title = 'Problems · AlgoForge'; }, []);

  // Once the list is on screen, fetch the code editor in the background while the browser is idle.
  const hasData = !!state.data;
  useEffect(() => {
    if (!hasData) return undefined;
    const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 1500));
    const cancel = window.cancelIdleCallback || clearTimeout;
    const id = idle(() => preloadEditor());
    return () => cancel(id);
  }, [hasData]);

  const { data, loading, error } = state;
  const items = data?.items || [];
  const hasFilters = !!(q || topic || difficulty || status);

  return (
    <section className="problems-page">
      <h1>Problems</h1>
      <p className="muted">
        {meta ? `${meta.total} problems` : 'Practice problems'} across data structures and algorithms. Browsing is open to everyone;
        sign in to run code and keep track of your progress.
      </p>

      <div className="filters" role="search">
        <label className="field grow">
          <span>Search</span>
          <input
            type="search"
            value={text}
            maxLength={60}
            placeholder="Search by title"
            onChange={(e) => setText(e.target.value)}
          />
        </label>
        <label className="field">
          <span>Topic</span>
          <select value={topic} onChange={(e) => update({ topic: e.target.value })}>
            <option value="">All topics</option>
            {(meta?.topics || []).map((t) => (
              <option key={t.key} value={t.key}>{t.name} ({t.total})</option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Difficulty</span>
          <select value={difficulty} onChange={(e) => update({ difficulty: e.target.value })}>
            <option value="">Any</option>
            {DIFFICULTIES.map((d) => <option key={d} value={d}>{d[0].toUpperCase() + d.slice(1)}</option>)}
          </select>
        </label>
        {user && (
          <label className="field">
            <span>Progress</span>
            <select value={status} onChange={(e) => update({ status: e.target.value })}>
              <option value="">All</option>
              {STATUSES.map(([k, label]) => <option key={k} value={k}>{label}</option>)}
            </select>
          </label>
        )}
        <label className="field">
          <span>Sort by</span>
          <select value={sort} onChange={(e) => update({ sort: e.target.value === 'order' ? '' : e.target.value })}>
            {SORTS.map(([k, label]) => <option key={k} value={k}>{label}</option>)}
          </select>
        </label>
        <button
          type="button"
          className="btn-link dir-toggle"
          onClick={() => update({ dir: dir === 'asc' ? 'desc' : '' })}
          aria-label={`Sort direction: ${dir === 'asc' ? 'ascending' : 'descending'}. Click to reverse.`}
        >
          {dir === 'asc' ? '↑ Ascending' : '↓ Descending'}
        </button>
        {hasFilters && (
          <button type="button" className="btn-link" onClick={() => { setText(''); setSp(new URLSearchParams()); }}>
            Clear filters
          </button>
        )}
      </div>

      <div aria-live="polite" className="list-status">
        {loading && !data && <p className="muted">{slow ? 'The server is waking up, which can take up to a minute on the free plan…' : 'Loading problems…'}</p>}
        {error && (
          <div className="notice notice-bad" role="alert">
            <p>{error}</p>
            <button type="button" className="btn small-btn" onClick={() => setAttempt((n) => n + 1)}>Try again</button>
          </div>
        )}
      </div>

      {data && !error && (
        <>
          {items.length === 0 ? (
            <div className="card empty">
              {data.total > 0 ? (
                <>
                  <p>There is no page {page} for these filters.</p>
                  <button type="button" className="btn small-btn" onClick={() => update({ page: 1 })}>Go to page 1</button>
                </>
              ) : (
                <>
                  <p>{hasFilters ? 'No problems match these filters.' : 'No problems yet.'}</p>
                  {hasFilters && (
                    <button type="button" className="btn small-btn" onClick={() => { setText(''); setSp(new URLSearchParams()); }}>
                      Clear filters
                    </button>
                  )}
                </>
              )}
            </div>
          ) : (
            <div className={`table-wrap${loading ? ' is-loading' : ''}`}>
              <table className="problem-table">
                <thead>
                  <tr>
                    {user && <th className="col-status"><span className="sr-only">Status</span></th>}
                    <th>Title</th>
                    <th className="col-topic">Topic</th>
                    <th className="col-diff">Difficulty</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((p) => (
                    <tr key={p.slug}>
                      {user && (
                        <td className={`col-status st-${p.status}`} title={STATUS_LABEL[p.status]}>
                          <span aria-hidden="true">{STATUS_MARK[p.status]}</span>
                          <span className="sr-only">{STATUS_LABEL[p.status]}</span>
                        </td>
                      )}
                      <td><Link to={`/problems/${p.slug}`} onMouseEnter={() => preloadProblem(p.slug)} onFocus={() => preloadProblem(p.slug)} onTouchStart={() => preloadProblem(p.slug)}>{p.title}</Link></td>
                      <td className="col-topic muted">{topicNames[p.topic] || p.topic}</td>
                      <td className="col-diff"><DifficultyBadge level={p.difficulty} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {data.total > 0 && (
            <nav className="pager" aria-label="Pagination">
              <button type="button" className="btn small-btn" disabled={page <= 1} onClick={() => update({ page: page - 1 })}>
                Previous
              </button>
              <span className="muted">
                Page {data.page} of {data.pages} · {data.total} {data.total === 1 ? 'problem' : 'problems'}
              </span>
              <button type="button" className="btn small-btn" disabled={page >= data.pages} onClick={() => update({ page: page + 1 })}>
                Next
              </button>
            </nav>
          )}
        </>
      )}
    </section>
  );
}
