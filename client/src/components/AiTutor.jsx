import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import RichText from './RichText.jsx';
import { getAiHint } from '../lib/problemsApi.js';
import { aiErrorText } from '../lib/ai.js';

const LEVELS = [
  [1, 'Nudge'],
  [2, 'Stronger hint'],
  [3, 'Step-by-step outline'],
];
const FAILED = new Set(['wrong_answer', 'time_limit', 'memory_limit', 'runtime_error', 'compile_error']);

// Hints never include full solutions. Generic hints are shared and free; hints that read your code, and
// "Why is my code failing?", count toward a small daily limit.
export default function AiTutor({ slug, language, getCode, lastVerdict, signedIn }) {
  const [answer, setAnswer] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [useCode, setUseCode] = useState(false);
  const [quota, setQuota] = useState(null);
  const token = useRef(0);

  useEffect(() => { token.current += 1; setAnswer(null); setError(''); setBusy(false); }, [slug]); // new problem, new tutor

  async function ask(body) {
    const mine = ++token.current;
    setBusy(true); setError('');
    try {
      const res = await getAiHint({ slug, ...body });
      if (mine !== token.current) return;
      setAnswer(res);
      if (res.quota) setQuota(res.quota);
    } catch (err) {
      if (mine === token.current) setError(aiErrorText(err));
    } finally {
      if (mine === token.current) setBusy(false);
    }
  }

  const codeNow = () => (getCode() || '').trim();
  const hint = (level) => ask({ mode: 'hint', level, ...(useCode && codeNow() ? { language, code: getCode() } : {}) });
  const debug = () => ask({ mode: 'debug', language, code: getCode(), ...(FAILED.has(lastVerdict) ? { verdict: lastVerdict } : {}) });

  return (
    <details className="reveal ai-tutor">
      <summary>AI tutor (hints without spoilers)</summary>
      {!signedIn ? (
        <p className="small muted"><Link to="/login">Sign in</Link> to ask the AI tutor for a hint.</p>
      ) : (
        <>
          <p className="small muted">Pick how much help you want. The tutor never writes the full solution.</p>
          <div className="ai-buttons">
            {LEVELS.map(([lvl, label]) => (
              <button key={lvl} type="button" className="btn ghost-btn small-btn" disabled={busy} onClick={() => hint(lvl)}>{label}</button>
            ))}
          </div>
          <label className="small ai-check">
            <input type="checkbox" checked={useCode} onChange={(e) => setUseCode(e.target.checked)} /> Tailor the hint to my current code
          </label>
          <p>
            <button type="button" className="btn ghost-btn small-btn" disabled={busy || !codeNow()} onClick={debug}>Why is my code failing?</button>
          </p>
          {busy && <p className="small muted" role="status">Thinking…</p>}
          {error && <p className="small bad" role="alert">{error}</p>}
          {answer && !busy && (
            <div className="ai-answer" aria-live="polite">
              <RichText text={answer.hint} />
              <p className="small muted">{answer.cached ? 'Shared hint (free).' : 'AI-generated, so double-check it.'}</p>
            </div>
          )}
          {quota && <p className="small muted">{quota.remaining} of {quota.limit} personalised AI requests left today.</p>}
        </>
      )}
    </details>
  );
}
