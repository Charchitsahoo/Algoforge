import { useEffect, useRef, useState } from 'react';
import { LazyMotion, MotionConfig, domMax, m, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import { Mascot } from './art/Tiles.jsx';
import { useLandingTheme } from './theme.jsx';

// Animation building blocks for the landing page, made with Motion (https://motion.dev, MIT). Only the landing
// page imports this file, so no other page downloads the library.

export const SPRING = { type: 'spring', stiffness: 260, damping: 24 };
export const SOFT = { type: 'spring', stiffness: 120, damping: 20 };

/** Loads the features once and turns movement off for visitors who ask their system for reduced motion. */
export function MotionRoot({ children }) {
  return (
    <LazyMotion features={domMax} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}

/** One masked piece of a heading that slides up into place. Uses inline-blocks, so lines wrap as normal text. */
export function RiseText({ children, delay = 0, className = '' }) {
  return (
    <span className="lp-mask">
      <m.span className={`lp-mask-in ${className}`.trim()} initial={{ y: '110%', rotate: 4 }} animate={{ y: 0, rotate: 0 }} transition={{ ...SOFT, delay }}>
        {children}
      </m.span>
    </span>
  );
}

/** Pulls its child a few pixels towards the mouse, then springs back. Does nothing on touch screens. */
export function Magnetic({ children, strength = 0.22, className = '' }) {
  const reduced = useReducedMotion();
  const x = useSpring(0, { stiffness: 220, damping: 16 });
  const y = useSpring(0, { stiffness: 220, damping: 16 });
  const move = (e) => {
    if (reduced || e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - r.left - r.width / 2) * strength);
    y.set((e.clientY - r.top - r.height / 2) * strength);
  };
  return (
    <m.span className={`lp-magnetic ${className}`.trim()} style={{ x, y }} onPointerMove={move} onPointerLeave={() => { x.set(0); y.set(0); }}>
      {children}
    </m.span>
  );
}

/**
 * Pointer and scroll position for a layered picture. Returns { ref, layer }: spread `layer(depth)` into the style
 * of an SVG group, and groups with a larger depth move further, which reads as distance.
 */
export function useParallax() {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const px = useSpring(0, { stiffness: 70, damping: 18 });
  const py = useSpring(0, { stiffness: 70, damping: 18 });
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const onPointerMove = (e) => {
    if (reduced || e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width - 0.5);
    py.set((e.clientY - r.top) / r.height - 0.5);
  };
  const onPointerLeave = () => { px.set(0); py.set(0); };
  return { ref, px, py, scroll: scrollYProgress, reduced, handlers: { onPointerMove, onPointerLeave } };
}

/** An SVG group in a parallax picture. `depth` is the largest pointer shift, `sink` how far it drops on scroll. */
export function Layer({ p, depth = 0, sink = 0, children }) {
  const x = useTransform(p.px, (v) => (p.reduced ? 0 : v * depth));
  const y = useTransform([p.py, p.scroll], ([v, s]) => (p.reduced ? 0 : v * depth * 0.4 + s * sink));
  return <m.g style={{ x, y }}>{children}</m.g>;
}

/** Tips a wide panel up from a slight 3D angle as it scrolls into view. */
export function Unfold({ children, className }) {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'start 0.35'] });
  const rotateX = useTransform(scrollYProgress, [0, 1], [reduced ? 0 : 20, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [reduced ? 1 : 0.92, 1]);
  return (
    <div ref={ref} className="lp-unfold">
      <m.div className={className} style={{ rotateX, scale, transformOrigin: '50% 0%' }}>{children}</m.div>
    </div>
  );
}

const TRAIL = 'M20 74 C90 74 120 22 200 26 S330 84 440 70 S610 14 730 34 S900 92 1080 40';
const STOPS = [0.16, 0.5, 0.84];

/**
 * The trail above the three steps: it draws itself while the visitor scrolls, and the robot walks along its end.
 * Calls onStep with how many stops have been reached.
 */
export function Trail({ target, onStep }) {
  const path = useRef(null);
  const reduced = useReducedMotion();
  const [stops, setStops] = useState([]);
  const idle = useLandingTheme().theme === 'dark' ? '#36405f' : '#d5dbea';
  const { scrollYProgress } = useScroll({ target, offset: ['start 0.85', 'end 0.7'] });
  const progress = useSpring(scrollYProgress, { stiffness: 90, damping: 24, restDelta: 0.001 });
  const x = useMotionValue(20);
  const y = useMotionValue(74);
  const rotate = useMotionValue(0);

  const place = (v) => {
    const el = path.current;
    if (!el) return;
    const t = reduced ? 1 : Math.min(1, Math.max(0, v));
    const len = el.getTotalLength();
    const a = el.getPointAtLength(t * len);
    const b = el.getPointAtLength(Math.min(len, t * len + 2));
    x.set(a.x);
    y.set(a.y);
    rotate.set(t < 1 ? (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI * 0.5 : 0);
    onStep(STOPS.filter((s) => t >= s - 0.02).length);
  };
  useMotionValueEvent(progress, 'change', place);
  useEffect(() => {
    const el = path.current;
    const len = el.getTotalLength();
    setStops(STOPS.map((s) => { const p = el.getPointAtLength(s * len); return [p.x, p.y]; }));
    place(progress.get());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced]);

  return (
    <svg className="lp-trail" viewBox="0 -64 1100 170" aria-hidden="true" focusable="false">
      <path ref={path} d={TRAIL} fill="none" stroke={idle} strokeWidth="5" strokeDasharray="2 14" strokeLinecap="round" />
      <m.path d={TRAIL} fill="none" stroke="#3b6cf6" strokeWidth="5" style={{ pathLength: reduced ? 1 : progress }} />
      {stops.map(([cx, cy], i) => <TrailStop key={`${idle}${i}`} idle={idle} cx={cx} cy={cy} at={STOPS[i]} progress={progress} color={['#3b6cf6', '#2fa866', '#ee5a45'][i]} reduced={reduced} />)}
      <m.g style={{ x, y, rotate, originX: '0px', originY: '0px', transformBox: 'view-box' }}>
        <g className="lp-walker" transform="translate(-26 -56)"><Mascot size={52} /></g>
      </m.g>
    </svg>
  );
}

function TrailStop({ idle, cx, cy, at, progress, color, reduced }) {
  const r = useTransform(progress, [at - 0.05, at], reduced ? [13, 13] : [7, 13]);
  const fill = useTransform(progress, [at - 0.05, at], reduced ? [color, color] : [idle, color]);
  return <><m.circle cx={cx} cy={cy} r={r} style={{ fill }} /><circle cx={cx} cy={cy} r="4.5" fill="#fff" /></>;
}

/** The highlight that glides between tabs. Render it inside the selected tab; `id` groups one set of tabs. */
export function TabPill({ id }) {
  return <m.span layoutId={id} className="lp-tabpill" transition={{ type: 'spring', stiffness: 420, damping: 34 }} aria-hidden="true" />;
}

/** Springs a card up when it first scrolls into view, and lifts it on hover. */
export function SpringCard({ as = 'div', i = 0, className, children, tilt = 0 }) {
  const Tag = m[as];
  return (
    <Tag
      className={className}
      initial={{ opacity: 0, y: 56, scale: 0.94, rotate: tilt }}
      whileInView={{ opacity: 1, y: 0, scale: 1, rotate: 0, transition: { type: 'spring', stiffness: 130, damping: 17, delay: i * 0.09 } }}
      viewport={{ once: true, amount: 0.2 }}
      whileHover={{ y: -7, transition: SPRING }}
    >
      {children}
    </Tag>
  );
}
