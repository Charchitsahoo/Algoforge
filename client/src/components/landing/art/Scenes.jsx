import { BUILD_COLORS, Building, Cloud, Confetti, C, Person, Stars, Sun, grain } from './kit.jsx';
import { prefersReducedMotion } from '../fx.jsx';
import { m } from 'motion/react';

const rise = { hide: { y: 210 }, show: (i) => ({ y: 0, transition: { type: 'spring', stiffness: 80, damping: 13, delay: 0.1 + i * 0.07 } }) };
const jump = { hide: { y: 120 }, show: (i) => ({ y: 0, transition: { type: 'spring', stiffness: 170, damping: 11, delay: 0.75 + i * 0.14 } }) };

const W = { width: '100%', height: '100%' };

// "How it works" pictures (viewBox 200 x 120)
export function StepArt({ n }) {
  if (n === '01') {
    return (
      <svg viewBox="0 0 200 120" style={W} aria-hidden="true" focusable="false">
        {[[C.pink, -14, 0], [C.yellow, 0, 0], [C.blue, 14, 0]].map(([c, r], i) => (
          <g key={i} className={`s-card s-card-${i}`} transform={`translate(100 118) rotate(${r})`}>
            <rect x="-34" y="-92" width="68" height="88" rx="12" fill={c} style={grain} />
            <rect x="-22" y="-76" width="30" height="6" rx="3" fill="#fff" opacity="0.9" />
            <rect x="-22" y="-62" width="44" height="5" rx="2.5" fill="#fff" opacity="0.6" />
            <rect x="-22" y="-50" width="36" height="5" rx="2.5" fill="#fff" opacity="0.6" />
            <circle cx="16" cy="-20" r="9" fill="#fff" opacity="0.85" /><path d="M12 -20 l3 3 l6 -7" stroke={c} strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        ))}
      </svg>
    );
  }
  if (n === '02') {
    return (
      <svg viewBox="0 0 200 120" style={W} aria-hidden="true" focusable="false">
        <rect x="38" y="16" width="124" height="80" rx="12" fill="#1d2130" />
        <rect x="48" y="28" width="40" height="6" rx="3" fill={C.violet} /><rect x="58" y="42" width="66" height="6" rx="3" fill={C.blue} /><rect x="58" y="56" width="46" height="6" rx="3" fill="#8e96b5" /><rect x="48" y="70" width="30" height="6" rx="3" fill={C.violet} />
        <g className="s-play"><circle cx="146" cy="78" r="16" fill={C.green} style={grain} /><path d="M141 70 l14 8 l-14 8z" fill="#fff" /></g>
        <rect x="22" y="98" width="156" height="9" rx="4.5" fill="#cfd5e6" /><rect x="84" y="98" width="32" height="5" rx="2.5" fill="#b5bdd6" />
        <circle cx="26" cy="30" r="7" fill={C.yellow} /><circle cx="176" cy="26" r="5" fill={C.pink} />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 200 120" style={W} aria-hidden="true" focusable="false">
      <g className="s-trophy">
        <path d="M78 24 h44 v30 a22 22 0 0 1 -44 0z" fill={C.yellow} style={grain} />
        <path d="M78 32 h-14 a14 14 0 0 0 14 22 M122 32 h14 a14 14 0 0 1 -14 22" stroke={C.yellow} strokeWidth="6" fill="none" strokeLinecap="round" />
        <rect x="94" y="72" width="12" height="16" rx="3" fill="#e0a21a" /><rect x="80" y="88" width="40" height="10" rx="5" fill="#e0a21a" />
        <path d="M100 34 l3 7 l8 1 l-6 5 l2 8 l-7 -4 l-7 4 l2 -8 l-6 -5 l8 -1z" fill="#fff" opacity="0.9" />
      </g>
      <g className="s-spark"><path d="M40 40 l3 8 l8 3 l-8 3 l-3 8 l-3 -8 l-8 -3 l8 -3z" fill={C.pink} /><path d="M164 30 l2.4 6 l6 2.4 l-6 2.4 l-2.4 6 l-2.4 -6 l-6 -2.4 l6 -2.4z" fill={C.blue} /></g>
      <circle cx="152" cy="88" r="6" fill={C.green} /><circle cx="44" cy="92" r="5" fill={C.red} />
    </svg>
  );
}

// Closing scene (viewBox 1000 x 240, anchored to the bottom of the panel)
export function CtaScene() {
  const animate = !prefersReducedMotion();
  const hs = [92, 130, 70, 156, 104, 120, 84, 148, 76, 118];
  return (
    <m.svg viewBox="0 0 1000 240" preserveAspectRatio="xMidYMax slice" className="lp-cta-svg" aria-hidden="true" focusable="false" initial="hide" whileInView="show" viewport={{ once: true, amount: 0.35 }}>
      <Stars spots={[[40, 40, 1.8], [220, 24, 1.4], [300, 60, 1.2], [372, 18, 1.8], [620, 22, 1.4], [690, 58, 1.8], [742, 16, 1.2], [860, 18, 1.5], [966, 30, 1.7]]} />
      <Cloud x={90} y={26} s={0.9} drift={20} dur={28} animate={animate} fill="#fff" />
      <Cloud x={780} y={40} s={0.7} drift={-18} dur={24} animate={animate} fill="#fff" />
      <Sun x={900} y={52} r={20} animate={animate} />
      {hs.map((h, i) => (
        <g key={i} transform={`translate(${30 + i * 98} 190)`}><m.g custom={i} variants={rise}><Building w={66} h={h} color={BUILD_COLORS[i % BUILD_COLORS.length]} windows /></m.g></g>
      ))}
      <path d="M0 196 C180 176 360 200 520 192 S860 176 1000 190 L1000 240 L0 240Z" className="sc-hill" fill={C.green} style={grain} />
      <path d="M0 220 C200 206 420 226 600 218 S900 206 1000 214 L1000 240 L0 240Z" className="sc-hill-near" fill="#27935a" style={grain} />
      <m.g custom={0} variants={jump}><Person x={250} y={228} s={0.95} pose="cheer" top={C.red} bottom={C.ink} hair="#3a2b2b" skin={C.skinB} animate={animate} /></m.g>
      <m.g custom={1} variants={jump}><Person x={500} y={232} s={1} pose="wave" top={C.yellow} bottom="#2b3a67" hair="#7a3b1d" skin={C.skinA} animate={animate} /></m.g>
      <m.g custom={2} variants={jump}><Person x={760} y={228} s={0.95} pose="cheer" top={C.blue} bottom={C.ink} hair={C.ink} skin={C.skinC} animate={animate} /></m.g>
      <Confetti w={1000} h={150} n={26} animate={animate} />
    </m.svg>
  );
}
