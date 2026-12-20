import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import DifficultyBadge from '../components/DifficultyBadge.jsx';
import RichText from '../components/RichText.jsx';
import ResultPanel, { verdictLabel } from '../components/ResultPanel.jsx';
import AiTutor from '../components/AiTutor.jsx';
import { LANGUAGES, getHistory, getMeta, getProblem, getProgress, peekProblem, runCode, runCustom, submitCode } from '../lib/problemsApi.js';

// Monaco and its wrapper load only when a problem page opens.
const CodeEditor = lazy(() => import('../components/CodeEditor.jsx'));

// Drafts live in this browser only. Storage can be blocked or full, so every access is guarded.
const LANG_KEY = 'af:lang';
const draftKey = (slug, lang) => `af:draft:${slug}:${lang}`;
function readStore(key) {
  try { return window.localStorage.getItem(key); } catch { return null; }
}
function writeStore(key, value) {
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
  } catch { /* storage unavailable: the draft just won't persist */ }
}
const knownLang = (k) => LANGUAGES.some((l) => l.key === k);

export default function ProblemDetail() {
  const { slug } = useParams();
  const { user } = useAuth();

  const [load, setLoad] = useState({ loading: true, error: '', problem: null });
  const [topicName, setTopicName] = useState('');
  const [progress, setProgress] = useState(null);
  const [lang, setLang] = useState(() => (knownLang(readStore(LANG_KEY)) ? readStore(LANG_KEY) : 'cpp'));
  const [code, setCode] = useState('');
  const [notice, setNotice] = useState(null);
  const [busy, setBusy] = useState(null); // 'run' | 'submit' | 'custom' while a request is in flight
  const [result, setResult] = useState(null);
  const [failure, setFailure] = useState(null);
  const [customOpen, setCustomOpen] = useState(false);
  const [customText, setCustomText] = useState('');
  const [history, setHistory] = useState([]);
  const saveTimer = useRef(null);
  const runToken = useRef(0); // lets a finished request be ignored if the person has moved on

  useEffect(() => {
    const ctrl = new AbortController();
    // A problem opened a moment ago (or hovered in the list) shows at once; the fresh copy replaces it only if it differs.
    const cached = peekProblem(slug);
    setLoad(cached ? { loading: false, error: '', problem: cached.data.problem } : { loading: true, error: '', problem: null });
    if (cached) {
      setCustomText(JSON.stringify(cached.data.problem.examples?.[0]?.args ?? []));
      document.title = `${cached.data.problem.title} · AlgoForge`;
    }
    setNotice(null);
    setResult(null);
    setFailure(null);
    runToken.current += 1;
    getProblem(slug, ctrl.signal)
      .then(({ problem }) => {
        if (cached && JSON.stringify(cached.data.problem) === JSON.stringify(problem)) return; // same content: don't disturb the editor
        setLoad({ loading: false, error: '', problem });
        setCustomText(JSON.stringify(problem.examples?.[0]?.args ?? []));
        document.title = `${problem.title} · AlgoForge`;
      })
      .catch((err) => {
        if (err?.name !== 'AbortError' && !cached) setLoad({ loading: false, error: err.message || 'Could not load this problem.', problem: null });
      });
    return () => ctrl.abort();
  }, [slug]);

  const problem = load.problem;

  useEffect(() => {
    if (!problem) return;
    getMeta().then((m) => setTopicName(m.topics.find((t) => t.key === problem.topic)?.name || '')).catch(() => {});
  }, [problem]);

  // Progress is per user; signed-out visitors simply don't see it.
  useEffect(() => {
    setProgress(null);
    if (!user) return undefined;
    const ctrl = new AbortController();
    getProgress(slug, ctrl.signal).then((d) => setProgress(d.progress)).catch(() => {});
    return () => ctrl.abort();
  }, [slug, user]);

  useEffect(() => {
    setHistory([]);
    if (!user) return undefined;
    const ctrl = new AbortController();
    getHistory(slug, ctrl.signal).then((d) => setHistory(d.submissions)).catch(() => {});
    return () => ctrl.abort();
  }, [slug, user]);

  // Load the saved draft, or the generated starter, whenever the problem or language changes.
  useEffect(() => {
    if (!problem) return;
    clearTimeout(saveTimer.current);
    setCode(readStore(draftKey(problem.slug, lang)) ?? problem.starters?.[lang] ?? '');
  }, [problem, lang]);

  useEffect(() => () => clearTimeout(saveTimer.current), []);

  const onCodeChange = useCallback(
    (value) => {
      setCode(value);
      if (!problem) return;
      const key = draftKey(problem.slug, lang);
      const starter = problem.starters?.[lang] ?? '';
      clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(() => writeStore(key, value === starter ? null : value), 500);
    },
    [problem, lang]
  );

  function chooseLang(next) {
    if (next === lang) return;
    setLang(next);
    writeStore(LANG_KEY, next);
  }

  function resetCode() {
    if (!problem) return;
    if (!window.confirm('Reset to the starter code? Your current code for this language will be discarded.')) return;
    clearTimeout(saveTimer.current);
    writeStore(draftKey(problem.slug, lang), null);
    setCode(problem.starters?.[lang] ?? '');
  }

  async function execute(kind) {
    if (busy) return;
    if (!user) {
      setResult(null);
      setFailure(null);
      setNotice({ kind: 'auth', action: kind === 'submit' ? 'submit' : 'run' });
      return;
    }
    let args;
    if (kind === 'custom') {
      try {
        args = JSON.parse(customText);
        if (!Array.isArray(args)) throw new Error('not an array');
      } catch {
        setResult(null);
        setFailure({ message: 'The input must be a JSON array with one entry per argument, for example [[2,7,11,15], 9].' });
        return;
      }
    }
    const token = ++runToken.current;
    setBusy(kind);
    setNotice(null);
    setFailure(null);
    setResult(null);
    try {
      const body = { slug: problem.slug, language: lang, code, ...(kind === 'custom' ? { args } : {}) };
      const res = await (kind === 'submit' ? submitCode(body) : kind === 'custom' ? runCustom(body) : runCode(body));
      if (token !== runToken.current) return;
      setResult(res);
      if (kind === 'submit') {
        if (res.submission) setHistory((h) => [res.submission, ...h].slice(0, 20));
        getProgress(problem.slug).then((d) => setProgress(d.progress)).catch(() => {});
      }
    } catch (err) {
      if (token !== runToken.current) return;
      setFailure({ message: err.message || 'Something went wrong. Please try again.', code: err.details?.code });
    } finally {
      if (token === runToken.current) setBusy(null);
    }
  }

  if (load.loading) return <p className="muted">Loading problem…</p>;
  if (load.error || !problem) {
    return (
      <section className="hero">
        <h1>Problem not available</h1>
        <p className="muted">{load.error || 'This problem could not be found.'}</p>
        <p><Link to="/problems">← Back to all problems</Link></p>
      </section>
    );
  }

  return (
    <div className="problem-layout">
      <article className="problem-pane">
        <p className="crumbs"><Link to="/problems">← All problems</Link></p>
        <h1>{problem.title}</h1>
        <div className="meta-row">
          <DifficultyBadge level={problem.difficulty} />
          {topicName && <span className="chip">{topicName}</span>}
          {progress?.solved && <span className="chip chip-good">Solved ✓</span>}
          {progress && !progress.solved && progress.attempts > 0 && (
            <span className="chip">Attempted {progress.attempts} {progress.attempts === 1 ? 'time' : 'times'}</span>
          )}
        </div>

        <RichText text={problem.description} className="statement" />

        <h2>Examples</h2>
        {problem.examples?.map((ex, i) => (
          <div className="example" key={i}>
            <p className="example-title">Example {i + 1}</p>
            <pre><span className="muted">Input:  </span>{ex.inputText}{'\n'}<span className="muted">Output: </span>{ex.outputText}</pre>
            {ex.explanation && <RichText text={ex.explanation} className="explain" />}
          </div>
        ))}

        {problem.constraints?.length > 0 && (
          <>
            <h2>Constraints</h2>
            <ul className="constraints">
              {problem.constraints.map((c, i) => <li key={i}><code>{c}</code></li>)}
            </ul>
          </>
        )}

        {problem.hints?.length > 0 && (
          <>
            <h2>Hints</h2>
            {problem.hints.map((h, i) => (
              <details className="reveal" key={i}>
                <summary>Hint {i + 1}</summary>
                <RichText text={h} />
              </details>
            ))}
          </>
        )}

        <h2>Need help?</h2>
        <AiTutor slug={problem.slug} language={lang} getCode={() => code} lastVerdict={result?.mode !== 'custom' ? result?.verdict : undefined} signedIn={!!user} />

        <h2>Solution notes</h2>
        <details className="reveal">
          <summary>Show approach and complexity</summary>
          <RichText text={problem.approach} />
          <p className="complexity">
            <strong>Time:</strong> <code>{problem.timeComplexity}</code>
            {'  '}
            <strong>Space:</strong> <code>{problem.spaceComplexity}</code>
          </p>
        </details>
      </article>

      <section className="editor-pane" aria-label="Code editor">
        <div className="editor-bar">
          <div className="lang-tabs" role="tablist" aria-label="Language">
            {LANGUAGES.map((l) => (
              <button
                key={l.key}
                type="button"
                role="tab"
                aria-selected={lang === l.key}
                className={`lang-tab${lang === l.key ? ' active' : ''}`}
                onClick={() => chooseLang(l.key)}
              >
                {l.label}
              </button>
            ))}
          </div>
          <button type="button" className="btn-link" onClick={resetCode}>Reset</button>
        </div>

        <div className="editor-box">
          <Suspense fallback={<p className="muted editor-loading">Loading editor…</p>}>
            <CodeEditor path={`${problem.slug}.${lang}`} language={lang} value={code} onChange={onCodeChange} />
          </Suspense>
        </div>

        <div className="action-bar">
          <button type="button" className="btn ghost-btn" disabled={!!busy} onClick={() => execute('run')}>
            {busy === 'run' ? 'Running…' : 'Run code'}
          </button>
          <button type="button" className="btn" disabled={!!busy} onClick={() => execute('submit')}>
            {busy === 'submit' ? 'Judging…' : 'Submit'}
          </button>
          <button type="button" className="btn-link" aria-expanded={customOpen} onClick={() => setCustomOpen((o) => !o)}>
            Custom input {customOpen ? '▴' : '▾'}
          </button>
          <span className="muted small">Your code is saved in this browser.</span>
        </div>

        {customOpen && (
          <div className="custom-input">
            <label htmlFor="custom-args" className="small muted">
              Arguments as a JSON array: {problem.signature.params.map((p) => `${p.name} (${p.type})`).join(', ')}
            </label>
            <textarea id="custom-args" spellCheck={false} rows={3} value={customText} onChange={(e) => setCustomText(e.target.value)} />
            <button type="button" className="btn small-btn ghost-btn" disabled={!!busy} onClick={() => execute('custom')}>
              {busy === 'custom' ? 'Running…' : 'Run with this input'}
            </button>
          </div>
        )}

        <div className="console" aria-live="polite">
          {busy && <p className="muted small">Running your code. The first run after a quiet spell can take a few seconds.</p>}
          {!busy && !notice && !failure && !result && (
            <p className="muted small">Run checks the examples. Submit checks every hidden test. Custom input runs your function on arguments you choose.</p>
          )}
          {notice?.kind === 'auth' && (
            <p className="small">
              Sign in to {notice.action === 'run' ? 'run your code' : 'submit a solution'}. You can keep writing in the meantime.{' '}
              <Link to="/login">Sign in</Link> or <Link to="/register">create an account</Link>.
            </p>
          )}
          {failure && <p className="small bad" role="alert">{failure.message}</p>}
          {!busy && result && <ResultPanel result={result} />}
        </div>

        {user && (
          <details className="reveal history" open={history.length > 0}>
            <summary>Your submissions ({history.length})</summary>
            {history.length === 0 ? (
              <p className="muted small">Nothing submitted yet.</p>
            ) : (
              <table className="history-table">
                <tbody>
                  {history.map((h) => (
                    <tr key={h.id}>
                      <td className={h.verdict === 'accepted' ? 'good' : 'bad'}>{verdictLabel(h.verdict)}</td>
                      <td>{LANGUAGES.find((l) => l.key === h.language)?.label || h.language}</td>
                      <td className="muted">{h.passed}/{h.total}</td>
                      <td className="muted">{h.timeMs != null ? `${h.timeMs} ms` : ''}</td>
                      <td className="muted">{new Date(h.createdAt).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </details>
        )}
      </section>
    </div>
  );
}
