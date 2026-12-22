import { useEffect, useMemo, useRef, useState } from 'react';
import { C, BUILD_COLORS, Building, Cloud, Person, Stars, Sun, grain } from './kit.jsx';
import { bubbleFrames, DEMO_ARRAY } from '../../../lib/landing.js';
import { prefersReducedMotion } from '../fx.jsx';
import { m } from 'motion/react';
import { Layer, useParallax } from '../motion.jsx';

// Blossom petals that drift down from the tree: [x, y, delay, duration]
const PETALS = [[70, 150, 0, 9], [118, 170, 2.4, 11], [168, 160, 4.8, 10], [214, 150, 1.3, 12], [240, 140, 6.2, 9.5], [96, 176, 7.6, 11.5]];
const pop = (delay) => ({ initial: { scale: 0, opacity: 0 }, animate: { scale: 1, opacity: 1 }, transition: { type: 'spring', stiffness: 220, damping: 14, delay } });

const BASE = 338;
const X0 = 292;
const STEP = 43;
const UNIT = 20;

// A binary search tree drawn as a blossom tree: the trunk grows up to the root and the branches reach upwards.
const TREE = [
  { v: 8, x: 150, y: 222, l: 1, r: 2 },
  { v: 4, x: 96, y: 168, l: 3, r: 4 },
  { v: 12, x: 204, y: 168, l: 5, r: 6 },
  { v: 2, x: 66, y: 112 },
  { v: 6, x: 124, y: 112 },
  { v: 10, x: 176, y: 112 },
  { v: 14, x: 234, y: 112 },
];
const edges = TREE.flatMap((n, i) => [n.l, n.r].filter((c) => c != null).map((c) => [i, c]));
const inorder = (i, out = []) => { if (i == null) return out; inorder(TREE[i].l, out); out.push(i); inorder(TREE[i].r, out); return out; };
const WALK = inorder(0);

