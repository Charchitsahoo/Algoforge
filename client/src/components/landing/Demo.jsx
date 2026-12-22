import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { m } from 'motion/react';
import Icon from './Icon.jsx';
import Reveal from './Reveal.jsx';
import { bubbleFrames, DEMO_ARRAY } from '../../lib/landing.js';
import { prefersReducedMotion } from './fx.jsx';
import { BUILD_COLORS } from './art/kit.jsx';

const shuffled = () => {
  const a = DEMO_ARRAY.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a.every((v, i) => v === DEMO_ARRAY.slice().sort((x, y) => x - y)[i]) ? DEMO_ARRAY.slice() : a;
};

// A tiny working bubble sort the visitor can step through, play and shuffle. It runs in the browser on a
// seven-number array and has nothing to do with the server.
export default function VisualizerDemo() {
  const [input, setInput] = useState(DEMO_ARRAY);
  const frames = useMemo(() => bubbleFrames(input), [input]);
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const timer = useRef(0);
  const f = frames[i];
  const last = i >= frames.length - 1;

  useEffect(() => {
    if (!playing) return undefined;
    if (last) { setPlaying(false); return undefined; }
    timer.current = setTimeout(() => setI((v) => v + 1), prefersReducedMotion() ? 700 : 420);
    return () => clearTimeout(timer.current);
  }, [playing, i, last]);

  const reset = (arr) => { setInput(arr); setI(0); setPlaying(false); };
  const status = last ? 'Sorted.' : f.swapped ? `Swapped ${f.arr[f.a]} and ${f.arr[f.b]}.` : `Comparing ${f.arr[f.a]} and ${f.arr[f.b]}.`;
  const max = Math.max(...DEMO_ARRAY);

  return (
    <section className="lp-section lp-section-alt" aria-labelledby="lp-demo-title">
      <div className="lp-wrap lp-demo">
        <Reveal className="lp-demo-copy">
          <p className="lp-kicker">Visualizer</p>
          <h2 id="lp-demo-title">Watch an algorithm think</h2>
          <p className="lp-sub">Step through bubble sort one comparison at a time. The full visualizer does the same for sorting, searching, graphs and more, with the code line highlighted at each step.</p>
          <Link to="/visualize" className="lp-btn lp-btn-ghost">Open the visualizer <Icon name="arrow" size={16} /></Link>
        </Reveal>
        <Reveal delay={100} className="lp-demo-card">
          <div className="lp-demo-bars" role="img" aria-label={`Bubble sort demo. ${status}`}>
            {f.arr.map((v, k) => {
              const cls = last || k >= f.arr.length - f.done ? 'is-done' : k === f.a || k === f.b ? (f.swapped ? 'is-swap' : 'is-cmp') : '';
              return (
                <m.div key={v} layout="position" transition={{ type: 'spring', stiffness: 330, damping: 26 }} className="lp-demo-col">
                  <div className={`lp-demo-bar ${cls}`} style={{ height: `${(v / max) * 100}%`, '--c': BUILD_COLORS[(v - 1) % BUILD_COLORS.length] }} />
                  <span>{v}</span>
                </m.div>
              );
            })}
          </div>
          <p className="lp-demo-status" aria-live="polite">{status}</p>
          <div className="lp-demo-controls">
            <button type="button" className="lp-btn lp-btn-primary lp-btn-sm" onClick={() => { if (last) reset(input); setPlaying((p) => !p); }}>
              <Icon name={playing ? 'pause' : 'play'} size={14} /> {playing ? 'Pause' : last ? 'Replay' : 'Play'}
            </button>
            <button type="button" className="lp-btn lp-btn-ghost lp-btn-sm" disabled={last} onClick={() => { setPlaying(false); setI((v) => Math.min(v + 1, frames.length - 1)); }}>Step</button>
            <button type="button" className="lp-btn lp-btn-ghost lp-btn-sm" onClick={() => reset(shuffled())}>Shuffle</button>
            <span className="lp-demo-count">Step {i + 1} of {frames.length}</span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
