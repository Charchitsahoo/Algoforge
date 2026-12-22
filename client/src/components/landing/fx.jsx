import { Fragment, useEffect, useRef, useState } from 'react';

export const prefersReducedMotion = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const canHover = () => typeof window !== 'undefined' && !!window.matchMedia?.('(hover: hover) and (pointer: fine)').matches;

/**
 * Cursor-following glow for a card or panel: writes --mx and --my (pixels inside the element) and CSS paints the
 * light. One rAF per frame, passive listeners, off for touch screens and reduced motion.
 */
export function useGlow() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion() || !canHover()) return undefined;
    let raf = 0;
    const move = (e) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--mx', `${e.clientX - r.left}px`);
        el.style.setProperty('--my', `${e.clientY - r.top}px`);
      });
    };
    el.addEventListener('pointermove', move, { passive: true });
    return () => { cancelAnimationFrame(raf); el.removeEventListener('pointermove', move); };
  }, []);
  return ref;
}

/** A div that tilts a few degrees towards the pointer (a gentle 3D effect). Flat on touch and reduced motion. */
export function Tilt({ children, className = '', max = 5 }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion() || !canHover()) return undefined;
    let raf = 0;
    const move = (e) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        el.style.setProperty('--rx', `${(-y * max).toFixed(2)}deg`);
        el.style.setProperty('--ry', `${(x * max).toFixed(2)}deg`);
      });
    };
    const leave = () => { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); };
    el.addEventListener('pointermove', move, { passive: true });
    el.addEventListener('pointerleave', leave);
    return () => { cancelAnimationFrame(raf); el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave); };
  }, [max]);
  return <div ref={ref} className={`lp-tilt ${className}`.trim()}>{children}</div>;
}

/** Thin bar at the top of the page showing how far down the visitor has scrolled. */
export function ScrollProgress() {
  const ref = useRef(null);
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const h = document.documentElement.scrollHeight - window.innerHeight;
      const p = h > 0 ? Math.min(1, Math.max(0, window.scrollY / h)) : 0;
      if (ref.current) ref.current.style.transform = `scaleX(${p})`;
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); };
  }, []);
  return <div className="lp-progress" aria-hidden="true"><div ref={ref} /></div>;
}

/**
 * Fraction (0 to 1) of an element that has scrolled past the middle of the screen. Drives the line that fills
 * in as you read down the "how it works" steps.
 */
export function useScrollFill() {
  const ref = useRef(null);
  const [fill, setFill] = useState(prefersReducedMotion() ? 1 : 0);
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return undefined;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const p = (window.innerHeight * 0.6 - r.top) / Math.max(1, r.height);
      setFill(Math.min(1, Math.max(0, p)));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); };
  }, []);
  return [ref, fill];
}

/** Text that fades in word by word once it is on screen. The full sentence stays readable to screen readers. */
export function WordReveal({ text, seen, className = '' }) {
  const words = text.split(' ');
  return (
    <p className={`lp-words ${className}`.trim()} aria-label={text}>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span aria-hidden="true" className={seen ? 'in' : ''} style={{ transitionDelay: `${i * 28}ms` }}>{w}</span>{' '}
        </Fragment>
      ))}
    </p>
  );
}

/** Types `text` out once `active` is true. Returns how many characters to show (all of them with reduced motion). */
export function useTyped(text, active, { speed = 22, start = 350 } = {}) {
  const [n, setN] = useState(prefersReducedMotion() ? text.length : 0);
  useEffect(() => {
    if (!active || prefersReducedMotion()) { if (prefersReducedMotion()) setN(text.length); return undefined; }
    let i = 0;
    let timer;
    const tick = () => {
      i += 2; // two characters at a time keeps the whole snippet under about three seconds
      setN(i);
      if (i < text.length) timer = setTimeout(tick, speed + (text[i] === '\n' ? 120 : 0));
    };
    timer = setTimeout(tick, start);
    return () => clearTimeout(timer);
  }, [text, active, speed, start]);
  return n;
}
