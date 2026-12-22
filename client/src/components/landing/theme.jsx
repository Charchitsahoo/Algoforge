import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { flushSync } from 'react-dom';
import { AnimatePresence, m } from 'motion/react';
import Icon from './Icon.jsx';
import { TabPill } from './motion.jsx';
import { prefersReducedMotion } from './fx.jsx';
import { THEME_KEY, applyTheme, cleanPref, onSystemChange, readPref, resolveTheme, savePref, systemIsDark } from '../../lib/landingTheme.js';

const ThemeContext = createContext({ pref: 'system', theme: 'light', choose: () => {} });
export const useLandingTheme = () => useContext(ThemeContext);

/** Holds the landing page theme. The attribute it sets is removed again when the visitor leaves the page. */
export function LandingTheme({ children }) {
  const [pref, setPref] = useState(readPref);
  const [systemDark, setSystemDark] = useState(systemIsDark);
  const theme = resolveTheme(pref, systemDark);

  useLayoutEffect(() => { applyTheme(theme); }, [theme]);
  useLayoutEffect(() => () => applyTheme(null), []);
  useEffect(() => onSystemChange(setSystemDark), []);
  useEffect(() => { // a change made in another tab
    const onStorage = (e) => { if (e.key === THEME_KEY) setPref(cleanPref(e.newValue)); };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  // The new theme opens as a circle from the control that was used. Browsers without view transitions, and
  // visitors who prefer reduced motion, get an instant change.
  const choose = useCallback((next, from) => {
    const root = document.documentElement;
    const commit = () => flushSync(() => setPref(next));
    savePref(next);
    root.setAttribute('data-lp-switch', ''); // pauses colour transitions so everything changes together
    const done = () => root.removeAttribute('data-lp-switch');
    const changes = resolveTheme(next, systemIsDark()) !== root.getAttribute('data-lp-theme');
    if (!changes || !document.startViewTransition || prefersReducedMotion()) {
      commit();
      requestAnimationFrame(() => requestAnimationFrame(done));
      return;
    }
    const r = from?.getBoundingClientRect();
    root.style.setProperty('--lp-x', `${r ? r.left + r.width / 2 : window.innerWidth / 2}px`);
    root.style.setProperty('--lp-y', `${r ? r.top + r.height / 2 : 0}px`);
    document.startViewTransition(commit).finished.catch(() => {}).finally(() => {
      done();
      root.style.removeProperty('--lp-x');
      root.style.removeProperty('--lp-y');
    });
  }, []);

  const value = useMemo(() => ({ pref, theme, choose }), [pref, theme, choose]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

/** One-click light/dark switch for the navbar. */
export function ThemeToggle() {
  const { theme, choose } = useLandingTheme();
  const next = theme === 'dark' ? 'light' : 'dark';
  const label = `Switch to ${next} mode`;
  return (
    <button type="button" className="lp-theme-btn" aria-label={label} title={label} onClick={(e) => choose(next, e.currentTarget)}>
      <AnimatePresence mode="popLayout" initial={false}>
        <m.span key={theme} className="lp-theme-icon" initial={{ rotate: -70, scale: 0.4, opacity: 0 }} animate={{ rotate: 0, scale: 1, opacity: 1 }} exit={{ rotate: 70, scale: 0.4, opacity: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 20 }}>
          <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={18} />
        </m.span>
      </AnimatePresence>
    </button>
  );
}

const OPTIONS = [['light', 'Light', 'sun'], ['dark', 'Dark', 'moon'], ['system', 'System', 'monitor']];

/** Light, Dark or System, in the footer. Real radio buttons, so the arrow keys work without extra code. */
export function ThemePicker() {
  const { pref, choose } = useLandingTheme();
  return (
    <fieldset className="lp-theme-picker">
      <legend className="sr-only">Theme</legend>
      {OPTIONS.map(([value, label, icon]) => (
        <label key={value} className={pref === value ? 'on' : ''} title={label}>
          {pref === value && <TabPill id="lp-theme" />}
          <input type="radio" name="lp-theme" className="sr-only" value={value} checked={pref === value} onChange={(e) => choose(value, e.currentTarget.parentElement)} />
          <span><Icon name={icon} size={14} /><span className="sr-only">{label}</span></span>
        </label>
      ))}
    </fieldset>
  );
}
