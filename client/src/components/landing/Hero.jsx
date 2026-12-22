import { Link } from 'react-router-dom';
import Icon from './Icon.jsx';
import CodeBlock from './CodeBlock.jsx';
import { HERO_CODE } from '../../lib/landing.js';
import { Tilt, useGlow, useTyped, WordReveal } from './fx.jsx';
import { useInView } from './hooks.js';

function WorkspaceIllustration({ problem }) {
  const examples = (problem.examples || []).slice(0, 3);
  // The code types itself out once, then the example cases tick off one by one. A picture, not a running editor.
  const typed = useTyped(HERO_CODE, true);
  const finished = typed >= HERO_CODE.length;
  return (
    <div className="lp-window" aria-hidden="true">
      <div className="lp-window-bar">
        <span className="lp-dots"><i /><i /><i /></span>
        <span className="lp-window-title">{problem.title}</span>
        <span className="lp-chip">Python</span>
      </div>
      <div className="lp-window-body">
        <div className="lp-prob">
          <div className="lp-prob-head">
            <b>{problem.title}</b>
            <span className={`lp-diff lp-diff-${problem.difficulty}`}>{problem.difficulty}</span>
          </div>
          <p>Find the two indices whose values add up to <code>target</code>.</p>
        </div>
        <div className="lp-typed"><CodeBlock code={HERO_CODE.slice(0, typed) + (finished ? '' : '\u258c')} lang="python" /></div>
        <div className="lp-split">
          <div className={`lp-panel lp-cases${finished ? ' go' : ''}`}>
            <div className="lp-panel-title"><Icon name="check" size={14} /> Example cases <span>{examples.length}/{examples.length} match</span></div>
            <ul>
              {examples.map((e, i) => (
                <li key={i} style={{ '--d': `${i * 260}ms` }}><Icon name="check" size={13} /><span>{e.inputText}</span><em>{e.outputText}</em></li>
              ))}
            </ul>
          </div>
          <div className={`lp-panel lp-panel-ai${finished ? ' go' : ''}`}>
            <div className="lp-panel-title"><Icon name="sparkles" size={14} /> AI hint</div>
            <p>You already look at each value once. What could you remember so the matching partner is found instantly?</p>
          </div>
        </div>
      </div>
      <span className="lp-illus-tag">Illustration</span>
    </div>
  );
}

export default function Hero({ problem }) {
  const glow = useGlow();
  const [leadRef, leadSeen] = useInView({ threshold: 0.1 });
  return (
    <section className="lp-hero lp-spot" aria-labelledby="lp-hero-title" ref={glow}>
      <div className="lp-glow lp-glow-a" aria-hidden="true" />
      <div className="lp-glow lp-glow-b" aria-hidden="true" />
      <div className="lp-wrap lp-hero-grid">
        <div className="lp-hero-copy">
          <p className="lp-eyebrow"><span className="lp-pulse" aria-hidden="true" /> DSA practice, visualizers and AI hints in one place</p>
          <h1 id="lp-hero-title">
            Master DSA. Build Logic.<br />
            <span className="lp-gradient-text">Become a Better Developer.</span>
          </h1>
          <div ref={leadRef}>
            <WordReveal className="lp-lead" seen={leadSeen} text="Your complete workspace for mastering Data Structures and Algorithms. Practice problems, visualize algorithms, understand your mistakes, and accelerate your coding journey." />
          </div>
          <div className="lp-cta-row">
            <Link to="/problems" className="lp-btn lp-btn-primary lp-btn-lg">Start Practicing <Icon name="arrow" size={18} /></Link>
            <a href="#features" className="lp-btn lp-btn-ghost lp-btn-lg">Explore Features</a>
          </div>
          <ul className="lp-trust">
            <li><Icon name="layers" size={16} /> Structured DSA Practice</li>
            <li><Icon name="branch" size={16} /> Interactive Visualizations</li>
            <li><Icon name="sparkles" size={16} /> AI-Powered Hints</li>
          </ul>
        </div>
        <div className="lp-hero-visual">
          <Tilt><WorkspaceIllustration problem={problem} /></Tilt>
        </div>
      </div>
    </section>
  );
}
