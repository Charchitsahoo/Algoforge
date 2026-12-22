import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon, { Logo } from './Icon.jsx';
import { REPO_URL } from '../../lib/landing.js';
import { ThemePicker } from './theme.jsx';
import { api } from '../../lib/api.js';

// The old home page showed the API and database status. It lives on as a small line in the footer.
function Status() {
  const [s, setS] = useState({ state: 'checking' });
  useEffect(() => {
    const ctrl = new AbortController();
    const t0 = performance.now();
    api('/health', { signal: ctrl.signal })
      .then((d) => setS({ state: d.status === 'ok' ? 'ok' : 'bad', ms: Math.round(performance.now() - t0) }))
      .catch((e) => { if (e?.name !== 'AbortError') setS({ state: 'bad' }); });
    return () => ctrl.abort();
  }, []);
  const text = s.state === 'checking' ? 'Checking service status…' : s.state === 'ok' ? `All systems normal (${s.ms} ms)` : 'Service unavailable right now';
  return <p className="lp-status" role="status"><span className={`lp-status-dot ${s.state}`} aria-hidden="true" />{text}</p>;
}

export default function Footer() {
  return (
    <footer className="lp-footer">
      <div className="lp-wrap lp-footer-grid">
        <div className="lp-footer-brand">
          <Link to="/" className="lp-brand" aria-label="AlgoForge home"><Logo size={26} /><span>AlgoForge</span></Link>
          <p>Practice data structures and algorithms with a code editor, step-by-step visualizers and an AI tutor that teaches instead of spoiling.</p>
        </div>
        <nav aria-label="Platform">
          <h3>Platform</h3>
          <ul>
            <li><Link to="/problems">Problems</Link></li>
            <li><Link to="/visualize">Visualizer</Link></li>
            <li><Link to="/dashboard">Dashboard</Link></li>
            <li><Link to="/login">Sign in</Link></li>
          </ul>
        </nav>
        <nav aria-label="Features">
          <h3>Features</h3>
          <ul>
            <li><a href="#features">Overview</a></li>
            <li><Link to="/visualize">Dry runs</Link></li>
            <li><a href="#about">About</a></li>
          </ul>
        </nav>
        <nav aria-label="Project">
          <h3>Project</h3>
          <ul>
            <li><a href={REPO_URL} target="_blank" rel="noopener noreferrer" className="lp-gh"><Icon name="github" size={16} /> GitHub</a></li>
          </ul>
        </nav>
      </div>
      <div className="lp-wrap">
        <div className="lp-footer-bottom">
          <p>&copy; {new Date().getFullYear()} AlgoForge. All rights reserved.</p>
          <ThemePicker />
          <Status />
        </div>
      </div>
    </footer>
  );
}