export default function HeroScene() {
  const animate = !prefersReducedMotion();
  const p = useParallax();
  const [vals, setVals] = useState(DEMO_ARRAY);
  const frames = useMemo(() => bubbleFrames(vals), [vals]);
  const [fi, setFi] = useState(0);
  const [sorting, setSorting] = useState(false);
  const [walk, setWalk] = useState(-1); // index into WALK, -1 = idle
  const timer = useRef(0);
  const wtimer = useRef(0);

  const frame = frames[Math.min(fi, frames.length - 1)];
  const order = sorting || fi > 0 ? frame.arr : vals;
  const sorted = fi >= frames.length - 1 && fi > 0;

  useEffect(() => {
    if (!sorting) return undefined;
    if (fi >= frames.length - 1) { setSorting(false); return undefined; }
    timer.current = setTimeout(() => setFi((v) => v + 1), animate ? 330 : 60);
    return () => clearTimeout(timer.current);
  }, [sorting, fi, frames.length, animate]);

  useEffect(() => {
    if (walk < 0) return undefined;
    wtimer.current = setTimeout(() => setWalk((w) => (w + 1 > WALK.length + 1 ? -1 : w + 1)), animate ? 520 : 120);
    return () => clearTimeout(wtimer.current);
  }, [walk, animate]);

  const sortSkyline = () => {
    if (sorting) return;
    if (sorted) { // shuffle again so it can be replayed
      const a = DEMO_ARRAY.slice();
      for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
      setVals(a); setFi(0); return;
    }
    setSorting(true);
  };
  const walkTree = () => { if (walk < 0) setWalk(0); };

  const pair = sorting && !sorted ? [frame.a, frame.b] : [-1, -1];
  const posOf = (v) => order.indexOf(v);

  return (
    <div className="lp-scene" ref={p.ref} {...p.handlers}>
      <svg viewBox="0 0 600 460" className="lp-scene-svg" aria-hidden="true" focusable="false">
        <defs>
          <clipPath id="lpHeroClip"><rect width="600" height="460" rx="34" /></clipPath>
        </defs>
        <g clipPath="url(#lpHeroClip)">
          <rect width="600" height="460" fill="#e8f0ff" className="sc-sky" />
          <Stars spots={[[40, 60, 1.6], [96, 34, 1.1], [168, 28, 1.8], [262, 52, 1.2], [286, 130, 1.5], [330, 30, 1.7], [372, 96, 1.1], [410, 150, 1.4], [470, 104, 1.8], [560, 150, 1.3], [586, 40, 1.5], [500, 196, 1.1], [30, 190, 1.4], [262, 210, 1.2]]} />
          <Layer p={p} depth={-14} sink={70}><Sun x={528} y={74} animate={animate} /></Layer>
          <Layer p={p} depth={26} sink={36}>
          <Cloud x={70} y={40} s={1.1} drift={26} dur={26} animate={animate} />
          <Cloud x={300} y={74} s={0.8} drift={-22} dur={30} animate={animate} />
          <Cloud x={430} y={20} s={0.6} drift={18} dur={22} animate={animate} />
          </Layer>

          {/* far hill, then the skyline of array values, then the near hill */}
          <path d="M0 330 C110 292 210 306 310 326 S500 304 600 318 L600 460 L0 460Z" className="sc-hill-far" fill="#bfe6cf" style={grain} />
          <Layer p={p} depth={8} sink={26}>
          {DEMO_ARRAY.map((v, k) => {
            const i = posOf(v);
            const lifted = pair.includes(i);
            return (
              <g key={v} className="lp-bld" style={{ transform: `translate(${X0 + i * STEP}px, ${BASE - (lifted ? 7 : 0)}px)` }}>
                <m.g initial={{ y: v * UNIT + 90 }} animate={{ y: 0 }} transition={{ type: 'spring', stiffness: 90, damping: 13, delay: 0.35 + k * 0.09 }}>
                  <Building w={36} h={v * UNIT + 14} color={BUILD_COLORS[k % BUILD_COLORS.length]} label={v} />
                </m.g>
              </g>
            );
          })}
          </Layer>
          <path d="M0 384 C120 352 260 378 380 372 S540 354 600 366 L600 460 L0 460Z" fill={C.green} className="sc-hill" style={grain} />
          <path d="M0 420 C140 398 300 424 430 414 S560 402 600 410 L600 460 L0 460Z" className="sc-hill-near" fill="#27935a" style={grain} />

          {/* blossom tree */}
          <g className="sc-tree">
            <m.path d="M150 400 L150 222" stroke={C.trunk} strokeWidth="14" strokeLinecap="round" fill="none" initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }} transition={{ duration: 0.6, delay: 0.25, ease: 'easeOut', opacity: { duration: 0.01, delay: 0.25 } }} />
            {edges.map(([a, b]) => (
              <m.path key={`${a}-${b}`} d={`M${TREE[a].x} ${TREE[a].y} L${TREE[b].x} ${TREE[b].y}`} fill="none" initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }} transition={{ duration: 0.35, delay: a === 0 ? 0.75 : 1, opacity: { duration: 0.01, delay: a === 0 ? 0.75 : 1 } }} stroke={C.trunk} strokeWidth="5" strokeLinecap="round" />
            ))}
            <m.g initial={{ scale: 0 }} animate={{ scale: 1 }} style={{ originX: 0.5, originY: 1 }} transition={{ type: 'spring', stiffness: 90, damping: 12, delay: 0.95 }}>
            <g className="sc-blossom" style={grain} fill="#fbd0e2">
              <circle cx="66" cy="104" r="34" /><circle cx="124" cy="96" r="36" /><circle cx="176" cy="96" r="36" /><circle cx="234" cy="104" r="34" />
              <circle cx="96" cy="150" r="30" /><circle cx="204" cy="150" r="30" /><circle cx="150" cy="140" r="34" />
            </g>
            </m.g>
            {TREE.map((n, i) => {
              const step = walk < 0 ? -1 : WALK.indexOf(i);
              const state = walk < 0 ? '' : step === walk ? 'now' : step >= 0 && step < walk ? 'seen' : '';
              return (
                <g key={n.v} className={`lp-node ${state}`} style={{ transform: `translate(${n.x}px, ${n.y}px)` }}>
                  <m.g {...pop(1.25 + i * 0.07)} whileHover={{ scale: 1.25 }}>
                  <circle r="15" className="lp-node-dot" />
                  <text y="5" textAnchor="middle" fontSize="13" fontWeight="800" fontFamily="Inter, system-ui, sans-serif" className="lp-node-text">{n.v}</text>
                  </m.g>
                </g>
              );
            })}
          </g>

          {animate && PETALS.map(([x, y, d, t], i) => (
            <ellipse key={i} cx={x} cy={y} rx="4.5" ry="2.8" fill="#f4a3c4" className="lp-petal" style={{ animationDelay: `${d}s`, animationDuration: `${t}s` }} />
          ))}

          {/* bench and people */}
          <Layer p={p} depth={-6}>
          <g>
            <rect x="74" y="372" width="96" height="7" rx="3.5" fill="#f0a02c" />
            <rect x="74" y="350" width="7" height="30" rx="3" fill="#d98a1a" />
            <rect x="82" y="379" width="6" height="22" rx="3" fill="#8d6a3c" /><rect x="156" y="379" width="6" height="22" rx="3" fill="#8d6a3c" />
          </g>
          <Person x={112} y={402} s={0.9} pose="sit" top={C.blue} bottom={C.ink} hair={C.ink} animate={animate} />
          <Person x={338} y={420} s={0.95} pose="wave" top={C.red} bottom="#2b3a67" hair="#3a2b2b" skin={C.skinB} animate={animate} />
          <Person x={452} y={428} s={0.9} pose="point" top={C.yellow} bottom={C.ink} hair="#7a3b1d" skin={C.skinA} flip animate={animate} />
          </Layer>
          <g className="sc-grass" fill="#27935a" style={grain}>
            <path d="M20 440 q4 -22 8 0z" /><path d="M28 440 q6 -28 10 0z" /><path d="M560 436 q4 -22 8 0z" /><path d="M568 436 q6 -26 10 0z" />
          </g>
          <g><circle cx="262" cy="436" r="4" fill={C.yellow} /><circle cx="282" cy="442" r="3.4" fill={C.pink} /><circle cx="520" cy="440" r="4" fill={C.red} /></g>

          {/* guide lines */}
          <path className="lp-flow" d="M150 330 C190 290 250 270 292 250" fill="none" stroke={C.blue} strokeWidth="2.2" strokeDasharray="5 7" strokeLinecap="round" />
          <circle cx="292" cy="250" r="4" fill={C.blue} />
        </g>
      </svg>
      <div className="lp-scene-controls">
        <button type="button" className="lp-pill lp-pill-blue" onClick={sortSkyline} disabled={sorting}>
          {sorting ? 'Sorting…' : sorted ? 'Shuffle & sort again' : 'Sort the skyline'}
        </button>
        <button type="button" className="lp-pill lp-pill-pink" onClick={walkTree} disabled={walk >= 0}>
          {walk >= 0 ? 'Walking…' : 'Walk the tree'}
        </button>
        <span className="lp-scene-hint" aria-live="polite">
          {sorting ? `Comparing ${frame.arr[frame.a] ?? ''} and ${frame.arr[frame.b] ?? ''}` : walk >= 0 && walk < WALK.length ? `In-order: visiting ${TREE[WALK[walk]].v}` : walk >= WALK.length ? 'Visited in sorted order' : sorted ? 'Sorted, tallest on the right' : 'Try the two buttons'}
        </span>
      </div>
    </div>
  );
}
