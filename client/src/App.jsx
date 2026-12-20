import { lazy, Suspense } from 'react';
import { Routes, Route, Link, NavLink, useLocation } from 'react-router-dom';
import Home from './pages/Home.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import { useAuth } from './context/AuthContext.jsx';

// Lazy-loaded so the first paint ships only what it needs
const Login = lazy(() => import('./pages/Login.jsx'));
const Register = lazy(() => import('./pages/Register.jsx'));
const Dashboard = lazy(() => import('./pages/Dashboard.jsx'));
const Problems = lazy(() => import('./pages/Problems.jsx'));
const ProblemDetail = lazy(() => import('./pages/ProblemDetail.jsx'));
const NotFound = lazy(() => import('./pages/NotFound.jsx'));

function Nav() {
  const { user, loading, logout } = useAuth();
  return (
    <header className="nav">
      <Link to="/" className="brand">AlgoForge</Link>
      <nav className="nav-links">
        <NavLink to="/problems">Problems</NavLink>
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
  const wide = /^\/problems\/[^/]+/.test(useLocation().pathname);
  return (
    <div className="app">
      <Nav />
      <main className={wide ? 'wide' : undefined}>
        <Suspense fallback={<p className="muted">Loading…</p>}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/problems" element={<Problems />} />
            <Route path="/problems/:slug" element={<ProblemDetail />} />
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
    </div>
  );
}
