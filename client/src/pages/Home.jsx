import { useEffect, useState } from 'react';
import LandingNav from '../components/landing/LandingNav.jsx';
import Hero from '../components/landing/Hero.jsx';
import PlatformStats from '../components/landing/Stats.jsx';
import { Features, HowItWorks, AiSection, PracticePreview, About, FinalCta } from '../components/landing/Sections.jsx';
import VisualizerDemo from '../components/landing/Demo.jsx';
import TopicMarquee from '../components/landing/Marquee.jsx';
import { GrainDefs } from '../components/landing/art/kit.jsx';
import { ScrollProgress } from '../components/landing/fx.jsx';
import { MotionRoot } from '../components/landing/motion.jsx';
import Footer from '../components/landing/Footer.jsx';
import { FALLBACK_PROBLEM, SAMPLE_SLUG } from '../lib/landing.js';
import { getProblem, peekProblem } from '../lib/problemsApi.js';
import { LandingTheme } from '../components/landing/theme.jsx';
import '../landing.css';
import '../landing.theme.css'; // after landing.css: the theme switch and the dark theme

// One real problem from the library feeds both previews. The built-in copy is used only until it loads, or if
// the API can't be reached.
function useSampleProblem() {
  const [problem, setProblem] = useState(() => peekProblem(SAMPLE_SLUG)?.data.problem || FALLBACK_PROBLEM);
  useEffect(() => {
    const ctrl = new AbortController();
    getProblem(SAMPLE_SLUG, ctrl.signal).then((d) => setProblem(d.problem)).catch(() => {});
    return () => ctrl.abort();
  }, []);
  return problem;
}

export default function Home() {
  const problem = useSampleProblem();

  useEffect(() => {
    document.title = 'AlgoForge: master DSA with practice, visualizations and AI hints';
    document.documentElement.classList.add('lp-smooth'); // smooth anchor scrolling only while this page is open
    return () => document.documentElement.classList.remove('lp-smooth');
  }, []);

  return (
    <MotionRoot>
    <LandingTheme>
    <div className="lp">
      <a className="lp-skip" href="#lp-main">Skip to content</a>
      <GrainDefs />
      <ScrollProgress />
      <LandingNav />
      <div id="lp-main" tabIndex={-1}>
        <Hero />
        <PlatformStats />
        <TopicMarquee />
        <Features />
        <VisualizerDemo />
        <HowItWorks />
        <AiSection />
        <PracticePreview problem={problem} />
        <About />
        <FinalCta />
      </div>
      <Footer />
    </div>
    </LandingTheme>
    </MotionRoot>
  );
}
