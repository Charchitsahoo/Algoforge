import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import Icon from './Icon.jsx';
import Reveal from './Reveal.jsx';
import CodeBlock from './CodeBlock.jsx';
import RichText from '../RichText.jsx';
import Art from './Art.jsx';
import { useGlow, useScrollFill } from './fx.jsx';
import { FEATURES, STEPS, HINT_LEVELS, previewText } from '../../lib/landing.js';
import { LANGUAGES } from '../../lib/problemsApi.js';

const HUES = [222, 262, 190, 152, 36, 330]; // one quiet accent per feature card

function FeatureCard({ f, i }) {
  const glow = useGlow();
  return (
    <Reveal delay={(i % 3) * 70} as="article" className="lp-feature lp-spot" style={{ '--h': HUES[i] }}>
      <div ref={glow} className="lp-feature-inner">
        <Link to={f.to} className="lp-feature-link" aria-label={`${f.title}: ${f.cta}`}>
          <span className="lp-feature-art" aria-hidden="true"><Art kind={f.icon === 'list' ? 'list' : f.icon} /></span>
          <span className="lp-feature-top">
            <span className="lp-feature-icon"><Icon name={f.icon} size={20} /></span>
            <span className="lp-feature-num" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
          </span>
          <h3>{f.title}</h3>
          <p>{f.text}</p>
          <span className="lp-feature-cta">{f.cta} <Icon name="arrow" size={15} /></span>
        </Link>
      </div>
    </Reveal>
  );
}

export function Features() {
  return (
    <section className="lp-section" id="features" aria-labelledby="lp-features-title" tabIndex={-1}>
      <div className="lp-wrap">
        <Reveal className="lp-head">
          <p className="lp-kicker">Features</p>
          <h2 id="lp-features-title">Everything You Need to Master DSA</h2>
        </Reveal>
        <div className="lp-feature-grid">
          {FEATURES.map((f, i) => <FeatureCard key={f.title} f={f} i={i} />)}
        </div>
      </div>
    </section>
  );
}

