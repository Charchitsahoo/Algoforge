import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import GoogleButton from '../components/GoogleButton.jsx';

export default function Register() {
  const { user, register, loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;

  const run = async (fn) => {
    setError('');
    setBusy(true);
    try {
      await fn();
      navigate('/dashboard', { replace: true });
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <section className="auth-card card">
      <h1>Create your account</h1>
      <p className="muted">Start mastering Data Structures and Algorithms.</p>

      <GoogleButton text="signup_with" onCredential={(c) => run(() => loginWithGoogle(c))} />
      <div className="divider"><span>or</span></div>

      <form onSubmit={(e) => { e.preventDefault(); run(() => register(form)); }} noValidate>
        <label>Name
          <input autoComplete="name" required value={form.name} onChange={set('name')} />
        </label>
        <label>Email
          <input type="email" autoComplete="email" required value={form.email} onChange={set('email')} />
        </label>
        <label>Password
          <input type="password" autoComplete="new-password" required value={form.password} onChange={set('password')} />
          <span className="muted small">At least 8 characters, with a letter and a number.</span>
        </label>
        {error && <p className="bad small" role="alert">{error}</p>}
        <button className="btn" disabled={busy}>{busy ? 'Creating account…' : 'Create account'}</button>
      </form>
      <p className="muted small">Already have an account? <Link to="/login">Sign in</Link></p>
    </section>
  );
}
