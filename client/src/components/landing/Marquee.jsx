import { useEffect, useState } from 'react';
import { getMeta } from '../../lib/problemsApi.js';

// A slow, endless strip of the real topic names from the library. Hidden until the API has answered, and it
// pauses on hover and when the visitor prefers reduced motion.
export default function TopicMarquee() {
  const [topics, setTopics] = useState([]);
  useEffect(() => {
    let live = true;
    getMeta().then((m) => live && setTopics(m.topics.map((t) => t.name))).catch(() => {});
    return () => { live = false; };
  }, []);
  if (!topics.length) return null;
  const row = (hidden) => (
    <ul className="lp-marquee-row" aria-hidden={hidden || undefined}>
      {topics.map((t) => <li key={t}>{t}</li>)}
    </ul>
  );
  return (
    <div className="lp-marquee" role="region" aria-label="Topics covered">
      <div className="lp-marquee-track">{row(false)}{row(true)}</div>
    </div>
  );
}
