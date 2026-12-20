import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { getSummary, getStats } from '../lib/problemsApi.js';
import { StreakCards, ActivityCalendar, RecentSubmissions, WeakTopics, NextProblem } from '../components/dashboard/Widgets.jsx';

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
  const [stats, setStats] = useState(null);
  const [statsError, setStatsError] = useState('');

  useEffect(() => {
    const ctrl = new AbortController();
    getSummary(ctrl.signal)
      .then(setSummary)
      .catch((err) => { if (err?.name !== 'AbortError') setError(err.message || 'Could not load your progress.'); });
    getStats(ctrl.signal)
      .then(setStats)
      .catch((err) => { if (err?.name !== 'AbortError') setStatsError(err.message || 'Could not load your activity.'); });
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
        <h2>Activity</h2>
        {statsError && <p className="bad">{statsError}</p>}
        {!stats && !statsError && <p className="muted">Loading your activity…</p>}
        {stats && (
          <>
            <StreakCards activity={stats.activity} submissions={stats.submissions} />
            <ActivityCalendar days={stats.activity.days} />
            <p className="muted stat-note">Streaks and the calendar use your last {stats.activity.windowDays} days of submissions.</p>
          </>
        )}
      </div>

      {stats && (
        <div className="dash-grid">
          <div className="card">
            <h2>Next problem to try</h2>
            <NextProblem next={stats.next} />
          </div>
          <div className="card">
            <h2>Weak spots</h2>
            <WeakTopics items={stats.weakTopics} />
          </div>
        </div>
      )}

      {stats && (
        <div className="card">
          <h2>Recent submissions</h2>
          <RecentSubmissions items={stats.recent} />
        </div>
      )}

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
