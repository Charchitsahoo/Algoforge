import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import GoogleButton from '../components/GoogleButton.jsx';

export default function Login() {
  const { user, login, loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const from = useLocation().state?.from || '/dashboard';
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={from} replace />;

  const run = async (fn) => {
    setError('');
    setBusy(true);
    try {
      await fn();
      navigate(from, { replace: true });
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="auth-card card">
      <h1>Welcome back</h1>
      <p className="muted">Sign in to continue your DSA practice.</p>

      <GoogleButton text="signin_with" onCredential={(c) => run(() => loginWithGoogle(c))} />
      <div className="divider"><span>or</span></div>

      <form onSubmit={(e) => { e.preventDefault(); run(() => login(form)); }} noValidate>
        <label>Email
          <input type="email" autoComplete="email" required value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </label>
        <label>Password
          <input type="password" autoComplete="current-password" required value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })} />
        </label>
        {error && <p className="bad small" role="alert">{error}</p>}
        <button className="btn" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
      <p className="muted small">New to AlgoForge? <Link to="/register">Create an account</Link></p>
    </section>
  );
}
