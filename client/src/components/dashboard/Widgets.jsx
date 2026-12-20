import { Link } from 'react-router-dom';
import { activityLevel, timeAgo, toWeeks, verdictLabel, LANG_LABELS } from '../../lib/dashboard.js';

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

export function StreakCards({ activity, submissions }) {
  const rate = submissions.total ? Math.round((submissions.accepted / submissions.total) * 100) : null;
  return (
    <div className="stat-grid">
      <div className="stat-card">
        <span className="stat-value">{activity.currentStreak}<small> {activity.currentStreak === 1 ? 'day' : 'days'}</small></span>
        <span className="stat-label">Current streak</span>
        <span className="muted stat-note">{activity.practicedToday ? 'You practised today' : activity.currentStreak ? 'Submit today to keep it going' : 'Submit a solution to start one'}</span>
      </div>
      <div className="stat-card">
        <span className="stat-value">{activity.longestStreak}<small> {activity.longestStreak === 1 ? 'day' : 'days'}</small></span>
        <span className="stat-label">Longest streak</span>
        <span className="muted stat-note">Within the last {activity.windowDays} days</span>
      </div>
      <div className="stat-card">
        <span className="stat-value">{activity.activeDays}</span>
        <span className="stat-label">Active days</span>
        <span className="muted stat-note">{plural(submissions.total, 'submission')}</span>
      </div>
      <div className="stat-card">
        <span className="stat-value">{rate === null ? '–' : `${rate}%`}</span>
        <span className="stat-label">Accepted</span>
        <span className="muted stat-note">{submissions.accepted} of {submissions.total} submissions</span>
      </div>
    </div>
  );
}

export function ActivityCalendar({ days }) {
  const weeks = toWeeks(days);
  const total = days.reduce((n, d) => n + d.count, 0);
  return (
    <div>
      <p className="muted stat-note">{plural(total, 'submission')} in the last {days.length / 7} weeks</p>
      <div className="calendar" role="img" aria-label={`Practice calendar, ${plural(total, 'submission')} in the last ${days.length / 7} weeks`}>
        {weeks.map((w, i) => (
          <div className="cal-week" key={i}>
            {w.map((d, j) => d
              ? <span key={d.date} className={`cal-day lvl-${activityLevel(d.count)}`} title={`${d.date}: ${plural(d.count, 'submission')}`} />
              : <span key={`b${j}`} className="cal-day blank" />)}
          </div>
        ))}
      </div>
      <p className="cal-legend muted">Less {[0, 1, 2, 3, 4].map((l) => <span key={l} className={`cal-day lvl-${l}`} />)} More</p>
    </div>
  );
}

export function RecentSubmissions({ items }) {
  if (!items.length) return <p className="muted">No submissions yet. Open a problem and press Submit.</p>;
  return (
    <ul className="recent-list">
      {items.map((r, i) => (
        <li key={`${r.slug}-${r.createdAt}-${i}`}>
          <Link to={`/problems/${r.slug}`}>{r.title}</Link>
          <span className={`verdict ${r.verdict === 'accepted' ? 'good' : 'bad'}`}>{verdictLabel(r.verdict)}{r.verdict !== 'accepted' && r.total ? ` (${r.passed ?? 0}/${r.total})` : ''}</span>
          <span className="muted recent-meta">{LANG_LABELS[r.language] || r.language} · {timeAgo(r.createdAt)}</span>
        </li>
      ))}
    </ul>
  );
}

export function WeakTopics({ items }) {
  if (!items.length) return <p className="muted">Nothing to flag. Topics where you have tried problems without solving them show up here.</p>;
  return (
    <ul className="weak-list">
      {items.map((t) => (
        <li key={t.key}>
          <Link to={`/problems?topic=${t.key}&status=attempted`}>{t.name}</Link>
          <span className="muted">{t.unsolved} unsolved of {t.attempted} tried · {t.solveRate}% solved</span>
        </li>
      ))}
    </ul>
  );
}

export function NextProblem({ next }) {
  if (!next) return <p className="muted">You have solved every problem. Impressive!</p>;
  return (
    <div>
      <p className="next-title"><Link to={`/problems/${next.slug}`}>{next.title}</Link> <span className={`badge badge-${next.difficulty}`}>{next.difficulty}</span></p>
      <p className="muted">{next.topicName} · {next.reason}</p>
      <p><Link to={`/problems/${next.slug}`} className="btn small-btn">Open problem</Link></p>
    </div>
  );
}
