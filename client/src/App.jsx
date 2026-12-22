import { lazy, Suspense } from 'react';
import { Routes, Route, Link, NavLink, useLocation } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import { useAuth } from './context/AuthContext.jsx';
import { CANVAS, currentTheme } from './lib/landingTheme.js';

// Lazy-loaded so the first paint ships only what it needs. The landing page carries an animation library that no
// other page uses, so it is split out too, and requested straight away when it is the page being opened.
const loadHome = () => import('./pages/Home.jsx');
if (typeof window !== 'undefined' && window.location.pathname === '/') loadHome().catch(() => {});
const Home = lazy(loadHome);
const Login = lazy(() => import('./pages/Login.jsx'));
const Register = lazy(() => import('./pages/Register.jsx'));
const Dashboard = lazy(() => import('./pages/Dashboard.jsx'));
const Problems = lazy(() => import('./pages/Problems.jsx'));
const ProblemDetail = lazy(() => import('./pages/ProblemDetail.jsx'));
const Visualize = lazy(() => import('./pages/Visualize.jsx'));
const NotFound = lazy(() => import('./pages/NotFound.jsx'));

function Nav() {
  const { user, loading, logout } = useAuth();
  return (
    <header className="nav">
      <Link to="/" className="brand">AlgoForge</Link>
      <nav className="nav-links">
        <NavLink to="/problems">Problems</NavLink>
        <NavLink to="/visualize">Visualize</NavLink>
        {loading ? null : user ? (
          <>
            <NavLink to="/dashboard">Dashboard</NavLink>
            {user.avatar && <img className="avatar" src={user.avatar} alt="" referrerPolicy="no-referrer" />}
            <button className="btn-link" onClick={logout}>Sign out</button>
          </>
        ) : (
          <>
            <NavLink to="/login">Sign in</NavLink>
            <Link to="/register" className="btn small-btn">Get started</Link>
          </>
        )}
      </nav>
    </header>
  );
}

export default function App() {
  // The editor needs more room than the text pages
  const { pathname } = useLocation();
  const wide = /^\/(problems\/[^/]+|visualize)/.test(pathname);
  const home = pathname === '/'; // the landing page brings its own header and full-width layout
  return (
    <div className="app">
      {!home && <Nav />}
      <main className={wide ? 'wide' : home ? 'landing' : undefined}>
        <Suspense fallback={home ? <div style={{ minHeight: '100vh', background: CANVAS[currentTheme()] }} /> : <p className="muted">Loading…</p>}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/problems" element={<Problems />} />
            <Route path="/problems/:slug" element={<ProblemDetail />} />
            <Route path="/visualize" element={<Visualize />} />
            <Route path="/visualize/:algo" element={<Visualize />} />
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
    </div>
  );
}
