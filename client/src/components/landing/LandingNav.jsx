import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import Icon, { Logo } from './Icon.jsx';
import { ThemeToggle } from './theme.jsx';

export default function LandingNav() {
  const { user, loading, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const close = () => setOpen(false);

  return (
    <header className={`lp-nav${scrolled ? ' is-scrolled' : ''}${open ? ' is-open' : ''}`}>
      <div className="lp-nav-inner">
        <Link to="/" className="lp-brand" aria-label="AlgoForge home" onClick={close}>
          <Logo />
          <span>AlgoForge</span>
        </Link>

        <nav className="lp-nav-links" id="lp-menu" aria-label="Main">
          <a href="#features" onClick={close}>Features</a>
          <Link to="/problems" onClick={close}>Problems</Link>
          <Link to="/visualize" onClick={close}>Visualizer</Link>
          <a href="#about" onClick={close}>About</a>
          <span className="lp-nav-sep" aria-hidden="true" />
          {loading ? null : user ? (
            <>
              <Link to="/dashboard" onClick={close}>Dashboard</Link>
              <button type="button" className="lp-link-btn" onClick={() => { close(); logout(); }}>Sign out</button>
              <Link to="/problems" className="lp-btn lp-btn-primary lp-btn-sm" onClick={close}>Practice</Link>
            </>
          ) : (
            <>
              <Link to="/login" onClick={close}>Sign In</Link>
              <Link to="/register" className="lp-btn lp-btn-primary lp-btn-sm" onClick={close}>Get Started</Link>
            </>
          )}
        </nav>

        <ThemeToggle />
        <button type="button" className="lp-menu-btn" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} aria-controls="lp-menu" onClick={() => setOpen((v) => !v)}>
          <Icon name={open ? 'close' : 'menu'} size={22} />
        </button>
      </div>
    </header>
  );
}