export function HowItWorks() {
  const [ref, fill] = useScrollFill();
  return (
    <section className="lp-section lp-section-alt" aria-labelledby="lp-how-title">
      <div className="lp-wrap">
        <Reveal className="lp-head">
          <p className="lp-kicker">How AlgoForge works</p>
          <h2 id="lp-how-title">From first problem to real understanding</h2>
        </Reveal>
        <ol className="lp-steps" ref={ref} style={{ '--fill': fill }}>
          {STEPS.map((s, i) => (
            <Reveal key={s.n} as="li" delay={i * 90} className={`lp-step${fill >= (i + 0.35) / STEPS.length ? ' lit' : ''}`}>
              <span className="lp-step-n" aria-hidden="true">{s.n}</span>
              <span className="lp-step-icon"><Icon name={s.icon} size={22} /></span>
              <h3><span className="sr-only">Step {s.n}: </span>{s.title}</h3>
              <p>{s.text}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

const CAPS = [
  { icon: 'lightbulb', title: 'Smart hints without spoilers', text: 'Choose a nudge, a stronger hint or a step-by-step outline. The tutor never writes the full solution.' },
  { icon: 'search', title: 'Code analysis and debugging', text: 'When a submission fails, ask what is wrong and get a pointer to the idea or line to look at.' },
  { icon: 'zap', title: 'Complexity and better approaches', text: 'Outlines come with the expected time and space cost, and every problem has approach notes.' },
];

export function AiSection() {
  const [level, setLevel] = useState(2);
  const hint = HINT_LEVELS.find((h) => h.level === level);
  return (
    <section className="lp-section" aria-labelledby="lp-ai-title">
      <div className="lp-wrap lp-ai-grid">
        <Reveal>
          <p className="lp-kicker">AI tutor</p>
          <h2 id="lp-ai-title">Your Personal AI Coding Companion</h2>
          <p className="lp-sub">Go beyond finding the correct answer. Understand the logic behind every problem with intelligent AI assistance.</p>
          <ul className="lp-caps">
            {CAPS.map((c) => (
              <li key={c.title}>
                <span className="lp-cap-icon"><Icon name={c.icon} size={18} /></span>
                <div><h3>{c.title}</h3><p>{c.text}</p></div>
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal delay={100} className="lp-chat">
          <div className="lp-chat-bar"><Icon name="sparkles" size={15} /> AI tutor <span className="lp-illus-tag static">Example</span></div>
          <div className="lp-bubble lp-bubble-user">My two-sum solution times out on big inputs. Why?</div>
          <div className="lp-levels" role="tablist" aria-label="Hint level (example)">
            {HINT_LEVELS.map((h) => (
              <button key={h.level} type="button" role="tab" aria-selected={level === h.level} className={level === h.level ? 'on' : ''} onClick={() => setLevel(h.level)}>
                {h.level}. {h.label}
              </button>
            ))}
          </div>
          <div className="lp-bubble lp-bubble-ai" key={level} role="tabpanel" aria-live="polite">
            <p>{hint.text}</p>
            <div className="lp-bubble-meta"><span>Hint level {hint.level}</span><span>No full solution</span></div>
          </div>
          <p className="lp-chat-note">Pick a level to see how much help each one gives. A written example, not a live reply.</p>
        </Reveal>
      </div>
    </section>
  );
}

const LANG_LABEL = Object.fromEntries(LANGUAGES.map((l) => [l.key, l.label]));

export function PracticePreview({ problem }) {
  const [lang, setLang] = useState('python');
  const code = problem.starters?.[lang] || problem.starters?.python || '';
  const examples = (problem.examples || []).slice(0, 3);
  const to = `/problems/${problem.slug}`;
  return (
    <section className="lp-section lp-section-alt" aria-labelledby="lp-practice-title">
      <div className="lp-wrap">
        <Reveal className="lp-head">
          <p className="lp-kicker">The workspace</p>
          <h2 id="lp-practice-title">Read, code and check, all on one screen</h2>
          <p className="lp-sub">This is a real problem from the library. Open it to write code, run it and submit.</p>
        </Reveal>
        <Reveal className="lp-workspace">
          <div className="lp-ws-left">
            <div className="lp-prob-head">
              <h3>{problem.title}</h3>
              <span className={`lp-diff lp-diff-${problem.difficulty}`}>{problem.difficulty}</span>
            </div>
            <RichText text={previewText(problem.description)} className="lp-ws-text" />
            <p className="lp-ws-label">Examples</p>
            <ul className="lp-ws-examples">
              {examples.map((e, i) => (
                <li key={i}><span>{e.inputText}</span><em>{e.outputText}</em></li>
              ))}
            </ul>
          </div>
          <div className="lp-ws-right">
            <div className="lp-ws-toolbar">
              <div className="lp-lang" role="tablist" aria-label="Preview language">
                {LANGUAGES.map((l) => (
                  <button key={l.key} type="button" role="tab" aria-selected={lang === l.key} className={lang === l.key ? 'on' : ''} onClick={() => setLang(l.key)}>{l.label}</button>
                ))}
              </div>
              <div className="lp-ws-actions">
                <Link to={to} className="lp-btn lp-btn-ghost lp-btn-sm"><Icon name="play" size={14} /> Run</Link>
                <Link to={to} className="lp-btn lp-btn-primary lp-btn-sm">Submit</Link>
              </div>
            </div>
            <CodeBlock code={code} lang={lang === 'python' ? 'python' : 'generic'} label={`${LANG_LABEL[lang]} starter code`} />
            <div className="lp-ws-results">
              <p className="lp-ws-label">Test cases</p>
              <ul>
                {examples.map((e, i) => (
                  <li key={i}>
                    <span className="lp-case-state">Not run yet</span>
                    <span className="lp-case-in">{e.inputText}</span>
                    <span className="lp-case-out">expected {e.outputText}</span>
                  </li>
                ))}
              </ul>
              <p className="lp-ws-note">Run and Submit open this problem, where your code is really executed and judged.</p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export function About() {
  return (
    <section className="lp-section" id="about" aria-labelledby="lp-about-title" tabIndex={-1}>
      <div className="lp-wrap lp-about">
        <Reveal>
          <p className="lp-kicker">About</p>
          <h2 id="lp-about-title">Built to teach, not to hand out answers</h2>
        </Reveal>
        <Reveal delay={80}>
          <p>
            AlgoForge is a practice platform for data structures and algorithms. Every submission is checked on the server against hidden tests, your code runs in a separate execution service rather than on the site itself, and the hints are designed to move you forward without giving the solution away.
          </p>
          <p className="lp-muted">Built with React, Express and MongoDB.</p>
        </Reveal>
      </div>
    </section>
  );
}

export function FinalCta() {
  const { user } = useAuth();
  const glow = useGlow();
  return (
    <section className="lp-cta" aria-labelledby="lp-cta-title">
      <div className="lp-wrap">
        <div className="lp-cta-wrap" ref={glow}>
        <Reveal className="lp-cta-card">
          <h2 id="lp-cta-title">Your Next Coding Breakthrough Starts Here.</h2>
          <p>Stop memorizing solutions. Start understanding algorithms.</p>
          <Link to={user ? '/problems' : '/register'} className="lp-btn lp-btn-light lp-btn-lg">Start Your DSA Journey <Icon name="arrow" size={18} /></Link>
        </Reveal>
        </div>
      </div>
    </section>
  );
}
