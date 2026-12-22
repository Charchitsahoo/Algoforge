import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import Icon from './Icon.jsx';
import CodeBlock from './CodeBlock.jsx';
import HeroScene from './art/HeroScene.jsx';
import { HERO_CODE } from '../../lib/landing.js';
import { useTyped, WordReveal } from './fx.jsx';
import { useInView } from './hooks.js';
import { Magnetic, RiseText } from './motion.jsx';

const TITLE = ['Master', 'DSA.', 'Build', 'Logic.'];

// The picture's overlay cards: code that types itself out, then a pass chip and a hint appear. A picture of the
// product, not a running editor.
function FloatingCards() {
  const typed = useTyped(HERO_CODE, true);
  const finished = typed >= HERO_CODE.length;
  return (
    <>
      <div className="lp-float lp-float-code" aria-hidden="true">
        <div className="lp-float-bar"><span className="lp-dots"><i /><i /><i /></span><span>solution.py</span></div>
        <div className="lp-typed"><CodeBlock code={HERO_CODE.slice(0, typed) + (finished ? '' : '\u258c')} lang="python" /></div>
      </div>
      <div className={`lp-float lp-float-ok${finished ? ' go' : ''}`} aria-hidden="true">
        <Icon name="check" size={15} /> 3 of 3 examples pass
      </div>
      <p className={`lp-hintbar${finished ? ' go' : ''}`} aria-hidden="true">
        <Icon name="sparkles" size={16} />
        <span><b>Hint 2.</b> You already look at each value once. What could you remember so the matching partner is found instantly?</span>
        <em>Illustration</em>
      </p>
    </>
  );
}

export default function Hero() {
  const [leadRef, leadSeen] = useInView({ threshold: 0.1 });
  return (
    <section className="lp-hero" aria-labelledby="lp-hero-title">
      <div className="lp-wrap lp-hero-grid">
        <div className="lp-hero-copy">
          <p className="lp-eyebrow"><span className="lp-pulse" aria-hidden="true" /> DSA practice, visualizers and AI hints in one place</p>
          <h1 id="lp-hero-title">
            {TITLE.map((w, i) => <Fragment key={w}><RiseText delay={0.05 + i * 0.07}>{w}</RiseText>{' '}</Fragment>)}<br />
            <RiseText delay={0.36} className="lp-gradient-text">Become a Better</RiseText>{' '}
            <RiseText delay={0.46} className="lp-gradient-text lp-gradient-b">Developer.</RiseText>
          </h1>
          <div ref={leadRef}>
            <WordReveal className="lp-lead" seen={leadSeen} text="Your complete workspace for mastering Data Structures and Algorithms. Practice problems, visualize algorithms, understand your mistakes, and accelerate your coding journey." />
          </div>
          <div className="lp-cta-row">
            <Magnetic><Link to="/problems" className="lp-btn lp-btn-primary lp-btn-lg">Start Practicing <Icon name="arrow" size={18} /></Link></Magnetic>
            <a href="#features" className="lp-btn lp-btn-ghost lp-btn-lg">Explore Features</a>
          </div>
          <ul className="lp-trust">
            <li><Icon name="layers" size={16} /> Structured DSA Practice</li>
            <li><Icon name="branch" size={16} /> Interactive Visualizations</li>
            <li><Icon name="sparkles" size={16} /> AI-Powered Hints</li>
          </ul>
        </div>
        <div className="lp-hero-visual">
          <div className="lp-scene-wrap">
            <HeroScene />
            <FloatingCards />
          </div>
        </div>
      </div>
    </section>
  );
}
