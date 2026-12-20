import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ALGORITHMS, CATEGORIES, findAlgorithm, randomInput } from '../lib/viz/algorithms.js';
import { FrameView, CodePanel, VarsPanel } from '../components/viz/Views.jsx';

const SPEEDS = [['Slow', 1400], ['Normal', 800], ['Fast', 350], ['Very fast', 120]];

export default function Visualize() {
  const { algo: algoId } = useParams();
  const navigate = useNavigate();
  const algo = findAlgorithm(algoId) || ALGORITHMS[0];
  const [text, setText] = useState(algo.defaultInput);
  const [applied, setApplied] = useState(algo.defaultInput);
  const [error, setError] = useState('');
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(800);
  const lastAlgo = useRef(algo.id);

  // A different algorithm means a different kind of input, so start from its default
  useEffect(() => {
    if (lastAlgo.current !== algo.id) {
      lastAlgo.current = algo.id;
      setText(algo.defaultInput);
      setApplied(algo.defaultInput);
      setError('');
      setStep(0);
      setPlaying(false);
    }
  }, [algo]);

  const parsed = useMemo(() => algo.parse(applied), [algo, applied]);
  const frames = useMemo(() => (parsed.error ? [] : algo.run(parsed.input)), [algo, parsed]);
  const last = frames.length - 1;
  const frame = frames[Math.min(step, last)];

  useEffect(() => {
    if (!playing) return undefined;
    if (step >= last) { setPlaying(false); return undefined; }
    const t = setTimeout(() => setStep((s) => Math.min(s + 1, last)), speed);
    return () => clearTimeout(t);
  }, [playing, step, last, speed]);

  const apply = (value) => {
    const p = algo.parse(value);
    if (p.error) { setError(p.error); return; }
    setError('');
    setApplied(value);
    setStep(0);
    setPlaying(false);
  };
  const onSubmit = (e) => { e.preventDefault(); apply(text); };
  const onRandom = () => { const v = randomInput(algo); setText(v); apply(v); };
  const onPlay = () => {
    if (step >= last) setStep(0);
    setPlaying((p) => !p);
  };

  return (
    <div className="viz-page">
      <h1>Algorithm visualizer</h1>
      <p className="muted">Watch an algorithm run one step at a time, with the pseudocode and variables alongside. Everything runs in your browser.</p>

      <div className="viz-tabs" role="tablist" aria-label="Category">
        {CATEGORIES.map((c) => {
          const first = ALGORITHMS.find((a) => a.category === c);
          return (
            <button key={c} role="tab" aria-selected={algo.category === c} className={`lang-tab ${algo.category === c ? 'active' : ''}`}
              onClick={() => algo.category !== c && navigate(`/visualize/${first.id}`)}>{c}</button>
          );
        })}
      </div>
      <div className="viz-algos">
        {ALGORITHMS.filter((a) => a.category === algo.category).map((a) => (
          <Link key={a.id} to={`/visualize/${a.id}`} className={`chip viz-algo-chip ${a.id === algo.id ? 'viz-algo-on' : ''}`}>{a.name}</Link>
        ))}
      </div>

      <form className="viz-input" onSubmit={onSubmit}>
        <label className="field grow">
          Input
          <input value={text} onChange={(e) => setText(e.target.value)} spellCheck="false" aria-describedby="viz-help" />
        </label>
        <button className="btn" type="submit">Visualize</button>
        <button className="btn ghost-btn" type="button" onClick={onRandom}>Random</button>
      </form>
      <p id="viz-help" className="muted small viz-help">{algo.help}</p>
      {error && <p className="bad small" role="alert">{error}</p>}

      {frame && (
        <>
          <div className="viz-controls">
            <button className="btn ghost-btn" onClick={() => { setStep(0); setPlaying(false); }} disabled={step === 0} aria-label="Back to start">⏮</button>
            <button className="btn ghost-btn" onClick={() => { setStep((s) => Math.max(0, s - 1)); setPlaying(false); }} disabled={step === 0}>◀ Back</button>
            <button className="btn" onClick={onPlay}>{playing ? '⏸ Pause' : step >= last ? '↻ Replay' : '▶ Play'}</button>
            <button className="btn ghost-btn" onClick={() => { setStep((s) => Math.min(last, s + 1)); setPlaying(false); }} disabled={step >= last}>Step ▶</button>
            <label className="field viz-speed">
              Speed
              <select value={speed} onChange={(e) => setSpeed(Number(e.target.value))}>
                {SPEEDS.map(([n, ms]) => <option key={n} value={ms}>{n}</option>)}
              </select>
            </label>
            <span className="muted small viz-count">Step {Math.min(step, last) + 1} / {frames.length}</span>
          </div>
          <input className="viz-slider" type="range" min="0" max={last} value={Math.min(step, last)} aria-label="Step"
            onChange={(e) => { setStep(Number(e.target.value)); setPlaying(false); }} />

          <div className="viz-layout">
            <section className="card viz-stage" aria-live="polite">
              <FrameView frame={frame} />
              <p className="viz-note">{frame.note}</p>
            </section>
            <aside className="viz-side">
              <section className="card">
                <h2>Dry run: {algo.name}</h2>
                <CodePanel code={algo.code} line={frame.line} />
                <p className="muted small viz-complexity">{algo.complexity}</p>
              </section>
              <section className="card">
                <h2>Variables</h2>
                <VarsPanel vars={frame.vars} />
              </section>
            </aside>
          </div>
        </>
      )}
    </div>
  );
}
