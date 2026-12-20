import { Link } from 'react-router-dom';
import Icon from './Icon.jsx';
import CodeBlock from './CodeBlock.jsx';
import { HERO_CODE } from '../../lib/landing.js';

function WorkspaceIllustration({ problem }) {
  const examples = (problem.examples || []).slice(0, 3);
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
        <CodeBlock code={HERO_CODE} lang="python" />
        <div className="lp-split">
          <div className="lp-panel">
            <div className="lp-panel-title"><Icon name="check" size={14} /> Example cases <span>{examples.length}/{examples.length} match</span></div>
            <ul>
              {examples.map((e, i) => (
                <li key={i}><Icon name="check" size={13} /><span>{e.inputText}</span><em>{e.outputText}</em></li>
              ))}
            </ul>
          </div>
          <div className="lp-panel lp-panel-ai">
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
  return (
    <section className="lp-hero" aria-labelledby="lp-hero-title">
      <div className="lp-glow lp-glow-a" aria-hidden="true" />
      <div className="lp-glow lp-glow-b" aria-hidden="true" />
      <div className="lp-wrap lp-hero-grid">
        <div className="lp-hero-copy">
          <p className="lp-eyebrow"><span className="lp-pulse" aria-hidden="true" /> DSA practice, visualizers and AI hints in one place</p>
          <h1 id="lp-hero-title">
            Master DSA. Build Logic.<br />
            <span className="lp-gradient-text">Become a Better Developer.</span>
          </h1>
          <p className="lp-lead">
            Your complete workspace for mastering Data Structures and Algorithms. Practice problems, visualize algorithms, understand your mistakes, and accelerate your coding journey.
          </p>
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
          <WorkspaceIllustration problem={problem} />
        </div>
      </div>
    </section>
  );
}
