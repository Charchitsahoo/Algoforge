import { useEffect, useState } from 'react';
import { LANGUAGES, getMeta } from '../../lib/problemsApi.js';
import { useCountUp, useInView } from './hooks.js';

function Stat({ label, value, active }) {
  const shown = useCountUp(value, active && value != null);
  return (
    <div className="lp-stat">
      <dt>{label}</dt>
      <dd aria-live="polite">{value == null ? <span className="lp-skel" aria-label="loading" /> : shown}</dd>
    </div>
  );
}

// Every number here is real: the problem and category counts come from the API, the language count from the
// client's language list, and the tool count from the visualizer's own registry. If the API can't be reached
// the two API-backed values stay as a dash instead of showing a guess.
export default function PlatformStats() {
  const [meta, setMeta] = useState({ state: 'loading' });
  const [tools, setTools] = useState(null);
  const [ref, seen] = useInView({ threshold: 0, rootMargin: '0px' });

  useEffect(() => {
    let live = true;
    getMeta().then((m) => live && setMeta({ state: 'ok', total: m.total, topics: m.topics.length })).catch(() => live && setMeta({ state: 'error' }));
    import('../../lib/viz/algorithms.js').then((m) => live && setTools(m.ALGORITHMS.length)).catch(() => {});
    return () => { live = false; };
  }, []);

  const failed = meta.state === 'error';
  const dash = <span className="lp-dash" aria-label="unavailable">–</span>;
  return (
    <section className="lp-stats" aria-label="Platform statistics" ref={ref}>
      <div className="lp-wrap">
        <dl className="lp-stats-grid">
          {failed ? <div className="lp-stat"><dt>Total problems</dt><dd>{dash}</dd></div> : <Stat label="Total problems" value={meta.state === 'ok' ? meta.total : null} active={seen} />}
          <Stat label="Supported languages" value={LANGUAGES.length} active={seen} />
          {failed ? <div className="lp-stat"><dt>DSA categories</dt><dd>{dash}</dd></div> : <Stat label="DSA categories" value={meta.state === 'ok' ? meta.topics : null} active={seen} />}
          <Stat label="Interactive tools" value={tools} active={seen} />
        </dl>
      </div>
    </section>
  );
}
