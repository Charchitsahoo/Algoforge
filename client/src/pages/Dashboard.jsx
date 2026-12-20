import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { getSummary } from '../lib/problemsApi.js';

function Bar({ label, value, total }) {
  const pct = total ? Math.min(100, Math.round((value / total) * 100)) : 0;
  return (
    <div className="bar-row">
      <span className="bar-label">{label}</span>
      <div className="bar" role="img" aria-label={`${label}: ${value} of ${total} solved`}>
        <div className={`bar-fill bar-${label.toLowerCase()}`} style={{ width: `${pct}%` }} />
      </div>
      <span className="bar-count muted">{value} / {total}</span>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const ctrl = new AbortController();
    getSummary(ctrl.signal)
      .then(setSummary)
      .catch((err) => { if (err?.name !== 'AbortError') setError(err.message || 'Could not load your progress.'); });
    return () => ctrl.abort();
  }, []);

  return (
    <section className="hero">
      <h1>Hi, {user.name.split(' ')[0]} 👋</h1>
      <p className="muted">Your learning dashboard.</p>

      <div className="card">
        <h2>Problem progress</h2>
        {error && <p className="bad">{error}</p>}
        {!summary && !error && <p className="muted">Loading your progress…</p>}
        {summary && (
          <>
            <p className="big-number">
              {summary.solved.total} <span className="muted">of {summary.totals.total} solved ({summary.completionPercent}%)</span>
            </p>
            <Bar label="Easy" value={summary.solved.easy} total={summary.totals.easy} />
            <Bar label="Medium" value={summary.solved.medium} total={summary.totals.medium} />
            <Bar label="Hard" value={summary.solved.hard} total={summary.totals.hard} />
            <ul className="topic-progress">
              {summary.byTopic.filter((t) => t.total > 0).map((t) => (
                <li key={t.key}><span>{t.name}</span><span className="muted">{t.solved} / {t.total}</span></li>
              ))}
            </ul>
          </>
        )}
        <p><Link to="/problems" className="btn small-btn">Browse problems</Link></p>
      </div>

      <div className="card">
        <h2>Account</h2>
        <ul>
          <li>Email: {user.email}</li>
          <li>Sign-in methods: {user.providers.join(', ')}</li>
          <li>Member since: {new Date(user.createdAt).toLocaleDateString()}</li>
        </ul>
      </div>
    </section>
  );
}
