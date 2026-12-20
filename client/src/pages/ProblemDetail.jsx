import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import DifficultyBadge from '../components/DifficultyBadge.jsx';
import RichText from '../components/RichText.jsx';
import { LANGUAGES, getMeta, getProblem, getProgress } from '../lib/problemsApi.js';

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
  const saveTimer = useRef(null);

  useEffect(() => {
    const ctrl = new AbortController();
    setLoad({ loading: true, error: '', problem: null });
    setNotice(null);
    getProblem(slug, ctrl.signal)
      .then(({ problem }) => {
        setLoad({ loading: false, error: '', problem });
        document.title = `${problem.title} · AlgoForge`;
      })
      .catch((err) => {
        if (err?.name !== 'AbortError') setLoad({ loading: false, error: err.message || 'Could not load this problem.', problem: null });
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

  // Phase D connects these to the execution service. Until then they only explain what is needed.
  function act(kind) {
    setNotice(user ? { kind: 'soon', action: kind } : { kind: 'auth', action: kind });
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
          <button type="button" className="btn ghost-btn" onClick={() => act('run')}>Run code</button>
          <button type="button" className="btn" onClick={() => act('submit')}>Submit</button>
          <span className="muted small">Your code is saved in this browser.</span>
        </div>

        <div className="console" aria-live="polite">
          {!notice && <p className="muted small">Run executes your code on the example cases. Submit checks it against every hidden test.</p>}
          {notice?.kind === 'auth' && (
            <p className="small">
              Sign in to {notice.action === 'run' ? 'run your code' : 'submit a solution'}. You can keep writing in the meantime.{' '}
              <Link to="/login">Sign in</Link> or <Link to="/register">create an account</Link>.
            </p>
          )}
          {notice?.kind === 'soon' && (
            <p className="small">
              Code execution isn't switched on yet. It arrives in the next phase, and nothing was run or recorded.
              Your code is saved in this browser.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
