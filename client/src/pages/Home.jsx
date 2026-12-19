import { useEffect, useState } from 'react';
import { api } from '../lib/api.js';

export default function Home() {
  const [health, setHealth] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const ctrl = new AbortController();
    const t0 = performance.now();
    api('/health', { signal: ctrl.signal })
      .then((d) => setHealth({ ...d, roundTripMs: Math.round(performance.now() - t0) }))
      .catch((e) => e.name !== 'AbortError' && setError(e.message));
    return () => ctrl.abort();
  }, []);

  return (
    <section className="hero">
      <h1>Master DSA, one step at a time.</h1>
      <p className="muted">Interactive visualizations, dry runs, categorized practice and AI hints.</p>

      <div className="card">
        <h2>System status</h2>
        {error && <p className="bad">API unreachable: {error}</p>}
        {!error && !health && <p className="muted">Checking…</p>}
        {health && (
          <ul>
            <li>API: <b className={health.status === 'ok' ? 'good' : 'bad'}>{health.status}</b></li>
            <li>Database: <b>{health.db}</b> ({health.dbLatencyMs} ms ping)</li>
            <li>Browser → API round trip: {health.roundTripMs} ms</li>
          </ul>
        )}
      </div>
    </section>
  );
}
